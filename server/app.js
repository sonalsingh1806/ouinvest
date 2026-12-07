// API routes: accounts, sessions and per-user learning progress.
import express from "express";
import crypto from "node:crypto";
import { promisify } from "node:util";
import {
  applyCompletion,
  emptyProgress,
  isValidId,
  isValidProgress,
  normalizeProgress,
  resolveDay,
} from "./progress.js";
import { validateSession } from "./generated/simulation-engine.js";

const scrypt = promisify(crypto.scrypt);
const SESSION_COOKIE = "oui_session";
const SESSION_DAYS = 30;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}

async function verifyPassword(password, stored) {
  const [scheme, saltB64, keyB64] = String(stored).split("$");
  if (scheme !== "scrypt" || !saltB64 || !keyB64) return false;
  const expected = Buffer.from(keyB64, "base64");
  const key = await scrypt(password, Buffer.from(saltB64, "base64"), expected.length);
  return crypto.timingSafeEqual(key, expected);
}

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

function readCookie(req, name) {
  const header = req.headers.cookie;
  if (!header) return null;
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email });

// Small in-memory limiter for failed logins: 10 failures per 15 minutes per IP + email.
function createLoginLimiter() {
  const failures = new Map();
  const WINDOW = 15 * 60 * 1000;
  const LIMIT = 10;
  const key = (req, email) => `${req.ip}|${email}`;
  return {
    blocked(req, email) {
      const entry = failures.get(key(req, email));
      if (!entry || Date.now() - entry.first > WINDOW) return false;
      return entry.count >= LIMIT;
    },
    fail(req, email) {
      const k = key(req, email);
      const entry = failures.get(k);
      if (!entry || Date.now() - entry.first > WINDOW) failures.set(k, { first: Date.now(), count: 1 });
      else entry.count += 1;
      if (failures.size > 10_000) failures.clear();
    },
    reset(req, email) {
      failures.delete(key(req, email));
    },
  };
}

export function createApiRouter(store, { secureCookies = false } = {}) {
  const router = express.Router();
  const limiter = createLoginLimiter();
  router.use(express.json({ limit: "1mb" }));

  // Simple CSRF guard: state-changing requests must be JSON (browsers cannot send JSON
  // cross-site without a CORS preflight, which this API never grants).
  router.use((req, res, next) => {
    if (req.method !== "GET" && !req.is("application/json")) {
      return res.status(415).json({ message: "Requests must be sent as JSON." });
    }
    next();
  });

  async function startSession(res, user) {
    const token = crypto.randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
    await store.createSession(hashToken(token), user.id, expiresAt);
    res.cookie(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: secureCookies,
      expires: expiresAt,
      path: "/",
    });
  }

  async function currentUser(req) {
    const token = readCookie(req, SESSION_COOKIE);
    if (!token) return null;
    const session = await store.findSession(hashToken(token));
    if (!session) return null;
    return store.findUserById(session.userId);
  }

  const requireUser = async (req, res, next) => {
    try {
      const user = await currentUser(req);
      if (!user) return res.status(401).json({ message: "Please log in." });
      req.user = user;
      next();
    } catch (err) {
      next(err);
    }
  };

  router.post("/auth/signup", async (req, res, next) => {
    try {
      const name = String(req.body?.name ?? "").trim();
      const email = String(req.body?.email ?? "").trim().toLowerCase();
      const password = String(req.body?.password ?? "");
      if (name.length < 1 || name.length > 80) return res.status(400).json({ message: "Please enter your name." });
      if (!EMAIL_PATTERN.test(email) || email.length > 254) return res.status(400).json({ message: "Please enter a valid email address." });
      if (password.length < 8 || password.length > 200) return res.status(400).json({ message: "Password must be at least 8 characters." });
      const user = await store.createUser({ name, email, passwordHash: await hashPassword(password) });
      if (!user) return res.status(409).json({ message: "An account with this email already exists. Try logging in." });
      await startSession(res, user);
      res.status(201).json({ user: publicUser(user) });
    } catch (err) {
      next(err);
    }
  });

  router.post("/auth/login", async (req, res, next) => {
    try {
      const email = String(req.body?.email ?? "").trim().toLowerCase();
      const password = String(req.body?.password ?? "");
      if (limiter.blocked(req, email)) {
        return res.status(429).json({ message: "Too many attempts. Please wait a few minutes and try again." });
      }
      const user = email ? await store.findUserByEmail(email) : null;
      const ok = user ? await verifyPassword(password, user.passwordHash) : false;
      if (!user || !ok) {
        limiter.fail(req, email);
        return res.status(401).json({ message: "Email or password is incorrect." });
      }
      limiter.reset(req, email);
      await startSession(res, user);
      res.json({ user: publicUser(user) });
    } catch (err) {
      next(err);
    }
  });

  router.post("/auth/logout", async (req, res, next) => {
    try {
      const token = readCookie(req, SESSION_COOKIE);
      if (token) await store.deleteSession(hashToken(token));
      res.clearCookie(SESSION_COOKIE, { path: "/", httpOnly: true, sameSite: "lax", secure: secureCookies });
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  router.get("/auth/me", async (req, res, next) => {
    try {
      const user = await currentUser(req);
      if (!user) return res.status(401).json({ message: "Not logged in." });
      res.json({ user: publicUser(user) });
    } catch (err) {
      next(err);
    }
  });

  router.get("/progress", requireUser, async (req, res, next) => {
    try {
      res.json({ progress: (await store.getProgress(req.user.id)) ?? emptyProgress() });
    } catch (err) {
      next(err);
    }
  });

  router.post("/progress/complete", requireUser, async (req, res, next) => {
    try {
      const { kind, id, day } = req.body ?? {};
      if (kind !== "module" && kind !== "lesson") return res.status(400).json({ message: "Unknown completion type." });
      if (!isValidId(id)) return res.status(400).json({ message: "Unknown lesson." });
      const progress = await store.updateProgress(req.user.id, (current) =>
        applyCompletion(current, kind, id, resolveDay(day)).progress,
      );
      res.json({ progress });
    } catch (err) {
      next(err);
    }
  });

  // One-time import of progress a learner made in this browser before they had an account.
  // Only applies when the account has no progress yet, so it can never overwrite anything.
  router.post("/progress/import", requireUser, async (req, res, next) => {
    try {
      const incoming = req.body?.progress;
      if (!isValidProgress(incoming)) return res.status(400).json({ message: "That progress could not be read." });
      let imported = false;
      const progress = await store.updateProgress(req.user.id, (current) => {
        const empty = !current.modules.length && !current.chapterLessons.length && !current.activities.length;
        if (!empty) return current;
        imported = true;
        return normalizeProgress(incoming);
      });
      res.json({ progress, imported });
    } catch (err) {
      next(err);
    }
  });

  router.get("/simulation", requireUser, async (req, res, next) => {
    try {
      res.json(await store.getSimulation(req.user.id));
    } catch (err) {
      next(err);
    }
  });

  // Saves the learner's simulation. The same engine the browser uses replays every trade
  // against the generated prices, so a saved simulation cannot be edited by hand.
  // `baseRevision` must match the stored revision; otherwise 409 returns the newer copy.
  router.put("/simulation", requireUser, async (req, res, next) => {
    try {
      const { session, baseRevision } = req.body ?? {};
      if (!Number.isInteger(baseRevision) || baseRevision < 0) return res.status(400).json({ message: "Missing revision." });
      let valid;
      try {
        valid = validateSession(session);
      } catch {
        return res.status(400).json({ message: "That simulation could not be saved because it is invalid." });
      }
      const result = await store.saveSimulation(req.user.id, valid, baseRevision);
      if (!result.ok) return res.status(409).json({ message: "Your simulation was changed somewhere else.", session: result.session, revision: result.revision });
      res.json({ revision: result.revision });
    } catch (err) {
      next(err);
    }
  });

  router.use((req, res) => res.status(404).json({ message: "Not found." }));

  // eslint-disable-next-line no-unused-vars
  router.use((err, req, res, _next) => {
    console.error(`API error on ${req.method} ${req.originalUrl}:`, err);
    if (err.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid request." });
    res.status(500).json({ message: "Something went wrong. Please try again." });
  });

  return router;
}
