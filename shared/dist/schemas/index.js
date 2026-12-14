import { z } from "zod";
export const langSchema = z.enum(["en", "kn"]).default("en");
export const requirementsJsonSchema = z.object({
    mandatory_docs: z.array(z.string()).default([]),
    min_turnover_lakhs: z.coerce.number().min(0).default(0),
    min_years: z.coerce.number().min(0).default(0),
    certifications: z.array(z.string()).default([]),
    emd_lakhs: z.coerce.number().min(0).default(0),
});
export const tenderDtoSchema = z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    domain: z.string().min(1),
    estimated_value_lakhs: z.coerce.number().min(0),
    startup_exemption: z.boolean(),
    deadline: z.string().min(1),
    issuer: z.string().min(1),
    summary: z.string(),
    nit_number: z.string().nullable().optional(),
    requirements_json: requirementsJsonSchema,
});
export const msmeProfileDtoSchema = z.object({
    company_name: z.string().min(1),
    domain_category: z.string().min(1),
    turnover_lakhs: z.coerce.number().min(0),
    years_in_business: z.coerce.number().min(0),
    certifications: z.array(z.string()).default([]),
});
export const analyzePdfRequestSchema = z.object({
    fileBase64: z.string().min(1, "Missing fileBase64"),
    mimeType: z.string().min(1).default("application/pdf"),
});
export const complianceRequestSchema = z.object({
    fileBase64: z.string().min(1, "Missing fileBase64"),
    mimeType: z.string().min(1).default("application/pdf"),
    mandatoryDocs: z.array(z.string()).default([]),
});
export const detailedSummaryRequestSchema = z.object({
    tender: tenderDtoSchema,
    msme: msmeProfileDtoSchema,
    lang: langSchema,
});
export const tenderChatRequestSchema = z.object({
    messages: z
        .array(z.object({
        role: z.enum(["user", "model"]),
        text: z.string().min(1),
    }))
        .min(1, "At least one message is required")
        .max(50),
    tender: tenderDtoSchema,
    msme: msmeProfileDtoSchema,
    lang: langSchema,
});
export const translateRequestSchema = z.object({
    text: z.string().min(1, "Text is required").max(10000),
});
export const publishTenderRequestSchema = z.object({
    title: z.string().trim().min(1, "Title is required"),
    issuer: z.string().trim().min(1, "Issuer is required"),
    domain: z.string().trim().min(1, "Domain is required"),
    estimated_value_lakhs: z.coerce.number().min(0),
    emd_lakhs: z.coerce.number().min(0).default(0),
    deadline: z.string().trim().min(1, "Deadline is required"),
    min_turnover_lakhs: z.coerce.number().min(0).default(0),
    min_years: z.coerce.number().min(0).default(0),
    certifications: z.string().default(""),
    mandatory_docs: z.string().default(""),
    startup_exemption: z.boolean().default(false),
    summary: z.string().trim().min(1, "Summary is required"),
    nit_number: z.string().trim().default(""),
});
export const upsertOnboardingProfileSchema = z.object({
    company_name: z.string().trim().min(1, "Company name is required"),
    domain_category: z.string().trim().min(1, "Domain is required"),
    turnover_lakhs: z.coerce.number().min(0),
    years_in_business: z.coerce.number().int().min(0),
    certifications: z.array(z.string()).default([]),
});
export const updateMsmeProfileSchema = upsertOnboardingProfileSchema.extend({
    gst_number: z.string().trim().optional().default(""),
    pan_number: z.string().trim().optional().default(""),
    udyam_number: z.string().trim().optional().default(""),
    phone: z.string().trim().optional().default(""),
    state: z.string().trim().optional().default(""),
    city: z.string().trim().optional().default(""),
    pincode: z.string().trim().optional().default(""),
    employee_count: z.coerce.number().int().min(0).nullable().optional(),
});
export const pastProjectSchema = z.object({
    name: z.string().default(""),
    client: z.string().default(""),
    value: z.string().default(""),
    completionYear: z.string().default(""),
    certRef: z.string().default(""),
});
export const saveBidProfileSchema = z.object({
    authorizedName: z.string().default(""),
    authorizedDesignation: z.string().default(""),
    bankName: z.string().default(""),
    bankBranch: z.string().default(""),
    ddNumber: z.string().default(""),
    pastProjects: z.array(pastProjectSchema).default([]),
});
export const bookmarkToggleSchema = z.object({
    tenderId: z.string().uuid("Invalid tenderId"),
});
export const paginationQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    domain: z.string().trim().optional(),
    search: z.string().trim().optional(),
});
export const ttsQuerySchema = z.object({
    text: z.string().trim().min(1, "text query parameter is required").max(1000),
    lang: z.string().trim().min(2).max(10).default("kn"),
});
//# sourceMappingURL=index.js.map