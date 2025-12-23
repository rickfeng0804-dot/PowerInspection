import { GoogleGenAI } from "@google/genai";

// Initialize Gemini
// Note: In a real app, ensure process.env.API_KEY is available.
// For this environment, we assume the system injects it.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeMeterReading = async (imageBase64: string): Promise<string> => {
  try {
    // Remove header if present (e.g., "data:image/jpeg;base64,")
    const cleanBase64 = imageBase64.split(',')[1] || imageBase64;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64
            }
          },
          {
            text: "Analyze this image of an industrial meter or gauge. Identify the numeric reading. Return ONLY the numeric value as a string (e.g., '120.5' or '50'). If it is a status switch, return 'ON' or 'OFF'. If unreadable, return 'N/A'. Do not add any markdown or explanation."
          }
        ]
      }
    });

    return response.text?.trim() || 'N/A';
  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    return 'Error';
  }
};