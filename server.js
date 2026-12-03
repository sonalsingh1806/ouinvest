// Production server: API under /api and the built Vite app from ./dist.
// Railway sets PORT (and DATABASE_URL once a Postgres database is attached).
import express from "express";
import compression from "compression";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { createStore } from "./server/store.js";
import { createApiRouter } from "./server/app.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.join(__dirname, "dist");
const isProduction = process.env.NODE_ENV === "production" || !!process.env.RAILWAY_ENVIRONMENT;
const apiOnly = process.argv.includes("--api-only");

if (!apiOnly && !fs.existsSync(path.join(distPath, "index.html"))) {
  console.error(`No build found at ${distPath}. Run "npm run build" first.`);
  process.exit(1);
}

const store = await createStore();
console.log(
  store.kind === "postgres"
    ? "Storing accounts and progress in Postgres."
    : `No DATABASE_URL set: storing accounts and progress in ${store.file}`,
);

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1); // Railway terminates HTTPS in front of the app
app.use(compression());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", createApiRouter(store, { secureCookies: isProduction }));

if (!apiOnly) {
  // Hashed build assets can be cached for a long time; index.html must not be.
  app.use(
    "/assets",
    express.static(path.join(distPath, "assets"), { immutable: true, maxAge: "1y" }),
  );
  app.use(express.static(distPath, { index: false, maxAge: "1h" }));

  // Client-side routing: every other GET returns the app shell.
  app.get("/{*path}", (_req, res) => {
    res.set("Cache-Control", "no-cache");
    res.sendFile(path.join(distPath, "index.html"));
  });
}

const port = parseInt(process.env.PORT || "3000", 10);
const server = app.listen(port, "0.0.0.0", () => {
  console.log(`OUIinvest listening on port ${port}`);
});

const shutdown = () => {
  server.close(() => store.close().finally(() => process.exit(0)));
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
