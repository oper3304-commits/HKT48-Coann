import { GoogleGenAI } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;

export function getAI() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is required for AI features");
    }
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
}

export async function generateMemberImage(memberName: string): Promise<string> {
  const ai = getAI();
  
  const prompt = `A high-quality, professional idol profile portrait of HKT48 member ${memberName}. 
  The style should be bright, clean, and aesthetic, typical of Japanese idol profile photos. 
  Soft lighting, natural background, looking at the camera with a gentle smile.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: prompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        },
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image data returned from AI");
  } catch (error) {
    console.error("AI Image Generation failed:", error);
    throw error;
  }
}
