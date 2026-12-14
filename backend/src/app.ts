import express from "express";
import { HealthController } from "./controllers/health.controller.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { createRateLimiter } from "./middleware/rateLimit.js";
import { requestIdMiddleware } from "./middleware/requestId.js";
import { corsMiddleware, securityHeadersMiddleware } from "./middleware/security.js";
import v1Routes from "./routes/index.js";

const app = express();
const healthController = new HealthController();

app.set("trust proxy", 1);
app.use(requestIdMiddleware);
app.use(securityHeadersMiddleware);
app.use(corsMiddleware);
app.use(express.json({ limit: "4mb" }));
app.use(createRateLimiter({ maxRequests: 120, windowSeconds: 60, prefix: "global" }));

app.get("/health", healthController.getHealth);
app.use("/api/v1", v1Routes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
