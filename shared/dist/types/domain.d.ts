import type { RequirementsJson, Role } from "./database.js";
export type AppRole = Role;
export type Lang = "en" | "kn";
export type Tender = {
    id: string;
    title: string;
    domain: string;
    estimated_value_lakhs: number;
    startup_exemption: boolean;
    deadline: string;
    issuer: string;
    summary: string;
    nit_number?: string | null;
    requirements_json: RequirementsJson;
};
export type MsmeProfile = {
    id?: string;
    user_id?: string;
    company_name: string;
    domain_category: string;
    turnover_lakhs: number;
    years_in_business: number;
    certifications: string[];
    gst_number?: string | null;
    pan_number?: string | null;
    udyam_number?: string | null;
    phone?: string | null;
    state?: string | null;
    city?: string | null;
    pincode?: string | null;
    employee_count?: number | null;
    authorized_name?: string | null;
    authorized_designation?: string | null;
    bank_name?: string | null;
    bank_branch?: string | null;
    past_projects?: PastProject[];
};
export type PastProject = {
    name: string;
    client: string;
    value: string;
    completionYear: string;
    certRef: string;
};
export type BidProfileData = {
    authorizedName: string;
    authorizedDesignation: string;
    bankName: string;
    bankBranch: string;
    ddNumber: string;
    pastProjects: PastProject[];
};
export type TenderAnalysis = {
    overview: string;
    scope: string;
    financials: string;
    eligibility_assessment: string;
    tips: string;
};
export type ComplianceResult = {
    pass: boolean;
    found: string[];
    missing: string[];
};
export type ChatMessage = {
    role: "user" | "model";
    text: string;
};
export type AdminStats = {
    activeTenders: number;
    msmesRegistered: number;
    apiCallsToday: number;
};
export type PaginatedResponse<T> = {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
};
export type ApiErrorResponse = {
    error: {
        code: string;
        message: string;
        requestId: string;
    };
};
//# sourceMappingURL=domain.d.ts.map