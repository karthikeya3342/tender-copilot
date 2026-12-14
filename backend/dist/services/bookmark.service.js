import { BookmarkRepository } from "../repositories/bookmark.repository.js";
export class BookmarkService {
    repo;
    constructor(repo = new BookmarkRepository()) {
        this.repo = repo;
    }
    async listBookmarkIds(supabase, userId) {
        return this.repo.listBookmarkIdsByUser(supabase, userId);
    }
    async addBookmark(supabase, userId, tenderId) {
        await this.repo.addBookmark(supabase, userId, tenderId);
    }
    async removeBookmark(supabase, userId, tenderId) {
        await this.repo.removeBookmark(supabase, userId, tenderId);
    }
}
//# sourceMappingURL=bookmark.service.js.map