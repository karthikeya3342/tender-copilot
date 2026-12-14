"use server";

import { getGeminiModel } from "@/features/shared/geminiClient";

export async function translateToKannada(text: string): Promise<string> {
  const model = getGeminiModel();
  if (!model) return text;

  try {
    const result = await model.generateContent(
      `Translate the following text to Kannada (ಕನ್ನಡ script). Return ONLY the Kannada translation, no English, no explanation:\n\n${text}`
    );
    return result.response.text().trim();
  } catch {
    return text;
  }
}
