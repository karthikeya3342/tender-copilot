import { Router } from "express";
import { paginationQuerySchema } from "@tender-copilot/shared";
import { TenderController } from "../controllers/tender.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validateQuery } from "../middleware/validate.js";
const router = Router();
const controller = new TenderController();
router.get("/", requireAuth, validateQuery(paginationQuerySchema), controller.list);
export default router;
//# sourceMappingURL=tender.routes.js.map