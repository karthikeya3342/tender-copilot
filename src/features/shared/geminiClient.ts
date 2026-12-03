import { GoogleGenerativeAI, GenerativeModel } from "@google/generative-ai";

export const DEFAULT_CHAT_MODEL = "gemini-2.5-flash";

export function getGeminiModel(
  modelName = DEFAULT_CHAT_MODEL,
  systemInstruction?: string
): GenerativeModel | null {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey || apiKey === "your_google_ai_studio_key_here") return null;

  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({
    model: modelName,
    ...(systemInstruction ? { systemInstruction } : {}),
  });
}

export function extractJsonBlock(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("No JSON object found in model response");
  }
  return text.slice(start, end + 1);
}
