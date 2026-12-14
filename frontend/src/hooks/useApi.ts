import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AdminStats,
  AppRole,
  BidProfileData,
  ChatMessage,
  ComplianceResult,
  Database,
  Lang,
  MsmeProfile,
  PaginatedResponse,
  Tender,
  TenderAnalysis,
} from "@tender-copilot/shared";
import { apiRequest } from "../services/apiClient";

type MsmeProfileRow = Database["public"]["Tables"]["msme_profiles"]["Row"];

export type ProfileMeResponse = {
  user: {
    id: string;
    email: string;
    role: AppRole;
    user_metadata: Record<string, unknown>;
  };
  msmeProfile: MsmeProfileRow | null;
};

export function useProfileMe(enabled = true) {
  return useQuery({
    queryKey: ["profile", "me"],
    queryFn: () => apiRequest<ProfileMeResponse>("/profile/me"),
    enabled,
  });
}

export function useTenders(params: { page?: number; limit?: number; domain?: string; search?: string } = {}) {
  const sp = new URLSearchParams();
  sp.set("page", String(params.page ?? 1));
  sp.set("limit", String(params.limit ?? 50));
  if (params.domain && params.domain !== "All") sp.set("domain", params.domain);
  if (params.search) sp.set("search", params.search);

  return useQuery({
    queryKey: ["tenders", params.page ?? 1, params.limit ?? 50, params.domain ?? "All", params.search ?? ""],
    queryFn: () => apiRequest<PaginatedResponse<Tender>>(`/tenders?${sp.toString()}`),
  });
}

export function useBookmarks(enabled = true) {
  return useQuery({
    queryKey: ["bookmarks"],
    queryFn: () => apiRequest<{ tenderIds: string[] }>("/bookmarks"),
    enabled,
  });
}

export function useToggleBookmark() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ tenderId, isBookmarked }: { tenderId: string; isBookmarked: boolean }) => {
      if (isBookmarked) {
        return apiRequest<{ success: boolean }>(`/bookmarks/${encodeURIComponent(tenderId)}`, {
          method: "DELETE",
        });
      }
      return apiRequest<{ success: boolean }>("/bookmarks", {
        method: "POST",
        body: JSON.stringify({ tenderId }),
      });
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["bookmarks"] });
    },
  });
}

export function useCompleteOnboarding() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      company_name: string;
      domain_category: string;
      turnover_lakhs: number;
      years_in_business: number;
      certifications: string[];
    }) =>
      apiRequest<{ profile: MsmeProfileRow }>("/profile/onboarding", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["profile", "me"] });
    },
  });
}

export function useUpdateMsmeProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      company_name: string;
      domain_category: string;
      turnover_lakhs: number;
      years_in_business: number;
      certifications: string[];
      gst_number?: string;
      pan_number?: string;
      udyam_number?: string;
      phone?: string;
      state?: string;
      city?: string;
      pincode?: string;
      employee_count?: number | null;
    }) =>
      apiRequest<{ profile: MsmeProfileRow }>("/profile/msme", {
        method: "PUT",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["profile", "me"] });
    },
  });
}

export function useBidProfile(enabled = true) {
  return useQuery({
    queryKey: ["profile", "bid"],
    queryFn: () => apiRequest<{ bidProfile: BidProfileData | null }>("/profile/bid"),
    enabled,
  });
}

export function useSaveBidProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: BidProfileData) =>
      apiRequest<{ success: boolean }>("/profile/bid", {
        method: "PUT",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["profile", "bid"] });
    },
  });
}

export function useAdminDashboard() {
  return useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: () =>
      apiRequest<{
        stats: AdminStats;
        recentTenders: Array<{
          id: string;
          title: string;
          domain: string;
          estimated_value_lakhs: number;
          deadline: string;
          startup_exemption: boolean;
          status: string;
          nit_number: string | null;
          issuer: string;
        }>;
      }>("/admin/dashboard"),
  });
}

export function usePublishTender() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      title: string;
      issuer: string;
      domain: string;
      estimated_value_lakhs: number;
      emd_lakhs: number;
      deadline: string;
      min_turnover_lakhs: number;
      min_years: number;
      certifications: string;
      mandatory_docs: string;
      startup_exemption: boolean;
      summary: string;
      nit_number: string;
    }) =>
      apiRequest<{ success: boolean; tender: Tender }>("/admin/tenders", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      void qc.invalidateQueries({ queryKey: ["tenders"] });
    },
  });
}

export function useAnalyzePdf() {
  return useMutation({
    mutationFn: (payload: { fileBase64: string; mimeType: string }) =>
      apiRequest<{ tender: Tender | null; error?: string }>("/ai/analyze-pdf", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
  });
}

export function useCheckCompliance() {
  return useMutation({
    mutationFn: (payload: { fileBase64: string; mimeType: string; mandatoryDocs: string[] }) =>
      apiRequest<ComplianceResult>("/ai/compliance", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
  });
}

export function useDetailedSummary() {
  return useMutation({
    mutationFn: (payload: { tender: Tender; msme: MsmeProfile; lang: Lang }) =>
      apiRequest<TenderAnalysis>("/ai/summary", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
  });
}

export function useTenderChat() {
  return useMutation({
    mutationFn: (payload: {
      messages: ChatMessage[];
      tender: Tender;
      msme: MsmeProfile;
      lang: Lang;
    }) =>
      apiRequest<{ text: string; error?: string }>("/ai/chat", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
  });
}
