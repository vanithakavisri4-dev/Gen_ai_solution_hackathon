import { GoogleGenAI, Type } from "@google/genai";
import { Shipment, RiskAnalysis, AutoHealResult } from "../types";
import { Language } from "../translations";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
const LLM_MODEL = "gemini-3-flash-preview";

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
  const source = shipment.pathData?.planned[0]?.city || 'Unknown';
  const destination = shipment.pathData?.planned[shipment.pathData?.planned.length - 1]?.city || 'Unknown';
  
  const prompt = `You are a supply chain risk analysis AI.

Return ONLY valid JSON.

{
  "delay_risk": "Low/Medium/High",
  "reason": "string",
  "action": "string",
  "social_impact": "string",
  "suggested_route": "string"
}

Input:
Source: ${source}
Destination: ${destination}
Current Status: ${shipment.currentLocation.city}
Cargo Type: ${shipment.type}
Language for reason, action, social_impact and suggested_route: ${targetLang}`;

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
              delay_risk: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
              reason: { type: Type.STRING },
              action: { type: Type.STRING },
              social_impact: { type: Type.STRING },
              suggested_route: { type: Type.STRING },
            },
            required: ["delay_risk", "reason", "action", "social_impact", "suggested_route"]
          }
        }
      });

      const cleanText = (response.text || "").replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanText);

      let riskVal = parsed.delay_risk;
      let riskLevel: 'Low' | 'Medium' | 'High' | 'Critical' = 
        riskVal === "High" ? "High" : 
        riskVal === "Medium" ? "Medium" : "Low";

      let status: 'On-time' | 'Delayed' | 'Critical' = "On-time";
      if (riskLevel === "Medium") status = "Delayed";
      if (riskLevel === "High") status = "Critical";

      let riskScore = 0.1;
      if (riskLevel === "Medium") riskScore = 0.5;
      if (riskLevel === "High") riskScore = 0.9;
      
      return {
        status,
        riskLevel,
        riskScore,
        issue: riskLevel === "Low" ? "None" : (riskLevel === "Medium" ? "Delay" : "Reroute"),
        expectedDelay: "Unknown",
        suggestedRoute: parsed.suggested_route || "",
        recommendation: parsed.action || "System monitoring standby.",
        reason: parsed.reason || "No anomalies detected.",
        socialImpact: parsed.social_impact || "N/A",
        confidence: 0.9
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
          recommendation: "System error, please try again",
          reason: "System error, please try again",
          confidence: 0
        };
      }
    }
  }

  return {
    status: "On-time",
    riskLevel: "Low",
    riskScore: 0,
    issue: "None",
    expectedDelay: "None",
    suggestedRoute: "",
    recommendation: "System error, please try again",
    reason: "System error, please try again",
    confidence: 0
  };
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
      "expectedDelay": "string",
      "suggestedRoute": "string",
      "riskLevel": "Low" | "Medium" | "High" | "Critical",
      "riskScore": 0.8,
      "reason": "string",
      "estimatedImpact": "string",
      "confidence": 0.9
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
        suggestedRoute: data.suggestedRoute || "Rotterdam",
        riskLevel: (data.riskLevel as any) || "Critical",
        riskScore: Math.min(1, Math.max(0, typeof data.riskScore === 'number' ? data.riskScore : 1.0)),
        reason: data.reason || "AI synthesis failed due to environmental complexity.",
        estimatedImpact: data.estimatedImpact || "Unknown",
        confidence: Math.min(1, Math.max(0, typeof data.confidence === 'number' ? data.confidence : 0))
      };
    } catch (error) {
      console.error(`Auto-Heal attempt ${attempt + 1} failed:`, error);
      if (attempt === 1) {
        return {
          status: "Critical",
          expectedDelay: "Unknown",
          suggestedRoute: "Rotterdam",
          riskLevel: "Critical",
          riskScore: 1.0,
          reason: "System error, please try again",
          estimatedImpact: "System error, please try again",
          confidence: 0
        };
      }
    }
  }

  return { status: "Critical", expectedDelay: "Unknown", suggestedRoute: "Rotterdam", riskLevel: "Critical", riskScore: 1, reason: "System error, please try again", estimatedImpact: "System error, please try again", confidence: 0 };
}
