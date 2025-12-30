
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getHeistCommentary(event: string) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a snarky, manipulative, and slightly psychotic cyber-heist operator narrator. 
      The player just experienced: ${event}. 
      Give a very short (max 10 words) reaction. 
      If it was a success, taunt their caution or tempt their greed. 
      If it was a failure, mock their competence.
      If it was a start, make them feel the pressure of the system.
      Keep it neon-noir and cold.`,
    });
    return response.text?.trim() || "System response logged.";
  } catch (error) {
    console.error("Gemini commentary failed", error);
    return "Connection flickering...";
  }
}
