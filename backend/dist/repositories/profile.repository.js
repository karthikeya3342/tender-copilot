import { UpstreamError } from "../errors/AppError.js";
export class ProfileRepository {
    async getMsmeProfileByUserId(supabase, userId) {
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
    async upsertMsmeOnboarding(supabase, userId, payload) {
        const { data, error } = await supabase
            .from("msme_profiles")
            .upsert({
            user_id: userId,
            ...payload,
        }, { onConflict: "user_id" })
            .select("*")
            .single();
        if (error || !data) {
            throw new UpstreamError(`Failed to save MSME profile: ${error?.message ?? "unknown"}`);
        }
        return data;
    }
    async updateMsmeProfile(supabase, userId, payload) {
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
    async updateUserRole(supabase, userId, role) {
        const { error } = await supabase.from("profiles").update({ role }).eq("id", userId);
        if (error) {
            throw new UpstreamError(`Failed to update user role: ${error.message}`);
        }
    }
    async getBidProfile(supabase, userId) {
        const { data, error } = await supabase
            .from("msme_profiles")
            .select("authorized_name, authorized_designation, bank_name, bank_branch, past_projects")
            .eq("user_id", userId)
            .maybeSingle();
        if (error) {
            throw new UpstreamError(`Failed to load bid profile: ${error.message}`);
        }
        if (!data)
            return null;
        return {
            authorizedName: data.authorized_name ?? "",
            authorizedDesignation: data.authorized_designation ?? "",
            bankName: data.bank_name ?? "",
            bankBranch: data.bank_branch ?? "",
            ddNumber: "",
            pastProjects: data.past_projects ?? [],
        };
    }
    async saveBidProfile(supabase, userId, data) {
        const { error } = await supabase
            .from("msme_profiles")
            .update({
            authorized_name: data.authorizedName || null,
            authorized_designation: data.authorizedDesignation || null,
            bank_name: data.bankName || null,
            bank_branch: data.bankBranch || null,
            past_projects: data.pastProjects,
        })
            .eq("user_id", userId);
        if (error) {
            throw new UpstreamError(`Failed to save bid profile: ${error.message}`);
        }
    }
}
//# sourceMappingURL=profile.repository.js.map