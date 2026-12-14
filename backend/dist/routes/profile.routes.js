import { Router } from "express";
import { saveBidProfileSchema, updateMsmeProfileSchema, upsertOnboardingProfileSchema, } from "@tender-copilot/shared";
import { ProfileController } from "../controllers/profile.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
const router = Router();
const controller = new ProfileController();
router.get("/me", requireAuth, controller.getMe);
router.post("/onboarding", requireAuth, validateBody(upsertOnboardingProfileSchema), controller.completeOnboarding);
router.put("/msme", requireAuth, validateBody(updateMsmeProfileSchema), controller.updateMsmeProfile);
router.get("/bid", requireAuth, controller.getBidProfile);
router.put("/bid", requireAuth, validateBody(saveBidProfileSchema), controller.saveBidProfile);
export default router;
//# sourceMappingURL=profile.routes.js.map