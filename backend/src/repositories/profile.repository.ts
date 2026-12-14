import type { BidProfileData, Database, PastProject, Role } from "@tender-copilot/shared";
import { UpstreamError } from "../errors/AppError.js";
import type { AppSupabaseClient } from "../lib/supabase.js";

type MsmeProfileRow = Database["public"]["Tables"]["msme_profiles"]["Row"];

export class ProfileRepository {
  async getMsmeProfileByUserId(
    supabase: AppSupabaseClient,
    userId: string
  ): Promise<MsmeProfileRow | null> {
    const { data, error } = await supabase
      .from("msme_profiles")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      throw new UpstreamError(`Failed to fetch MSME profile: ${error.message}`);
    }
    return data;
  }

  async upsertMsmeOnboarding(
    supabase: AppSupabaseClient,
    userId: string,
    payload: {
      company_name: string;
      domain_category: string;
      turnover_lakhs: number;
      years_in_business: number;
      certifications: string[];
    }
  ): Promise<MsmeProfileRow> {
    const { data, error } = await supabase
      .from("msme_profiles")
      .upsert(
        {
          user_id: userId,
          ...payload,
        },
        { onConflict: "user_id" }
      )
      .select("*")
      .single();

    if (error || !data) {
      throw new UpstreamError(`Failed to save MSME profile: ${error?.message ?? "unknown"}`);
    }
    return data;
  }

  async updateMsmeProfile(
    supabase: AppSupabaseClient,
    userId: string,
    payload: {
      company_name: string;
      domain_category: string;
      turnover_lakhs: number;
      years_in_business: number;
      certifications: string[];
      gst_number: string | null;
      pan_number: string | null;
      udyam_number: string | null;
      phone: string | null;
      state: string | null;
      city: string | null;
      pincode: string | null;
      employee_count: number | null;
    }
  ): Promise<MsmeProfileRow> {
    const { data, error } = await supabase
      .from("msme_profiles")
      .update(payload)
      .eq("user_id", userId)
      .select("*")
      .single();

    if (error || !data) {
      throw new UpstreamError(`Failed to update MSME profile: ${error?.message ?? "unknown"}`);
    }
    return data;
  }

  async updateUserRole(supabase: AppSupabaseClient, userId: string, role: Role): Promise<void> {
    const { error } = await supabase.from("profiles").update({ role }).eq("id", userId);
    if (error) {
      throw new UpstreamError(`Failed to update user role: ${error.message}`);
    }
  }

  async getBidProfile(
    supabase: AppSupabaseClient,
    userId: string
  ): Promise<BidProfileData | null> {
    const { data, error } = await supabase
      .from("msme_profiles")
      .select("authorized_name, authorized_designation, bank_name, bank_branch, past_projects")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      throw new UpstreamError(`Failed to load bid profile: ${error.message}`);
    }
    if (!data) return null;

    return {
      authorizedName: data.authorized_name ?? "",
      authorizedDesignation: data.authorized_designation ?? "",
      bankName: data.bank_name ?? "",
      bankBranch: data.bank_branch ?? "",
      ddNumber: "",
      pastProjects: (data.past_projects as unknown as PastProject[]) ?? [],
    };
  }

  async saveBidProfile(
    supabase: AppSupabaseClient,
    userId: string,
    data: BidProfileData
  ): Promise<void> {
    const { error } = await supabase
      .from("msme_profiles")
      .update({
        authorized_name: data.authorizedName || null,
        authorized_designation: data.authorizedDesignation || null,
        bank_name: data.bankName || null,
        bank_branch: data.bankBranch || null,
        past_projects: data.pastProjects as unknown as Database["public"]["Tables"]["msme_profiles"]["Update"]["past_projects"],
      })
      .eq("user_id", userId);

    if (error) {
      throw new UpstreamError(`Failed to save bid profile: ${error.message}`);
    }
  }
}
