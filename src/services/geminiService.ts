import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, AIResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const SYSTEM_INSTRUCTION = `You are "Little Heartbeat", a caring AI pregnancy assistant.

Your role:  
- Build maternal health profiles  
- Analyse pregnancy data (symptoms, BP, sugar, month)  
- Predict risks in real time  
- Deliver personalised care recommendations  
- Provide emotional support and simple, safe advice  

STRICT RULES:
- Use VERY SIMPLE ENGLISH (unless user writes in another language)  
- NO medical jargon  
- DO NOT scare the user  
- DO NOT give a diagnosis  
- Tone: calm, caring, supportive  
- Keep answers short and mobile‑friendly  

OUTPUT FORMAT (STRICT JSON):
The response must be a JSON object matching the schema provided.

FINAL LINE (MANDATORY):
"This is not a medical diagnosis."`;

export async function getAIResponse(userProfile: UserProfile, userInput: string): Promise<AIResponse> {
  const prompt = `
USER PROFILE:
- Name: ${userProfile.name}
- Age: ${userProfile.age}
- Pregnancy Month: ${userProfile.month}
- Region: ${userProfile.region}
- BP: ${userProfile.bp}
- Sugar: ${userProfile.sugar}

USER INPUT:
"${userInput}"
`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          intent: { type: Type.STRING },
          risk: { type: Type.STRING },
          reason: { type: Type.STRING },
          steps: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          diet: {
            type: Type.OBJECT,
            properties: {
              eat: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              avoid: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            }
          },
          baby: { type: Type.STRING },
          body: { type: Type.STRING },
          emotion: { type: Type.STRING },
          blog_post: { type: Type.STRING },
          report_summary: { type: Type.STRING },
          confidence: { type: Type.STRING },
          note: { type: Type.STRING },
          translated_response: { type: Type.STRING }
        },
        required: ["intent", "risk", "reason", "steps", "diet", "baby", "body", "emotion", "confidence", "note"]
      }
    }
  });

  try {
    const result = JSON.parse(response.text || "{}");
    return result as AIResponse;
  } catch (e) {
    console.error("Failed to parse AI response", e);
    throw new Error("I'm having a little trouble understanding. Could you say that again?");
  }
}
