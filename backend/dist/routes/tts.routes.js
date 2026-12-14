import { Router } from "express";
import { ttsQuerySchema } from "@tender-copilot/shared";
import { TtsController } from "../controllers/tts.controller.js";
import { createRateLimiter } from "../middleware/rateLimit.js";
import { validateQuery } from "../middleware/validate.js";
const router = Router();
const controller = new TtsController();
const ttsLimiter = createRateLimiter({ maxRequests: 40, windowSeconds: 60, prefix: "tts" });
router.get("/", ttsLimiter, validateQuery(ttsQuerySchema), controller.synthesize);
export default router;
//# sourceMappingURL=tts.routes.js.map