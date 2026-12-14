import crypto from "crypto";
import { logger } from "../lib/logger.js";
export function requestIdMiddleware(req, res, next) {
    const incoming = req.header("x-request-id");
    const requestId = incoming && incoming.length <= 128 ? incoming : crypto.randomUUID();
    req.requestId = requestId;
    res.setHeader("x-request-id", requestId);
    const startedAt = Date.now();
    res.on("finish", () => {
        logger.info("http_request", {
            requestId,
            method: req.method,
            path: req.originalUrl,
            status: res.statusCode,
            durationMs: Date.now() - startedAt,
        });
    });
    next();
}
//# sourceMappingURL=requestId.js.map