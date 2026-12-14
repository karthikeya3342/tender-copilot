import { UpstreamError } from "../errors/AppError.js";
import type { AppSupabaseClient } from "../lib/supabase.js";

export class BookmarkRepository {
  async listBookmarkIdsByUser(supabase: AppSupabaseClient, userId: string): Promise<string[]> {
    const { data, error } = await supabase
      .from("bookmarks")
      .select("tender_id")
      .eq("user_id", userId);

    if (error) {
      throw new UpstreamError(`Failed to fetch bookmarks: ${error.message}`);
    }
    return (data ?? []).map((b) => b.tender_id);
  }

  async addBookmark(supabase: AppSupabaseClient, userId: string, tenderId: string): Promise<void> {
    const { error } = await supabase
      .from("bookmarks")
      .upsert({ user_id: userId, tender_id: tenderId }, { onConflict: "user_id,tender_id" });

    if (error) {
      throw new UpstreamError(`Failed to add bookmark: ${error.message}`);
    }
  }

  async removeBookmark(
    supabase: AppSupabaseClient,
    userId: string,
    tenderId: string
  ): Promise<void> {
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
