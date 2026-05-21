import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize GoogleGenAI client (safe fallback if key missing)
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = new GoogleGenAI({
    apiKey: apiKey || "",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // Health endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Translate API
  app.post("/api/translate", async (req, res) => {
    const { text } = req.body;
    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "한국어 텍스트는 필수입니다." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ 
        error: "GEMINI_API_KEY 환경변수가 설정되지 않았습니다. AI Studio Secrets 패널에서 설정해주세요." 
      });
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Translate the following Korean text into English, Japanese, and Chinese.
Make sure the translations are natural everyday/colloquial expressions (자연스러운 일상 표현).

For Japanese and Chinese, provide the romanization/pronunciation guide (Romaji for Japanese, Pinyin for Chinese).
For English, provide a simple sound tip or natural intonation tip.
Also provide a short context note (when/how to use this expression in Korean/Target language, or extra details).

Korean text: "${text}"

You must respond with a JSON object strictly matching this schema:
{
  "english": {
    "translation": "English translation here (must be natural and grammatically correct)",
    "pronunciation": "Simple natural pronunciation guide or sound tip",
    "note": "When to use / register / subtle feeling description"
  },
  "japanese": {
    "translation": "Japanese translation here (with kanji/kana as natural)",
    "pronunciation": "Romaji guide (e.g., Ohayou gozaimasu)",
    "note": "When to use / register / subtle feeling description"
  },
  "chinese": {
    "translation": "Chinese translation here (simplified characters)",
    "pronunciation": "Pinyin guide (e.g., Nǐ hǎo)",
    "note": "When to use / register / subtle feeling description"
  }
}`,
        config: {
          responseMimeType: "application/json",
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("AI로부터 빈 응답을 받았습니다.");
      }

      const parsedData = JSON.parse(responseText.trim());
      res.json(parsedData);
    } catch (err: any) {
      console.error("Translation server error:", err);
      res.status(500).json({ error: err.message || "번역에 실패하였습니다." });
    }
  });

  // TTS Proxy
  app.get("/api/tts", async (req, res) => {
    const { lang, text } = req.query;
    if (!lang || !text) {
      return res.status(400).json({ error: "Missing lang or text parameters" });
    }

    try {
      const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${encodeURIComponent(lang as string)}&client=tw-ob&q=${encodeURIComponent(text as string)}`;
      const response = await fetch(ttsUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Referer": "https://translate.google.com/"
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch audio from Google TTS: ${response.statusText}`);
      }

      res.setHeader("Content-Type", "audio/mpeg");
      const arrayBuffer = await response.arrayBuffer();
      res.send(Buffer.from(arrayBuffer));
    } catch (err: any) {
      console.error("TTS Proxy error:", err);
      res.status(500).json({ error: err.message || "음성 합성에 실패하였습니다." });
    }
  });

  // Vite Integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
