import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  enhancePromptWithGemini,
  generateImageWithPollinations,
  normalizeGeminiError,
} from "./server/gemini.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  // POST /api/enhance-prompt — expands a basic prompt using gemini-helium (with fallback)
  app.post("/api/enhance-prompt", async (req, res) => {
    try {
      const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
      const style = typeof req.body?.style === "string" ? req.body.style.trim() : undefined;

      if (!prompt) {
        res.status(400).json({ error: "Please enter a prompt before enhancing.", code: "INVALID_INPUT" });
        return;
      }

      if (prompt.length > 2000) {
        res.status(400).json({ error: "Prompt is too long. Please keep it under 2,000 characters.", code: "INVALID_INPUT" });
        return;
      }

      const enhancedPrompt = await enhancePromptWithGemini(prompt, style);
      res.json({ enhancedPrompt });
    } catch (err) {
      const normalized = normalizeGeminiError(err);
      console.error("[/api/enhance-prompt]", normalized.code, normalized.message);
      res.status(normalized.status).json({ error: normalized.message, code: normalized.code });
    }
  });

  // POST /api/generate-image — generates an image using Pollinations.ai (no API key required)
  app.post("/api/generate-image", async (req, res) => {
    try {
      const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
      const style = typeof req.body?.style === "string" ? req.body.style.trim() : undefined;

      if (!prompt) {
        res.status(400).json({ error: "Please enter a prompt before generating an image.", code: "INVALID_INPUT" });
        return;
      }

      if (prompt.length > 3000) {
        res.status(400).json({ error: "Prompt is too long. Please keep it under 3,000 characters.", code: "INVALID_INPUT" });
        return;
      }

      const result = await generateImageWithPollinations(prompt, style);
      res.json(result);
    } catch (err) {
      const normalized = normalizeGeminiError(err);
      console.error("[/api/generate-image]", normalized.code, normalized.message);
      res.status(normalized.status).json({ error: normalized.message, code: normalized.code });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.resolve(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Nocturne server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
