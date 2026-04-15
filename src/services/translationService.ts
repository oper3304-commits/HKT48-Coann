import { GoogleGenAI, Type } from "@google/genai";

let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn('GEMINI_API_KEY is not set. Translations will fallback to original text.');
    }
    aiClient = new GoogleGenAI({ apiKey: key || 'dummy-key' });
  }
  return aiClient;
}

export interface TranslationResult {
  kr: string;
  en: string;
  jp: string;
}

export async function translateMemberInfo(text: string, sourceLang: 'kr' | 'en' | 'jp'): Promise<TranslationResult> {
  if (!text) return { kr: '', en: '', jp: '' };

  try {
    const ai = getAIClient();
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not set");
    }
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Translate the following HKT48 member information (name or place) into Korean, English, and Japanese. 
      The input is in ${sourceLang === 'kr' ? 'Korean' : sourceLang === 'en' ? 'English' : 'Japanese'}: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            kr: { type: Type.STRING, description: "Korean translation" },
            en: { type: Type.STRING, description: "English translation" },
            jp: { type: Type.STRING, description: "Japanese translation" },
          },
          required: ["kr", "en", "jp"],
        },
      },
    });

    const result = JSON.parse(response.text || '{}');
    return {
      kr: result.kr || text,
      en: result.en || text,
      jp: result.jp || text,
    };
  } catch (error) {
    console.error("Translation error:", error);
    return {
      kr: text,
      en: text,
      jp: text,
    };
  }
}
