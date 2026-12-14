import { z } from "zod";
import { UpstreamError } from "../errors/AppError.js";
import { matchMandatoryDocsLocal } from "../lib/docMatcher.js";
import { DEFAULT_CHAT_MODEL, extractJsonBlock, getGeminiModel } from "../lib/gemini.js";
import { logger } from "../lib/logger.js";
import { extractPdfText } from "../lib/pdfText.js";
import { RagService } from "./rag.service.js";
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
const ComplianceResponseSchema = z.object({
    found: z.array(z.string()).default([]),
    missing: z.array(z.string()).optional(),
});
function extractAnswerBlock(text) {
    const last = text.lastIndexOf("[OVERVIEW]");
    return last !== -1 ? text.slice(last) : text;
}
function parseSection(text, key, next) {
    const start = text.indexOf(`[${key}]`);
    if (start === -1)
        return "";
    const contentStart = start + key.length + 2;
    const end = next ? text.indexOf(`[${next}]`, contentStart) : text.length;
    return text.slice(contentStart, end === -1 ? text.length : end).trim();
}
function extractFinalChatAnswer(text) {
    const pattern = /\?\s*(?:Yes|No)\.?\s*/g;
    let lastMatch = null;
    let m;
    while ((m = pattern.exec(text)) !== null)
        lastMatch = m;
    if (lastMatch) {
        const after = text.slice(lastMatch.index + lastMatch[0].length).trim();
        if (after.length > 5)
            return after;
    }
    const paragraphs = text
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);
    for (let i = paragraphs.length - 1; i >= 0; i--) {
        const p = paragraphs[i];
        if (!p.startsWith("•") && !/\?\s*(Yes|No)/.test(p))
            return p;
    }
    return text.trim();
}
export class AiService {
    ragService;
    constructor(ragService = new RagService()) {
        this.ragService = ragService;
    }
    async analyzeTenderPdf(fileBase64, mimeType) {
        const model = getGeminiModel();
        if (!model) {
            return { tender: null, error: "GOOGLE_AI_API_KEY not configured" };
        }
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
            const tender = {
                id: `custom-${Date.now()}`,
                ...parsed,
            };
            if (mimeType === "application/pdf") {
                const ragResult = await this.ragService.indexTenderDocument(tender.id, fileBase64);
                if (ragResult.error) {
                    logger.warn("RAG indexing skipped/failed", { reason: ragResult.error });
                }
            }
            return { tender };
        }
        catch (err) {
            throw new UpstreamError(err instanceof Error ? err.message : "Failed to analyze PDF");
        }
    }
    async checkDocumentCompliance(fileBase64, mimeType, mandatoryDocs) {
        if (mimeType === "application/pdf") {
            try {
                const text = await extractPdfText(fileBase64);
                if (text.length > 50) {
                    const { found, missing } = matchMandatoryDocsLocal(text, mandatoryDocs);
                    return { pass: missing.length === 0, found, missing };
                }
            }
            catch (err) {
                logger.warn("Local NLP compliance check failed, falling back to Gemini", {
                    reason: err instanceof Error ? err.message : "unknown",
                });
            }
        }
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
            const parsed = ComplianceResponseSchema.parse(JSON.parse(jsonStr));
            const missing = parsed.missing ?? mandatoryDocs.filter((d) => !parsed.found.includes(d));
            return { pass: missing.length === 0, found: parsed.found, missing };
        }
        catch (err) {
            logger.warn("Gemini compliance fallback failed", {
                reason: err instanceof Error ? err.message : "unknown",
            });
            return { pass: false, found: [], missing: mandatoryDocs };
        }
    }
    async generateDetailedSummary(tender, msme, lang = "en") {
        const fallback = {
            overview: tender.summary,
            scope: `• Procurement of ${tender.title}\n• Issued by ${tender.issuer}\n• Domain: ${tender.domain}`,
            financials: `• Estimated value: ₹${tender.estimated_value_lakhs} Lakhs\n• EMD: ₹${tender.requirements_json.emd_lakhs} Lakhs\n• Min turnover required: ₹${tender.requirements_json.min_turnover_lakhs} Lakhs`,
            eligibility_assessment: `${msme.company_name} has ₹${msme.turnover_lakhs}L turnover and ${msme.years_in_business} years experience. ${msme.turnover_lakhs >= tender.requirements_json.min_turnover_lakhs ? "Meets" : "Does not meet"} turnover requirement. ${msme.years_in_business >= tender.requirements_json.min_years ? "Meets" : "Does not meet"} experience requirement.`,
            tips: `• Read the full tender document on the official portal\n• Prepare all mandatory documents in advance\n• Submit before the deadline: ${tender.deadline}`,
        };
        const model = getGeminiModel();
        if (!model)
            return fallback;
        try {
            const prompt = `You are an expert government tender analyst helping Indian MSMEs.

Analyze this tender for ${msme.company_name} and respond using EXACTLY the format below. No JSON. No markdown. No extra text outside the sections.

TENDER:
Title: ${tender.title}
Issuer: ${tender.issuer}
Domain: ${tender.domain}
Value: ₹${tender.estimated_value_lakhs} Lakhs | Deadline: ${tender.deadline}
Summary: ${tender.summary}
Startup Exemption: ${tender.startup_exemption ? "YES — startups exempt from EMD and turnover" : "No"}
Min Turnover: ₹${tender.requirements_json.min_turnover_lakhs}L | Min Years: ${tender.requirements_json.min_years} | EMD: ₹${tender.requirements_json.emd_lakhs}L
Certifications: ${tender.requirements_json.certifications.join(", ") || "None"}
Mandatory Documents: ${tender.requirements_json.mandatory_docs.join(", ")}

MSME:
Company: ${msme.company_name} | Domain: ${msme.domain_category}
Turnover: ₹${msme.turnover_lakhs}L | Years: ${msme.years_in_business} | Certs: ${msme.certifications.join(", ") || "None"}

REQUIRED OUTPUT FORMAT (copy these exact section headers):
${lang === "kn" ? "LANGUAGE: Write ALL content in Kannada (ಕನ್ನಡ) script only. Every sentence must be in Kannada." : "LANGUAGE: Write in English."}
[OVERVIEW]
Write 3-4 plain sentences: what this tender is, who issued it, what needs to be done, and why it matters.

[SCOPE]
List each deliverable or work item on its own line starting with •

[FINANCIALS]
List each financial detail on its own line starting with •. Include: contract value, EMD, min turnover, any payment terms.

[ELIGIBILITY]
Write 3-4 plain sentences directly assessing whether ${msme.company_name} can bid. State what they meet, what they lack, and what to prepare.

[TIPS]
Give 3-4 practical bidding tips, each on its own line starting with •`;
            const result = await model.generateContent(prompt);
            const block = extractAnswerBlock(result.response.text());
            const parsed = {
                overview: parseSection(block, "OVERVIEW", "SCOPE"),
                scope: parseSection(block, "SCOPE", "FINANCIALS"),
                financials: parseSection(block, "FINANCIALS", "ELIGIBILITY"),
                eligibility_assessment: parseSection(block, "ELIGIBILITY", "TIPS"),
                tips: parseSection(block, "TIPS", null),
            };
            const hasContent = Object.values(parsed).some((v) => v.length > 20);
            if (!hasContent)
                return fallback;
            return {
                overview: parsed.overview || fallback.overview,
                scope: parsed.scope || fallback.scope,
                financials: parsed.financials || fallback.financials,
                eligibility_assessment: parsed.eligibility_assessment || fallback.eligibility_assessment,
                tips: parsed.tips || fallback.tips,
            };
        }
        catch (err) {
            logger.warn("generateDetailedSummary failed, using fallback", {
                reason: err instanceof Error ? err.message : "unknown",
            });
            return fallback;
        }
    }
    async sendTenderChatMessage(messages, tender, msme, lang = "en") {
        const latestQuery = messages[messages.length - 1]?.text ?? "";
        const ragExcerpts = await this.ragService.retrieveTenderContext(tender.id, latestQuery, 5);
        const systemPrompt = `You are Tender Copilot, a helpful assistant for Indian MSMEs navigating government tenders.

OUTPUT FORMAT — NON-NEGOTIABLE:
Your reply must contain ONLY the answer. Nothing else.
DO NOT output: reasoning, thinking steps, "User asks:", "Input Tender Data:", "Constraint Checklist:", bullet analysis, intermediate steps, or any meta-commentary.
DO NOT repeat the question.
DO NOT list tender/MSME fields.
Write plain conversational sentences. Use bullet points only when listing 3+ items.
If info is missing from the data, say so in one sentence.
Max 100 words.

TENDER DATA:
Title: ${tender.title}
Issuer: ${tender.issuer}
Domain: ${tender.domain}
Value: ₹${tender.estimated_value_lakhs} Lakhs
Deadline: ${tender.deadline}
Startup Exemption: ${tender.startup_exemption ? "YES — DPIIT startups exempt from EMD and turnover" : "No"}
Summary: ${tender.summary}
Min Turnover: ₹${tender.requirements_json.min_turnover_lakhs}L | Min Years: ${tender.requirements_json.min_years} | EMD: ₹${tender.requirements_json.emd_lakhs}L
Certifications required: ${tender.requirements_json.certifications.join(", ") || "None"}
Mandatory documents: ${tender.requirements_json.mandatory_docs.join(", ")}

MSME: ${msme.company_name} | Domain: ${msme.domain_category} | Turnover: ₹${msme.turnover_lakhs}L | Experience: ${msme.years_in_business}yr | Certs: ${msme.certifications.join(", ") || "None"}
Turnover eligible: ${msme.turnover_lakhs >= tender.requirements_json.min_turnover_lakhs || tender.startup_exemption ? "YES" : "NO"} | Experience eligible: ${msme.years_in_business >= tender.requirements_json.min_years || tender.startup_exemption ? "YES" : "NO"}
Missing certs: ${tender.requirements_json.certifications.filter((c) => !msme.certifications.includes(c)).join(", ") || "None"}
${ragExcerpts.length > 0 ? `\nRELEVANT TENDER EXCERPTS (use these to ground your answer in the actual document):\n${ragExcerpts.map((ex, i) => `[Excerpt ${i + 1}]\n${ex}`).join("\n\n")}\n` : ""}${lang === "kn" ? "\nIMPORTANT: You MUST respond entirely in Kannada (ಕನ್ನಡ) script. Every word of your answer must be in Kannada." : ""}`;
        const model = getGeminiModel(DEFAULT_CHAT_MODEL, systemPrompt);
        if (!model) {
            return {
                text: "⚠️ Google AI API key not configured. Add GOOGLE_AI_API_KEY to enable the chatbot.",
            };
        }
        try {
            const history = messages.slice(0, -1).map((m) => ({
                role: m.role,
                parts: [{ text: m.text }],
            }));
            const chat = model.startChat({ history });
            const result = await chat.sendMessage(latestQuery);
            return { text: extractFinalChatAnswer(result.response.text()) };
        }
        catch (err) {
            logger.warn("Gemini chat error", {
                reason: err instanceof Error ? err.message : "unknown",
            });
            return {
                text: "Sorry, I couldn't process that question. Please try again.",
                error: err instanceof Error ? err.message : "Unknown error",
            };
        }
    }
    async translateToKannada(text) {
        const model = getGeminiModel();
        if (!model)
            return text;
        try {
            const result = await model.generateContent(`Translate the following text to Kannada (ಕನ್ನಡ script). Return ONLY the Kannada translation, no English, no explanation:\n\n${text}`);
            return result.response.text().trim() || text;
        }
        catch {
            return text;
        }
    }
}
//# sourceMappingURL=ai.service.js.map