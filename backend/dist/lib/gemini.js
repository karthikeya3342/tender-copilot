import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../config/env.js";
export const DEFAULT_CHAT_MODEL = "gemini-2.5-flash";
export const EMBEDDING_MODEL = "gemini-embedding-001";
export function isGeminiConfigured() {
    return Boolean(env.GOOGLE_AI_API_KEY && env.GOOGLE_AI_API_KEY !== "your_google_ai_studio_key_here");
}
export function getGeminiModel(modelName = DEFAULT_CHAT_MODEL, systemInstruction) {
    if (!isGeminiConfigured())
        return null;
    const genAI = new GoogleGenerativeAI(env.GOOGLE_AI_API_KEY);
    return genAI.getGenerativeModel({
        model: modelName,
        ...(systemInstruction ? { systemInstruction } : {}),
    });
}
export function extractJsonBlock(text) {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1 || end <= start) {
        throw new Error("No JSON object found in model response");
    }
    return text.slice(start, end + 1);
}
//# sourceMappingURL=gemini.js.map