// Production server: serves the built Vite app from ./dist.
// Railway sets PORT; locally it defaults to 3000.
import express from "express";
import compression from "compression";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.join(__dirname, "dist");

if (!fs.existsSync(path.join(distPath, "index.html"))) {
  console.error(`No build found at ${distPath}. Run "npm run build" first.`);
  process.exit(1);
}

const app = express();
app.disable("x-powered-by");
app.use(compression());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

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

const port = parseInt(process.env.PORT || "3000", 10);
app.listen(port, "0.0.0.0", () => {
  console.log(`OUIinvest listening on port ${port}`);
});
