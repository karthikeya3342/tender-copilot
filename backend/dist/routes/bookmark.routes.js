import { Router } from "express";
import { bookmarkToggleSchema } from "@tender-copilot/shared";
import { BookmarkController } from "../controllers/bookmark.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
const router = Router();
const controller = new BookmarkController();
router.get("/", requireAuth, controller.list);
router.post("/", requireAuth, validateBody(bookmarkToggleSchema), controller.add);
router.delete("/:tenderId", requireAuth, controller.remove);
export default router;
//# sourceMappingURL=bookmark.routes.js.map