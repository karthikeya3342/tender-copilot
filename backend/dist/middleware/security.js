import cors from "cors";
import helmet from "helmet";
import { corsAllowlist } from "../config/env.js";
import { ForbiddenError } from "../errors/AppError.js";
export const securityHeadersMiddleware = helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "same-site" },
});
export const corsMiddleware = cors({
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
//# sourceMappingURL=security.js.map