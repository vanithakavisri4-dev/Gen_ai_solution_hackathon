import { GoogleGenAI, Type } from "@google/genai";
import { Shipment, RiskAnalysis, AutoHealResult } from "../types";
import { Language } from "../translations";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
const LLM_MODEL = "gemini-1.5-flash";

const LANG_MAP: Record<Language, string> = {
  en: "English",
  es: "Spanish",
  zh: "Mandarin Chinese",
  jp: "Japanese"
};

/**
 * Analyzes shipment risk for preemptive disruption detection.
 * Logic: In production, this is triggered continuously by a streaming pipeline ingestion.
 * Designed for scalability: can be integrated with streaming pipelines (Kafka, Pub/Sub) for real-time processing of millions of shipments.
 */
export async function analyzeShipmentRisk(shipment: Shipment, language: Language = 'en'): Promise<RiskAnalysis> {
  const targetLang = LANG_MAP[language];
  const planned = shipment.pathData?.planned ?? [];
  const actual = shipment.pathData?.actual ?? [];
  
  const prompt = `
    [ROLE]
    AI Logistics Optimizer & Risk Analyst

    [OBJECTIVE]
    Predict supply chain disruptions BEFORE they occur using telemetry inference and route deviation trends.
    Optimize for minimum delay, cost, and risk.

    [INPUT DATA]
    - Planned Route: ${planned.map(w => w.city).join(' -> ')}
    - Actual Route: ${actual.map(w => w.city).join(' -> ')}
    - Current Location: ${shipment.currentLocation.city}
    - Payload Type: ${shipment.type}
    - Telemetry: Temp=${shipment.telemetry.temp}°C, Humidity=${shipment.telemetry.humidity}%, Shock=${shipment.telemetry.shock}G
    
    [RULES]
    1. Output ONLY valid JSON. No conversational text.
    2. Keep ALL city names in English.
    3. Use "City A -> City B" format for routes.
    4. Translate 'expectedDelay', 'recommendation', and 'reason' to ${targetLang}.
    
    [OUTPUT SCHEMA]
    {
      "status": "On-time" | "Delayed" | "Critical",
      "riskLevel": "Low" | "Medium" | "High" | "Critical",
      "riskScore": number (0.0 to 1.0),
      "issue": "Delay" | "Reroute" | "None",
      "expectedDelay": string,
      "suggestedRoute": string,
      "recommendation": string,
      "reason": string,
      "confidence": number (0.0 to 1.0)
    }
  `;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: LLM_MODEL,
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              status: { type: Type.STRING, enum: ["On-time", "Delayed", "Critical"] },
              riskLevel: { type: Type.STRING, enum: ["Low", "Medium", "High", "Critical"] },
              riskScore: { type: Type.NUMBER },
              issue: { type: Type.STRING, enum: ["Delay", "Reroute", "None"] },
              expectedDelay: { type: Type.STRING },
              suggestedRoute: { type: Type.STRING },
              recommendation: { type: Type.STRING },
              reason: { type: Type.STRING },
              confidence: { type: Type.NUMBER },
            },
            required: ["status", "riskLevel", "riskScore", "issue", "expectedDelay", "suggestedRoute", "recommendation", "reason", "confidence"]
          }
        }
      });

      const cleanText = (response.text || "").replace(/```json/g, "").replace(/```/g, "").trim();
      let data;
      try {
        data = JSON.parse(cleanText || "{}");
      } catch (e) {
        console.error("Invalid JSON from AI:", cleanText);
        throw new Error("AI returned invalid JSON format");
      }
      
      return {
        status: (data.status as any) || "On-time",
        riskLevel: (data.riskLevel as any) || "Low",
        riskScore: Math.min(1, Math.max(0, typeof data.riskScore === 'number' ? data.riskScore : 0)),
        issue: (data.issue as any) || "None",
        expectedDelay: data.expectedDelay || "None",
        suggestedRoute: data.suggestedRoute || "",
        recommendation: data.recommendation || "System monitoring standby.",
        reason: data.reason || "No anomalies detected.",
        confidence: Math.min(1, Math.max(0, typeof data.confidence === 'number' ? data.confidence : 0))
      };
    } catch (error) {
      console.error(`AI Analysis attempt ${attempt + 1} failed:`, error);
      if (attempt === 1) {
        return {
          status: "On-time",
          riskLevel: "Low",
          riskScore: 0,
          issue: "None",
          expectedDelay: "None",
          suggestedRoute: "",
          recommendation: "System monitoring standby.",
          reason: "No anomalies detected (Analytic Engine Offline).",
          confidence: 0
        };
      }
    }
  }
}

/**
 * Synthesizes an optimized route recovery plan.
 * Logic: In production, this is triggered by the autonomous auto-heal event pipeline.
 * Designed for scalability: can be integrated with streaming pipelines (Kafka, Pub/Sub) for real-time processing of millions of shipments.
 */
export async function autoHealRoute(source: string, destination: string, disruption: string, language: Language = 'en'): Promise<AutoHealResult> {
  const targetLang = LANG_MAP[language];
  
  const prompt = `
    [ROLE]
    AI Logistics Routing Optimizer

    [OBJECTIVE]
    Synthesize a restored route recovery plan following a disruption.
    Ensure route is realistic and adheres to global logistics corridors.

    [INPUT DATA]
    - Origin: ${source}
    - Destination: ${destination}
    - Disruption: ${disruption}
    
    [RULES]
    1. Output ONLY valid JSON.
    2. City names MUST remain in English.
    3. Use "City A -> City B" format for the route.
    4. Translate 'expectedDelay', 'reason', and 'estimatedImpact' to ${targetLang}.

    [OUTPUT SCHEMA]
    {
      "status": "On-time" | "Delayed" | "Critical",
      "expectedDelay": string,
      "suggestedRoute": string,
      "riskLevel": "Low" | "Medium" | "High" | "Critical",
      "riskScore": number (0.0 to 1.0),
      "reason": string,
      "estimatedImpact": string,
      "confidence": number (0.0 to 1.0)
    }
  `;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: LLM_MODEL,
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              status: { type: Type.STRING, enum: ["On-time", "Delayed", "Critical"] },
              expectedDelay: { type: Type.STRING },
              suggestedRoute: { type: Type.STRING },
              riskLevel: { type: Type.STRING, enum: ["Low", "Medium", "High", "Critical"] },
              riskScore: { type: Type.NUMBER },
              reason: { type: Type.STRING },
              estimatedImpact: { type: Type.STRING },
              confidence: { type: Type.NUMBER },
            },
            required: ["status", "expectedDelay", "suggestedRoute", "riskLevel", "riskScore", "reason", "estimatedImpact", "confidence"]
          }
        }
      });

      const cleanText = (response.text || "").replace(/```json/g, "").replace(/```/g, "").trim();
      const data = JSON.parse(cleanText || "{}");

      return {
        status: (data.status as any) || "Critical",
        expectedDelay: data.expectedDelay || "Unknown",
        suggestedRoute: data.suggestedRoute || "Manual reroute required.",
        riskLevel: (data.riskLevel as any) || "Critical",
        riskScore: Math.min(1, Math.max(0, typeof data.riskScore === 'number' ? data.riskScore : 1.0)),
        reason: data.reason || "AI synthesis failed due to environmental complexity.",
        estimatedImpact: data.estimatedImpact || "Unknown",
        confidence: Math.min(1, Math.max(0, typeof data.confidence === 'number' ? data.confidence : 0))
      };
    } catch (error) {
      console.error(`Auto-Heal attempt ${attempt + 1} failed (Lexical/Network):`, error);
      if (attempt === 1) {
        return {
          status: "Critical",
          expectedDelay: "Unknown",
          suggestedRoute: "Manual reroute required.",
          riskLevel: "Critical",
          riskScore: 1.0,
          reason: "AI synthesis failed due to environmental complexity.",
          estimatedImpact: "Unknown",
          confidence: 0
        };
      }
    }
  }

  return { status: "Critical", expectedDelay: "Unknown", suggestedRoute: "Manual Reroute", riskLevel: "Critical", riskScore: 1, reason: "Engine Error", estimatedImpact: "Unknown", confidence: 0 };
}
