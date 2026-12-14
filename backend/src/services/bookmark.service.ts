import type { AppSupabaseClient } from "../lib/supabase.js";
import { BookmarkRepository } from "../repositories/bookmark.repository.js";

export class BookmarkService {
  constructor(private readonly repo = new BookmarkRepository()) {}

  async listBookmarkIds(supabase: AppSupabaseClient, userId: string): Promise<string[]> {
    return this.repo.listBookmarkIdsByUser(supabase, userId);
  }

  async addBookmark(supabase: AppSupabaseClient, userId: string, tenderId: string): Promise<void> {
    await this.repo.addBookmark(supabase, userId, tenderId);
  }

  async removeBookmark(
    supabase: AppSupabaseClient,
    userId: string,
    tenderId: string
  ): Promise<void> {
    await this.repo.removeBookmark(supabase, userId, tenderId);
  }
}
