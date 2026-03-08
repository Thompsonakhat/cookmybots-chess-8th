import express from "express";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { safeErr } from "./lib/errors.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function startServer(cfg) {
  const app = express();
  app.use(express.json());

  const distDir = path.join(__dirname, "..", "webapp", "dist");
  const indexHtml = path.join(distDir, "index.html");

  app.use((req, _res, next) => {
    if (req.path === "/app" || req.path.startsWith("/app/") || req.path === "/health") {
      console.log("[http] request", { path: req.path, method: req.method });
    }
    next();
  });

  app.get("/health", (_req, res) => {
    res.json({ ok: true, app: "cookmybots-chess" });
  });

  app.get("/api/config", (_req, res) => {
    res.json({
      ok: true,
      output: {
        type: "config",
        webappUrl: cfg.WEBAPP_URL,
      },
    });
  });

  if (fs.existsSync(distDir)) {
    app.use("/app", express.static(distDir));
  }

  function sendIndex(res) {
    if (!fs.existsSync(indexHtml)) {
      return res.status(200).send("Web app not built yet. Run npm run build.");
    }
    return res.sendFile(indexHtml);
  }

  app.get("/app", (_req, res) => sendIndex(res));
  app.get("/app/*splat", (_req, res) => sendIndex(res));
  app.get("/", (_req, res) => res.redirect("/app"));

  app.use((err, _req, res, _next) => {
    console.error("[http] critical failure", { err: safeErr(err) });
    res.status(500).json({ ok: false, message: "Internal server error" });
  });

  await new Promise((resolve) => {
    app.listen(cfg.PORT, () => {
      console.log("[http] listening", { port: cfg.PORT });
      resolve(null);
    });
  });
}
