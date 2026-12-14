import { Router } from "express";
import {
  analyzePdfRequestSchema,
  complianceRequestSchema,
  detailedSummaryRequestSchema,
  tenderChatRequestSchema,
  translateRequestSchema,
} from "@tender-copilot/shared";
import { AiController } from "../controllers/ai.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { createRateLimiter } from "../middleware/rateLimit.js";
import { validateBody } from "../middleware/validate.js";

const router = Router();
const controller = new AiController();
const aiLimiter = createRateLimiter({ maxRequests: 30, windowSeconds: 60, prefix: "ai" });

router.post(
  "/analyze-pdf",
  requireAuth,
  aiLimiter,
  validateBody(analyzePdfRequestSchema),
  controller.analyzePdf
);
router.post(
  "/compliance",
  requireAuth,
  aiLimiter,
  validateBody(complianceRequestSchema),
  controller.compliance
);
router.post(
  "/summary",
  requireAuth,
  aiLimiter,
  validateBody(detailedSummaryRequestSchema),
  controller.detailedSummary
);
router.post(
  "/chat",
  requireAuth,
  aiLimiter,
  validateBody(tenderChatRequestSchema),
  controller.chat
);
router.post(
  "/translate",
  requireAuth,
  aiLimiter,
  validateBody(translateRequestSchema),
  controller.translate
);

export default router;
