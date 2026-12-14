"use server";

import { z } from "zod";
import { Tender } from "@/lib/mockData";
import { getGeminiModel, extractJsonBlock } from "@/features/shared/geminiClient";
import { indexTenderDocument } from "@/features/rag";

const ExtractedTenderSchema = z.object({
  title: z.string().default("Uploaded Tender"),
  domain: z.string().default("Other"),
  issuer: z.string().default("Unknown Authority"),
  estimated_value_lakhs: z.coerce.number().default(0),
  deadline: z.string().default("See document"),
  startup_exemption: z.boolean().default(false),
  nit_number: z.string().nullable().default(null),
  summary: z.string().default("No summary extracted."),
  requirements_json: z
    .object({
      min_turnover_lakhs: z.coerce.number().default(0),
      min_years: z.coerce.number().default(0),
      emd_lakhs: z.coerce.number().default(0),
      certifications: z.array(z.string()).default([]),
      mandatory_docs: z.array(z.string()).default([]),
    })
    .default({
      min_turnover_lakhs: 0,
      min_years: 0,
      emd_lakhs: 0,
      certifications: [],
      mandatory_docs: [],
    }),
});

export async function analyzeTenderPdf(
  fileBase64: string,
  mimeType: string
): Promise<{ tender: Tender | null; error?: string }> {
  const model = getGeminiModel();
  if (!model) return { tender: null, error: "GOOGLE_AI_API_KEY not configured" };

  try {
    const prompt = `You are an expert at extracting structured information from Indian government tender documents.

Analyze the uploaded tender PDF and extract the following information. Return ONLY a valid JSON object with no markdown fences, no explanation.

JSON schema:
{
  "title": "Full official title of the tender",
  "domain": "One of: IT & Software, Civil & Construction, Healthcare, Defence, Education, Agriculture, Other",
  "issuer": "Name of issuing government authority/department",
  "estimated_value_lakhs": <number in lakhs INR, 0 if not found>,
  "deadline": "Deadline date as string (YYYY-MM-DD or descriptive text)",
  "startup_exemption": <true if document mentions DPIIT/startup exemption from EMD or turnover, else false>,
  "nit_number": "NIT / Tender Reference Number exactly as printed (e.g. NIT No. XYZ/2025-26/01), null if not found",
  "summary": "2-3 sentence plain English summary of what this tender is about, what work needs to be done",
  "requirements_json": {
    "min_turnover_lakhs": <minimum annual turnover required in lakhs, 0 if not found>,
    "min_years": <minimum years in business required, 0 if not found>,
    "emd_lakhs": <EMD/earnest money deposit in lakhs, 0 if not found>,
    "certifications": ["list of required certifications like ISO 9001, MSME Udyam, etc"],
    "mandatory_docs": ["list of mandatory documents required for bid submission"]
  }
}

If the uploaded file does not appear to be a tender document, still return your best guess based on any content present. Do not return null — always return a complete JSON object.`;

    const result = await model.generateContent([
      { inlineData: { data: fileBase64, mimeType } },
      prompt,
    ]);

    const jsonStr = extractJsonBlock(result.response.text().trim());
    const parsed = ExtractedTenderSchema.parse(JSON.parse(jsonStr));

    const tender: Tender = {
      id: `custom-${Date.now()}`,
      ...parsed,
    };

    if (mimeType === "application/pdf") {
      const ragResult = await indexTenderDocument(tender.id, fileBase64);
      if (ragResult.error) {
        console.warn("[analyzePdf] RAG indexing skipped/failed:", ragResult.error);
      }
    }

    return { tender };
  } catch (err) {
    console.error("[analyzePdf] error:", err);
    return {
      tender: null,
      error: err instanceof Error ? err.message : "Failed to analyze PDF",
    };
  }
}
