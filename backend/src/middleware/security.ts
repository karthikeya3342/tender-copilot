import cors from "cors";
import helmet from "helmet";
import type { RequestHandler } from "express";
import { corsAllowlist } from "../config/env.js";
import { ForbiddenError } from "../errors/AppError.js";

export const securityHeadersMiddleware: RequestHandler = helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: "same-site" },
});

export const corsMiddleware: RequestHandler = cors({
  origin(origin, callback) {
    // Allow same-origin / server-to-server / curl without Origin header
    if (!origin) {
      callback(null, true);
      return;
    }
    if (corsAllowlist.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new ForbiddenError(`Origin ${origin} is not allowed by CORS`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
});
