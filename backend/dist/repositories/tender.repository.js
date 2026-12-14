import { UpstreamError } from "../errors/AppError.js";
export class TenderRepository {
    async listActiveTenders(supabase, params) {
        const from = (params.page - 1) * params.limit;
        const to = from + params.limit - 1;
        let query = supabase
            .from("tenders")
            .select("*", { count: "exact" })
            .eq("status", "active")
            .order("created_at", { ascending: false })
            .range(from, to);
        if (params.domain && params.domain !== "All") {
            query = query.eq("domain", params.domain);
        }
        if (params.search) {
            const term = params.search.replace(/[%_]/g, "");
            if (term) {
                query = query.or(`title.ilike.%${term}%,issuer.ilike.%${term}%,summary.ilike.%${term}%`);
            }
        }
        const { data, count, error } = await query;
        if (error) {
            throw new UpstreamError(`Failed to fetch tenders: ${error.message}`);
        }
        return {
            rows: (data ?? []),
            total: count ?? 0,
        };
    }
    async createTender(supabase, input) {
        const { data, error } = await supabase
            .from("tenders")
            .insert({
            ...input,
            status: "active",
        })
            .select("*")
            .single();
        if (error || !data) {
            throw new UpstreamError(`Failed to publish tender: ${error?.message ?? "unknown error"}`);
        }
        return data;
    }
    async getAdminCounts(adminSupabase) {
        const [{ count: tenderCount, error: tErr }, { count: msmeCount, error: mErr }] = await Promise.all([
            adminSupabase
                .from("tenders")
                .select("*", { count: "exact", head: true })
                .eq("status", "active"),
            adminSupabase.from("msme_profiles").select("*", { count: "exact", head: true }),
        ]);
        if (tErr || mErr) {
            throw new UpstreamError(tErr?.message ?? mErr?.message ?? "Failed to fetch admin counts");
        }
        return {
            activeTenders: tenderCount ?? 0,
            msmesRegistered: msmeCount ?? 0,
        };
    }
    async listRecentTendersAdmin(adminSupabase, limit = 10) {
        const { data, error } = await adminSupabase
            .from("tenders")
            .select("id, title, domain, estimated_value_lakhs, deadline, startup_exemption, status, nit_number, issuer")
            .order("created_at", { ascending: false })
            .limit(limit);
        if (error) {
            throw new UpstreamError(`Failed to fetch recent tenders: ${error.message}`);
        }
        return data ?? [];
    }
}
//# sourceMappingURL=tender.repository.js.map