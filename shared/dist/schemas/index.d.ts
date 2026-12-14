import { z } from "zod";
export declare const langSchema: z.ZodDefault<z.ZodEnum<["en", "kn"]>>;
export declare const requirementsJsonSchema: z.ZodObject<{
    mandatory_docs: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    min_turnover_lakhs: z.ZodDefault<z.ZodNumber>;
    min_years: z.ZodDefault<z.ZodNumber>;
    certifications: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    emd_lakhs: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    mandatory_docs: string[];
    min_turnover_lakhs: number;
    min_years: number;
    certifications: string[];
    emd_lakhs: number;
}, {
    mandatory_docs?: string[] | undefined;
    min_turnover_lakhs?: number | undefined;
    min_years?: number | undefined;
    certifications?: string[] | undefined;
    emd_lakhs?: number | undefined;
}>;
export declare const tenderDtoSchema: z.ZodObject<{
    id: z.ZodString;
    title: z.ZodString;
    domain: z.ZodString;
    estimated_value_lakhs: z.ZodNumber;
    startup_exemption: z.ZodBoolean;
    deadline: z.ZodString;
    issuer: z.ZodString;
    summary: z.ZodString;
    nit_number: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    requirements_json: z.ZodObject<{
        mandatory_docs: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        min_turnover_lakhs: z.ZodDefault<z.ZodNumber>;
        min_years: z.ZodDefault<z.ZodNumber>;
        certifications: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        emd_lakhs: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        mandatory_docs: string[];
        min_turnover_lakhs: number;
        min_years: number;
        certifications: string[];
        emd_lakhs: number;
    }, {
        mandatory_docs?: string[] | undefined;
        min_turnover_lakhs?: number | undefined;
        min_years?: number | undefined;
        certifications?: string[] | undefined;
        emd_lakhs?: number | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    id: string;
    title: string;
    domain: string;
    estimated_value_lakhs: number;
    startup_exemption: boolean;
    deadline: string;
    issuer: string;
    summary: string;
    requirements_json: {
        mandatory_docs: string[];
        min_turnover_lakhs: number;
        min_years: number;
        certifications: string[];
        emd_lakhs: number;
    };
    nit_number?: string | null | undefined;
}, {
    id: string;
    title: string;
    domain: string;
    estimated_value_lakhs: number;
    startup_exemption: boolean;
    deadline: string;
    issuer: string;
    summary: string;
    requirements_json: {
        mandatory_docs?: string[] | undefined;
        min_turnover_lakhs?: number | undefined;
        min_years?: number | undefined;
        certifications?: string[] | undefined;
        emd_lakhs?: number | undefined;
    };
    nit_number?: string | null | undefined;
}>;
export declare const msmeProfileDtoSchema: z.ZodObject<{
    company_name: z.ZodString;
    domain_category: z.ZodString;
    turnover_lakhs: z.ZodNumber;
    years_in_business: z.ZodNumber;
    certifications: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    certifications: string[];
    company_name: string;
    domain_category: string;
    turnover_lakhs: number;
    years_in_business: number;
}, {
    company_name: string;
    domain_category: string;
    turnover_lakhs: number;
    years_in_business: number;
    certifications?: string[] | undefined;
}>;
export declare const analyzePdfRequestSchema: z.ZodObject<{
    fileBase64: z.ZodString;
    mimeType: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    fileBase64: string;
    mimeType: string;
}, {
    fileBase64: string;
    mimeType?: string | undefined;
}>;
export declare const complianceRequestSchema: z.ZodObject<{
    fileBase64: z.ZodString;
    mimeType: z.ZodDefault<z.ZodString>;
    mandatoryDocs: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    fileBase64: string;
    mimeType: string;
    mandatoryDocs: string[];
}, {
    fileBase64: string;
    mimeType?: string | undefined;
    mandatoryDocs?: string[] | undefined;
}>;
export declare const detailedSummaryRequestSchema: z.ZodObject<{
    tender: z.ZodObject<{
        id: z.ZodString;
        title: z.ZodString;
        domain: z.ZodString;
        estimated_value_lakhs: z.ZodNumber;
        startup_exemption: z.ZodBoolean;
        deadline: z.ZodString;
        issuer: z.ZodString;
        summary: z.ZodString;
        nit_number: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        requirements_json: z.ZodObject<{
            mandatory_docs: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            min_turnover_lakhs: z.ZodDefault<z.ZodNumber>;
            min_years: z.ZodDefault<z.ZodNumber>;
            certifications: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            emd_lakhs: z.ZodDefault<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            mandatory_docs: string[];
            min_turnover_lakhs: number;
            min_years: number;
            certifications: string[];
            emd_lakhs: number;
        }, {
            mandatory_docs?: string[] | undefined;
            min_turnover_lakhs?: number | undefined;
            min_years?: number | undefined;
            certifications?: string[] | undefined;
            emd_lakhs?: number | undefined;
        }>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        title: string;
        domain: string;
        estimated_value_lakhs: number;
        startup_exemption: boolean;
        deadline: string;
        issuer: string;
        summary: string;
        requirements_json: {
            mandatory_docs: string[];
            min_turnover_lakhs: number;
            min_years: number;
            certifications: string[];
            emd_lakhs: number;
        };
        nit_number?: string | null | undefined;
    }, {
        id: string;
        title: string;
        domain: string;
        estimated_value_lakhs: number;
        startup_exemption: boolean;
        deadline: string;
        issuer: string;
        summary: string;
        requirements_json: {
            mandatory_docs?: string[] | undefined;
            min_turnover_lakhs?: number | undefined;
            min_years?: number | undefined;
            certifications?: string[] | undefined;
            emd_lakhs?: number | undefined;
        };
        nit_number?: string | null | undefined;
    }>;
    msme: z.ZodObject<{
        company_name: z.ZodString;
        domain_category: z.ZodString;
        turnover_lakhs: z.ZodNumber;
        years_in_business: z.ZodNumber;
        certifications: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        certifications: string[];
        company_name: string;
        domain_category: string;
        turnover_lakhs: number;
        years_in_business: number;
    }, {
        company_name: string;
        domain_category: string;
        turnover_lakhs: number;
        years_in_business: number;
        certifications?: string[] | undefined;
    }>;
    lang: z.ZodDefault<z.ZodEnum<["en", "kn"]>>;
}, "strip", z.ZodTypeAny, {
    msme: {
        certifications: string[];
        company_name: string;
        domain_category: string;
        turnover_lakhs: number;
        years_in_business: number;
    };
    tender: {
        id: string;
        title: string;
        domain: string;
        estimated_value_lakhs: number;
        startup_exemption: boolean;
        deadline: string;
        issuer: string;
        summary: string;
        requirements_json: {
            mandatory_docs: string[];
            min_turnover_lakhs: number;
            min_years: number;
            certifications: string[];
            emd_lakhs: number;
        };
        nit_number?: string | null | undefined;
    };
    lang: "en" | "kn";
}, {
    msme: {
        company_name: string;
        domain_category: string;
        turnover_lakhs: number;
        years_in_business: number;
        certifications?: string[] | undefined;
    };
    tender: {
        id: string;
        title: string;
        domain: string;
        estimated_value_lakhs: number;
        startup_exemption: boolean;
        deadline: string;
        issuer: string;
        summary: string;
        requirements_json: {
            mandatory_docs?: string[] | undefined;
            min_turnover_lakhs?: number | undefined;
            min_years?: number | undefined;
            certifications?: string[] | undefined;
            emd_lakhs?: number | undefined;
        };
        nit_number?: string | null | undefined;
    };
    lang?: "en" | "kn" | undefined;
}>;
export declare const tenderChatRequestSchema: z.ZodObject<{
    messages: z.ZodArray<z.ZodObject<{
        role: z.ZodEnum<["user", "model"]>;
        text: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        role: "user" | "model";
        text: string;
    }, {
        role: "user" | "model";
        text: string;
    }>, "many">;
    tender: z.ZodObject<{
        id: z.ZodString;
        title: z.ZodString;
        domain: z.ZodString;
        estimated_value_lakhs: z.ZodNumber;
        startup_exemption: z.ZodBoolean;
        deadline: z.ZodString;
        issuer: z.ZodString;
        summary: z.ZodString;
        nit_number: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        requirements_json: z.ZodObject<{
            mandatory_docs: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            min_turnover_lakhs: z.ZodDefault<z.ZodNumber>;
            min_years: z.ZodDefault<z.ZodNumber>;
            certifications: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            emd_lakhs: z.ZodDefault<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            mandatory_docs: string[];
            min_turnover_lakhs: number;
            min_years: number;
            certifications: string[];
            emd_lakhs: number;
        }, {
            mandatory_docs?: string[] | undefined;
            min_turnover_lakhs?: number | undefined;
            min_years?: number | undefined;
            certifications?: string[] | undefined;
            emd_lakhs?: number | undefined;
        }>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        title: string;
        domain: string;
        estimated_value_lakhs: number;
        startup_exemption: boolean;
        deadline: string;
        issuer: string;
        summary: string;
        requirements_json: {
            mandatory_docs: string[];
            min_turnover_lakhs: number;
            min_years: number;
            certifications: string[];
            emd_lakhs: number;
        };
        nit_number?: string | null | undefined;
    }, {
        id: string;
        title: string;
        domain: string;
        estimated_value_lakhs: number;
        startup_exemption: boolean;
        deadline: string;
        issuer: string;
        summary: string;
        requirements_json: {
            mandatory_docs?: string[] | undefined;
            min_turnover_lakhs?: number | undefined;
            min_years?: number | undefined;
            certifications?: string[] | undefined;
            emd_lakhs?: number | undefined;
        };
        nit_number?: string | null | undefined;
    }>;
    msme: z.ZodObject<{
        company_name: z.ZodString;
        domain_category: z.ZodString;
        turnover_lakhs: z.ZodNumber;
        years_in_business: z.ZodNumber;
        certifications: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        certifications: string[];
        company_name: string;
        domain_category: string;
        turnover_lakhs: number;
        years_in_business: number;
    }, {
        company_name: string;
        domain_category: string;
        turnover_lakhs: number;
        years_in_business: number;
        certifications?: string[] | undefined;
    }>;
    lang: z.ZodDefault<z.ZodEnum<["en", "kn"]>>;
}, "strip", z.ZodTypeAny, {
    msme: {
        certifications: string[];
        company_name: string;
        domain_category: string;
        turnover_lakhs: number;
        years_in_business: number;
    };
    tender: {
        id: string;
        title: string;
        domain: string;
        estimated_value_lakhs: number;
        startup_exemption: boolean;
        deadline: string;
        issuer: string;
        summary: string;
        requirements_json: {
            mandatory_docs: string[];
            min_turnover_lakhs: number;
            min_years: number;
            certifications: string[];
            emd_lakhs: number;
        };
        nit_number?: string | null | undefined;
    };
    lang: "en" | "kn";
    messages: {
        role: "user" | "model";
        text: string;
    }[];
}, {
    msme: {
        company_name: string;
        domain_category: string;
        turnover_lakhs: number;
        years_in_business: number;
        certifications?: string[] | undefined;
    };
    tender: {
        id: string;
        title: string;
        domain: string;
        estimated_value_lakhs: number;
        startup_exemption: boolean;
        deadline: string;
        issuer: string;
        summary: string;
        requirements_json: {
            mandatory_docs?: string[] | undefined;
            min_turnover_lakhs?: number | undefined;
            min_years?: number | undefined;
            certifications?: string[] | undefined;
            emd_lakhs?: number | undefined;
        };
        nit_number?: string | null | undefined;
    };
    messages: {
        role: "user" | "model";
        text: string;
    }[];
    lang?: "en" | "kn" | undefined;
}>;
export declare const translateRequestSchema: z.ZodObject<{
    text: z.ZodString;
}, "strip", z.ZodTypeAny, {
    text: string;
}, {
    text: string;
}>;
export declare const publishTenderRequestSchema: z.ZodObject<{
    title: z.ZodString;
    issuer: z.ZodString;
    domain: z.ZodString;
    estimated_value_lakhs: z.ZodNumber;
    emd_lakhs: z.ZodDefault<z.ZodNumber>;
    deadline: z.ZodString;
    min_turnover_lakhs: z.ZodDefault<z.ZodNumber>;
    min_years: z.ZodDefault<z.ZodNumber>;
    certifications: z.ZodDefault<z.ZodString>;
    mandatory_docs: z.ZodDefault<z.ZodString>;
    startup_exemption: z.ZodDefault<z.ZodBoolean>;
    summary: z.ZodString;
    nit_number: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    mandatory_docs: string;
    min_turnover_lakhs: number;
    min_years: number;
    certifications: string;
    emd_lakhs: number;
    title: string;
    domain: string;
    estimated_value_lakhs: number;
    startup_exemption: boolean;
    deadline: string;
    issuer: string;
    summary: string;
    nit_number: string;
}, {
    title: string;
    domain: string;
    estimated_value_lakhs: number;
    deadline: string;
    issuer: string;
    summary: string;
    mandatory_docs?: string | undefined;
    min_turnover_lakhs?: number | undefined;
    min_years?: number | undefined;
    certifications?: string | undefined;
    emd_lakhs?: number | undefined;
    startup_exemption?: boolean | undefined;
    nit_number?: string | undefined;
}>;
export declare const upsertOnboardingProfileSchema: z.ZodObject<{
    company_name: z.ZodString;
    domain_category: z.ZodString;
    turnover_lakhs: z.ZodNumber;
    years_in_business: z.ZodNumber;
    certifications: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    certifications: string[];
    company_name: string;
    domain_category: string;
    turnover_lakhs: number;
    years_in_business: number;
}, {
    company_name: string;
    domain_category: string;
    turnover_lakhs: number;
    years_in_business: number;
    certifications?: string[] | undefined;
}>;
export declare const updateMsmeProfileSchema: z.ZodObject<{
    company_name: z.ZodString;
    domain_category: z.ZodString;
    turnover_lakhs: z.ZodNumber;
    years_in_business: z.ZodNumber;
    certifications: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
} & {
    gst_number: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    pan_number: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    udyam_number: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    phone: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    state: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    city: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    pincode: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    employee_count: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    certifications: string[];
    company_name: string;
    domain_category: string;
    turnover_lakhs: number;
    years_in_business: number;
    gst_number: string;
    pan_number: string;
    udyam_number: string;
    phone: string;
    state: string;
    city: string;
    pincode: string;
    employee_count?: number | null | undefined;
}, {
    company_name: string;
    domain_category: string;
    turnover_lakhs: number;
    years_in_business: number;
    certifications?: string[] | undefined;
    gst_number?: string | undefined;
    pan_number?: string | undefined;
    udyam_number?: string | undefined;
    phone?: string | undefined;
    state?: string | undefined;
    city?: string | undefined;
    pincode?: string | undefined;
    employee_count?: number | null | undefined;
}>;
export declare const pastProjectSchema: z.ZodObject<{
    name: z.ZodDefault<z.ZodString>;
    client: z.ZodDefault<z.ZodString>;
    value: z.ZodDefault<z.ZodString>;
    completionYear: z.ZodDefault<z.ZodString>;
    certRef: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    value: string;
    name: string;
    client: string;
    completionYear: string;
    certRef: string;
}, {
    value?: string | undefined;
    name?: string | undefined;
    client?: string | undefined;
    completionYear?: string | undefined;
    certRef?: string | undefined;
}>;
export declare const saveBidProfileSchema: z.ZodObject<{
    authorizedName: z.ZodDefault<z.ZodString>;
    authorizedDesignation: z.ZodDefault<z.ZodString>;
    bankName: z.ZodDefault<z.ZodString>;
    bankBranch: z.ZodDefault<z.ZodString>;
    ddNumber: z.ZodDefault<z.ZodString>;
    pastProjects: z.ZodDefault<z.ZodArray<z.ZodObject<{
        name: z.ZodDefault<z.ZodString>;
        client: z.ZodDefault<z.ZodString>;
        value: z.ZodDefault<z.ZodString>;
        completionYear: z.ZodDefault<z.ZodString>;
        certRef: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        value: string;
        name: string;
        client: string;
        completionYear: string;
        certRef: string;
    }, {
        value?: string | undefined;
        name?: string | undefined;
        client?: string | undefined;
        completionYear?: string | undefined;
        certRef?: string | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    authorizedName: string;
    authorizedDesignation: string;
    bankName: string;
    bankBranch: string;
    ddNumber: string;
    pastProjects: {
        value: string;
        name: string;
        client: string;
        completionYear: string;
        certRef: string;
    }[];
}, {
    authorizedName?: string | undefined;
    authorizedDesignation?: string | undefined;
    bankName?: string | undefined;
    bankBranch?: string | undefined;
    ddNumber?: string | undefined;
    pastProjects?: {
        value?: string | undefined;
        name?: string | undefined;
        client?: string | undefined;
        completionYear?: string | undefined;
        certRef?: string | undefined;
    }[] | undefined;
}>;
export declare const bookmarkToggleSchema: z.ZodObject<{
    tenderId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    tenderId: string;
}, {
    tenderId: string;
}>;
export declare const paginationQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    domain: z.ZodOptional<z.ZodString>;
    search: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    domain?: string | undefined;
    search?: string | undefined;
}, {
    domain?: string | undefined;
    page?: number | undefined;
    limit?: number | undefined;
    search?: string | undefined;
}>;
export declare const ttsQuerySchema: z.ZodObject<{
    text: z.ZodString;
    lang: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    lang: string;
    text: string;
}, {
    text: string;
    lang?: string | undefined;
}>;
//# sourceMappingURL=index.d.ts.map