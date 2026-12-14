import { ProfileRepository } from "../repositories/profile.repository.js";
export class ProfileService {
    repo;
    constructor(repo = new ProfileRepository()) {
        this.repo = repo;
    }
    async getMsmeProfile(supabase, userId) {
        return this.repo.getMsmeProfileByUserId(supabase, userId);
    }
    async completeOnboarding(supabase, userId, payload) {
        const profile = await this.repo.upsertMsmeOnboarding(supabase, userId, payload);
        await this.repo.updateUserRole(supabase, userId, "msme");
        return profile;
    }
    async updateMsmeProfile(supabase, userId, payload) {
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
    async getBidProfile(supabase, userId) {
        return this.repo.getBidProfile(supabase, userId);
    }
    async saveBidProfile(supabase, userId, data) {
        await this.repo.saveBidProfile(supabase, userId, data);
    }
}
//# sourceMappingURL=profile.service.js.map