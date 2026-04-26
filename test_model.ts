import { GoogleGenAI } from "@google/genai";
import * as dotenv from 'dotenv';
dotenv.config();

async function run() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const models = ["gemini-3-flash-preview", "gemini-3.1-pro-preview", "gemini-2.5-flash", "gemini-1.5-flash", "gemini-3.0-flash-preview", "gemini-3.1-flash-preview"];
  for (const model of models) {
    try {
      await ai.models.generateContent({
        model: model,
        contents: "Hello",
      });
      console.log(model, "success");
    } catch (e: any) {
      console.error(model, "failed:", e.message);
    }
  }
}
run();
