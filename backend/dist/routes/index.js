import { Router } from "express";
import { HealthController } from "../controllers/health.controller.js";
import adminRoutes from "./admin.routes.js";
import aiRoutes from "./ai.routes.js";
import bookmarkRoutes from "./bookmark.routes.js";
import profileRoutes from "./profile.routes.js";
import tenderRoutes from "./tender.routes.js";
import ttsRoutes from "./tts.routes.js";
const router = Router();
const healthController = new HealthController();
router.get("/health", healthController.getHealth);
router.use("/tenders", tenderRoutes);
router.use("/profile", profileRoutes);
router.use("/bookmarks", bookmarkRoutes);
router.use("/admin", adminRoutes);
router.use("/ai", aiRoutes);
router.use("/tts", ttsRoutes);
export default router;
//# sourceMappingURL=index.js.map