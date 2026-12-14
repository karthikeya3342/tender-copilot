import type { AdminStats, PaginatedResponse, RequirementsJson, Tender } from "@tender-copilot/shared";
import { createAdminClient, type AppSupabaseClient } from "../lib/supabase.js";
import { TenderRepository, type ListTendersParams } from "../repositories/tender.repository.js";

export class TenderService {
  constructor(private readonly repo = new TenderRepository()) {}

  async listActiveTenders(
    supabase: AppSupabaseClient,
    params: ListTendersParams
  ): Promise<PaginatedResponse<Tender>> {
    const { rows, total } = await this.repo.listActiveTenders(supabase, params);
    return {
      data: rows,
      pagination: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / params.limit)),
      },
    };
  }

  async publishTender(input: {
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
  }) {
    const adminSupabase = createAdminClient();
    const requirements_json: RequirementsJson = {
      mandatory_docs: input.mandatory_docs
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean),
      min_turnover_lakhs: input.min_turnover_lakhs,
      min_years: input.min_years,
      certifications: input.certifications
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      emd_lakhs: input.emd_lakhs,
    };

    return this.repo.createTender(adminSupabase, {
      title: input.title,
      domain: input.domain,
      estimated_value_lakhs: input.estimated_value_lakhs,
      startup_exemption: input.startup_exemption,
      deadline: input.deadline,
      issuer: input.issuer,
      summary: input.summary,
      nit_number: input.nit_number || null,
      requirements_json,
    });
  }

  async getAdminDashboardData(): Promise<{
    stats: AdminStats;
    recentTenders: Awaited<ReturnType<TenderRepository["listRecentTendersAdmin"]>>;
  }> {
    const adminSupabase = createAdminClient();
    const [counts, recentTenders] = await Promise.all([
      this.repo.getAdminCounts(adminSupabase),
      this.repo.listRecentTendersAdmin(adminSupabase, 10),
    ]);

    return {
      stats: {
        activeTenders: counts.activeTenders,
        msmesRegistered: counts.msmesRegistered,
        apiCallsToday: 328,
      },
      recentTenders,
    };
  }
}
