import type { BidProfileData } from "@tender-copilot/shared";
import type { AppSupabaseClient } from "../lib/supabase.js";
import { ProfileRepository } from "../repositories/profile.repository.js";

export class ProfileService {
  constructor(private readonly repo = new ProfileRepository()) {}

  async getMsmeProfile(supabase: AppSupabaseClient, userId: string) {
    return this.repo.getMsmeProfileByUserId(supabase, userId);
  }

  async completeOnboarding(
    supabase: AppSupabaseClient,
    userId: string,
    payload: {
      company_name: string;
      domain_category: string;
      turnover_lakhs: number;
      years_in_business: number;
      certifications: string[];
    }
  ) {
    const profile = await this.repo.upsertMsmeOnboarding(supabase, userId, payload);
    await this.repo.updateUserRole(supabase, userId, "msme");
    return profile;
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
      gst_number?: string;
      pan_number?: string;
      udyam_number?: string;
      phone?: string;
      state?: string;
      city?: string;
      pincode?: string;
      employee_count?: number | null;
    }
  ) {
    return this.repo.updateMsmeProfile(supabase, userId, {
      company_name: payload.company_name,
      domain_category: payload.domain_category,
      turnover_lakhs: payload.turnover_lakhs,
      years_in_business: payload.years_in_business,
      certifications: payload.certifications,
      gst_number: payload.gst_number || null,
      pan_number: payload.pan_number || null,
      udyam_number: payload.udyam_number || null,
      phone: payload.phone || null,
      state: payload.state || null,
      city: payload.city || null,
      pincode: payload.pincode || null,
      employee_count: payload.employee_count ?? null,
    });
  }

  async getBidProfile(supabase: AppSupabaseClient, userId: string): Promise<BidProfileData | null> {
    return this.repo.getBidProfile(supabase, userId);
  }

  async saveBidProfile(
    supabase: AppSupabaseClient,
    userId: string,
    data: BidProfileData
  ): Promise<void> {
    await this.repo.saveBidProfile(supabase, userId, data);
  }
}
