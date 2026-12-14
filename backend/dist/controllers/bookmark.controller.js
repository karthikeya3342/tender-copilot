import { UnauthorizedError } from "../errors/AppError.js";
import { BookmarkService } from "../services/bookmark.service.js";
export class BookmarkController {
    service;
    constructor(service = new BookmarkService()) {
        this.service = service;
    }
    list = async (req, res, next) => {
        try {
            if (!req.supabase || !req.user)
                throw new UnauthorizedError();
            const tenderIds = await this.service.listBookmarkIds(req.supabase, req.user.id);
            res.status(200).json({ tenderIds });
        }
        catch (err) {
            next(err);
        }
    };
    add = async (req, res, next) => {
        try {
            if (!req.supabase || !req.user)
                throw new UnauthorizedError();
            await this.service.addBookmark(req.supabase, req.user.id, req.body.tenderId);
            res.status(201).json({ success: true });
        }
        catch (err) {
            next(err);
        }
    };
    remove = async (req, res, next) => {
        try {
            if (!req.supabase || !req.user)
                throw new UnauthorizedError();
            const tenderId = String(req.params.tenderId || "");
            await this.service.removeBookmark(req.supabase, req.user.id, tenderId);
            res.status(200).json({ success: true });
        }
        catch (err) {
            next(err);
        }
    };
}
//# sourceMappingURL=bookmark.controller.js.map