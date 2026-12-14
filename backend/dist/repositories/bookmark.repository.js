import { UpstreamError } from "../errors/AppError.js";
export class BookmarkRepository {
    async listBookmarkIdsByUser(supabase, userId) {
        const { data, error } = await supabase
            .from("bookmarks")
            .select("tender_id")
            .eq("user_id", userId);
        if (error) {
            throw new UpstreamError(`Failed to fetch bookmarks: ${error.message}`);
        }
        return (data ?? []).map((b) => b.tender_id);
    }
    async addBookmark(supabase, userId, tenderId) {
        const { error } = await supabase
            .from("bookmarks")
            .upsert({ user_id: userId, tender_id: tenderId }, { onConflict: "user_id,tender_id" });
        if (error) {
            throw new UpstreamError(`Failed to add bookmark: ${error.message}`);
        }
    }
    async removeBookmark(supabase, userId, tenderId) {
        const { error } = await supabase
            .from("bookmarks")
            .delete()
            .eq("user_id", userId)
            .eq("tender_id", tenderId);
        if (error) {
            throw new UpstreamError(`Failed to remove bookmark: ${error.message}`);
        }
    }
}
//# sourceMappingURL=bookmark.repository.js.map