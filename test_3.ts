import { GoogleGenAI } from "@google/genai";
import * as dotenv from 'dotenv';
dotenv.config();

async function run() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const models = [
    "gemini-1.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-pro"
  ];
  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model: model,
        contents: "Hello",
      });
      console.log(model, "worked!");
    } catch(e: any) {
      console.log(model, "failed", e.message);
    }
  }
}
run();
