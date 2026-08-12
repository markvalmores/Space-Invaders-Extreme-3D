import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function generateStageConfig(theme: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a JSON configuration for a space invaders stage with the theme: ${theme}. 
    Include: background gradient colors (array of 2 strings), enemy color palette (array of 3 strings), enemy movement speed (number), and enemy count (number).`,
    config: {
      responseMimeType: "application/json",
    },
  });
  return JSON.parse(response.text!);
}
