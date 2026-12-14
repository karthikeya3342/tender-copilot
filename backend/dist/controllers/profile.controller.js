import { UnauthorizedError } from "../errors/AppError.js";
import { ProfileService } from "../services/profile.service.js";
export class ProfileController {
    service;
    constructor(service = new ProfileService()) {
        this.service = service;
    }
    getMe = async (req, res, next) => {
        try {
            if (!req.supabase || !req.user)
                throw new UnauthorizedError();
            const msmeProfile = await this.service.getMsmeProfile(req.supabase, req.user.id);
            res.status(200).json({
                user: {
                    id: req.user.id,
                    email: req.user.email ?? "",
                    role: req.userRole ?? "explorer",
                    user_metadata: req.user.user_metadata ?? {},
                },
                msmeProfile,
            });
        }
        catch (err) {
            next(err);
        }
    };
    completeOnboarding = async (req, res, next) => {
        try {
            if (!req.supabase || !req.user)
                throw new UnauthorizedError();
            const profile = await this.service.completeOnboarding(req.supabase, req.user.id, req.body);
            res.status(200).json({ profile });
        }
        catch (err) {
            next(err);
        }
    };
    updateMsmeProfile = async (req, res, next) => {
        try {
            if (!req.supabase || !req.user)
                throw new UnauthorizedError();
            const profile = await this.service.updateMsmeProfile(req.supabase, req.user.id, req.body);
            res.status(200).json({ profile });
        }
        catch (err) {
            next(err);
        }
    };
    getBidProfile = async (req, res, next) => {
        try {
            if (!req.supabase || !req.user)
                throw new UnauthorizedError();
            const bidProfile = await this.service.getBidProfile(req.supabase, req.user.id);
            res.status(200).json({ bidProfile });
        }
        catch (err) {
            next(err);
        }
    };
    saveBidProfile = async (req, res, next) => {
        try {
            if (!req.supabase || !req.user)
                throw new UnauthorizedError();
            await this.service.saveBidProfile(req.supabase, req.user.id, req.body);
            res.status(200).json({ success: true });
        }
        catch (err) {
            next(err);
        }
    };
}
//# sourceMappingURL=profile.controller.js.map