import { Router } from "express";
import { publishTenderRequestSchema } from "@tender-copilot/shared";
import { AdminController } from "../controllers/admin.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
const router = Router();
const controller = new AdminController();
router.get("/dashboard", requireAuth, requireRole("admin"), controller.getDashboard);
router.post("/tenders", requireAuth, requireRole("admin"), validateBody(publishTenderRequestSchema), controller.publishTender);
export default router;
//# sourceMappingURL=admin.routes.js.map