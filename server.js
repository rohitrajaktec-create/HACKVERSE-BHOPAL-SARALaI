
import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Correct frontend folder path
const frontendFolder = path.resolve(__dirname, "../frontend");

console.log("Frontend folder:", frontendFolder);

app.use(express.json({ limit: "1mb" }));

// Serve HTML, CSS and JS
app.use(express.static(frontendFolder));

if (!process.env.GEMINI_API_KEY) {
  console.error("GEMINI_API_KEY missing in backend/.env");
  process.exit(1);
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

// Homepage
app.get("/", (req, res) => {
  res.sendFile(path.join(frontendFolder, "index.html"));
});

// SARAL AI API
app.post("/api/saral", async (req, res) => {
  try {
    const {
      feature,
      text,
      targetLanguage = "English",
      tone = "simple"
    } = req.body;

    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        error: "Please enter some text."
      });
    }

    if (!["explain", "translate", "guide"].includes(feature)) {
      return res.status(400).json({
        error: "Invalid AI mode."
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: text,
      config: {
        systemInstruction: `
          You are SARAL AI, an everyday life assistant.

          Mode: ${feature}
          Language: ${targetLanguage}
          Style: ${tone}

          Explain difficult information simply.
          Translate naturally while preserving meaning.
          Convert instructions into ordered practical steps.
          Do not invent facts.
          Include appropriate medical and legal cautions.
        `,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            mainOutput: { type: Type.STRING },
            keyPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            watchOut: { type: Type.STRING }
          },
          required: [
            "title",
            "mainOutput",
            "keyPoints",
            "watchOut"
          ]
        }
      }
    });

    const result = JSON.parse(response.text);

    res.json({ result });

  } catch (error) {
    console.error("SARAL AI error:", error);

    res.status(500).json({
      error: "AI request failed. Check your API key and server logs."
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`SARAL AI running at http://localhost:${PORT}`);
});
