"use server";

import { z } from "zod";
import { getGeminiModel, extractJsonBlock } from "@/features/shared/geminiClient";
import { extractPdfText } from "@/features/shared/pdfText";
import { matchMandatoryDocsLocal } from "@/features/compliance/docMatcher";

export type ComplianceResult = {
  pass: boolean;
  found: string[];
  missing: string[];
};

const ComplianceSchema = z.object({
  found: z.array(z.string()).default([]),
  missing: z.array(z.string()).optional(),
});

export async function checkDocumentCompliance(
  fileBase64: string,
  mimeType: string,
  mandatoryDocs: string[]
): Promise<ComplianceResult> {
  // Fast local NLP check for text PDFs (no LLM call)
  if (mimeType === "application/pdf") {
    try {
      const text = await extractPdfText(fileBase64);
      if (text.length > 50) {
        const { found, missing } = matchMandatoryDocsLocal(text, mandatoryDocs);
        return { pass: missing.length === 0, found, missing };
      }
    } catch (err) {
      console.warn("[compliance] Local NLP check failed, falling back to Gemini:", err);
    }
  }

  // Fallback to Gemini Vision for scanned PDFs or images
  const model = getGeminiModel();
  if (!model) {
    return { pass: false, found: [], missing: mandatoryDocs };
  }

  try {
    const prompt = `You are a compliance checker for Indian government tender bid documents.

Analyze the uploaded document and determine which of these mandatory documents are present:
${mandatoryDocs.map((d, i) => `${i + 1}. ${d}`).join("\n")}

Rules:
- A document is "found" if the file clearly contains it, references it, or it is visible as a section/attachment
- Be practical: match by document name, heading, or clear content match
- Respond with ONLY a JSON object, no markdown fences, no explanation:
{"found": ["exact doc name from list"], "missing": ["exact doc name from list"]}`;

    const result = await model.generateContent([
      { inlineData: { data: fileBase64, mimeType } },
      prompt,
    ]);

    const jsonStr = extractJsonBlock(result.response.text().trim());
    const parsed = ComplianceSchema.parse(JSON.parse(jsonStr));
    const missing = parsed.missing ?? mandatoryDocs.filter((d) => !parsed.found.includes(d));

    return { pass: missing.length === 0, found: parsed.found, missing };
  } catch (err) {
    console.error("[compliance] Gemini error:", err);
    return { pass: false, found: [], missing: mandatoryDocs };
  }
}
