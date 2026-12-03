import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import express from "express";
import { createApiRouter } from "./app.js";

let server;
let base;
let dataDir;

before(async () => {
  dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "oui-test-"));
  process.env.DATA_DIR = dataDir;
  delete process.env.DATABASE_URL;
  const { createStore } = await import("./store.js");
  const app = express();
  app.use("/api", createApiRouter(await createStore()));
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(() => {
  server.close();
  fs.rmSync(dataDir, { recursive: true, force: true });
});

function client() {
  let cookie = "";
  return async (method, url, body) => {
    const res = await fetch(base + url, {
      method,
      headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const setCookie = res.headers.get("set-cookie");
    if (setCookie) cookie = setCookie.split(";")[0];
    return { status: res.status, body: await res.json() };
  };
}

const today = new Date().toISOString().slice(0, 10);

test("sign up, stay logged in, and log out", async () => {
  const api = client();
  const signup = await api("POST", "/auth/signup", { name: "Ada", email: "Ada@Example.com", password: "correct horse" });
  assert.equal(signup.status, 201);
  assert.equal(signup.body.user.email, "ada@example.com");
  assert.equal(signup.body.user.passwordHash, undefined);

  assert.equal((await api("GET", "/auth/me")).body.user.name, "Ada");
  assert.equal((await api("POST", "/auth/logout", {})).status, 200);
  assert.equal((await api("GET", "/auth/me")).status, 401);
});

test("rejects duplicate emails, weak passwords and bad logins", async () => {
  const api = client();
  await api("POST", "/auth/signup", { name: "Bo", email: "bo@example.com", password: "password123" });
  assert.equal((await api("POST", "/auth/signup", { name: "Bo", email: "BO@example.com", password: "password123" })).status, 409);
  assert.equal((await api("POST", "/auth/signup", { name: "X", email: "x@example.com", password: "short" })).status, 400);
  assert.equal((await api("POST", "/auth/signup", { name: "X", email: "not-an-email", password: "password123" })).status, 400);
  assert.equal((await client()("POST", "/auth/login", { email: "bo@example.com", password: "wrong-password" })).status, 401);
  assert.equal((await client()("POST", "/auth/login", { email: "nobody@example.com", password: "password123" })).status, 401);
  assert.equal((await client()("POST", "/auth/login", { email: "BO@example.com", password: "password123" })).status, 200);
});

test("progress is private to each user and requires login", async () => {
  assert.equal((await client()("GET", "/progress")).status, 401);

  const a = client();
  const b = client();
  await a("POST", "/auth/signup", { name: "A", email: "a@example.com", password: "password123" });
  await b("POST", "/auth/signup", { name: "B", email: "b@example.com", password: "password123" });

  const done = await a("POST", "/progress/complete", { kind: "lesson", id: "financial-literacy:1", day: today });
  assert.deepEqual(done.body.progress.chapterLessons, ["financial-literacy:1"]);
  assert.equal(done.body.progress.activities[0].date, today);

  // Completing the same lesson twice does not add a second activity.
  const again = await a("POST", "/progress/complete", { kind: "lesson", id: "financial-literacy:1", day: today });
  assert.equal(again.body.progress.activities.length, 1);

  assert.deepEqual((await b("GET", "/progress")).body.progress.chapterLessons, []);

  // Progress survives logging out and back in.
  await a("POST", "/auth/logout", {});
  const a2 = client();
  await a2("POST", "/auth/login", { email: "a@example.com", password: "password123" });
  assert.deepEqual((await a2("GET", "/progress")).body.progress.chapterLessons, ["financial-literacy:1"]);
});

test("rejects unknown completion data and far-off dates", async () => {
  const api = client();
  await api("POST", "/auth/signup", { name: "C", email: "c@example.com", password: "password123" });
  assert.equal((await api("POST", "/progress/complete", { kind: "hack", id: "x" })).status, 400);
  assert.equal((await api("POST", "/progress/complete", { kind: "lesson", id: "../../etc" })).status, 400);
  const res = await api("POST", "/progress/complete", { kind: "module", id: "stock-market-101", day: "2001-01-01" });
  assert.equal(res.body.progress.activities[0].date, today);
});

test("imports browser progress only into an empty account", async () => {
  const api = client();
  await api("POST", "/auth/signup", { name: "D", email: "d@example.com", password: "password123" });
  const local = { version: 1, modules: [], chapterLessons: ["financial-literacy:1", "financial-literacy:2"], activities: [{ id: "lesson:financial-literacy:1", date: today }] };
  const first = await api("POST", "/progress/import", { progress: local });
  assert.equal(first.body.imported, true);
  assert.equal(first.body.progress.chapterLessons.length, 2);

  const second = await api("POST", "/progress/import", { progress: { ...local, chapterLessons: [] } });
  assert.equal(second.body.imported, false);
  assert.equal(second.body.progress.chapterLessons.length, 2);
});

test("state-changing requests must be JSON", async () => {
  const res = await fetch(`${base}/auth/logout`, { method: "POST", body: "x", headers: { "Content-Type": "text/plain" } });
  assert.equal(res.status, 415);
});

test("simulation is saved per account with revision checks", async () => {
  const { createSession, executeTrade, advanceDays, defaultConfig } = await import("./generated/simulation-engine.js");
  const api = client();
  await api("POST", "/auth/signup", { name: "Sim", email: "sim@example.com", password: "password123" });
  assert.deepEqual((await api("GET", "/simulation")).body, { session: null, revision: 0 });

  let session = executeTrade(advanceDays(createSession(defaultConfig, 42), 3), "buy", "AAPL", 5);
  const first = await api("PUT", "/simulation", { session, baseRevision: 0 });
  assert.equal(first.status, 200);
  assert.equal(first.body.revision, 1);

  // A stale writer (still on revision 0) is refused and receives the newer copy.
  const stale = await api("PUT", "/simulation", { session: createSession(defaultConfig, 7), baseRevision: 0 });
  assert.equal(stale.status, 409);
  assert.equal(stale.body.revision, 1);
  assert.equal(stale.body.session.trades.length, 1);

  session = advanceDays(session, 10);
  assert.equal((await api("PUT", "/simulation", { session, baseRevision: 1 })).body.revision, 2);
  const loaded = (await api("GET", "/simulation")).body;
  assert.equal(loaded.revision, 2);
  assert.equal(loaded.session.day, 13);

  // Other accounts do not see it.
  const other = client();
  await other("POST", "/auth/signup", { name: "Other", email: "sim-other@example.com", password: "password123" });
  assert.equal((await other("GET", "/simulation")).body.session, null);
  assert.equal((await client()("GET", "/simulation")).status, 401);
});

test("rejects tampered simulations", async () => {
  const { createSession, executeTrade, defaultConfig } = await import("./generated/simulation-engine.js");
  const api = client();
  await api("POST", "/auth/signup", { name: "T", email: "tamper@example.com", password: "password123" });
  const session = executeTrade(createSession(defaultConfig, 1), "buy", "AAPL", 1);
  session.trades[0].price = 0.01; // pretend the share was almost free
  assert.equal((await api("PUT", "/simulation", { session, baseRevision: 0 })).status, 400);
  assert.equal((await api("PUT", "/simulation", { session: { hello: "world" }, baseRevision: 0 })).status, 400);
});
