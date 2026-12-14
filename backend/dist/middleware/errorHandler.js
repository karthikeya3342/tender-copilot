import { AppError } from "../errors/AppError.js";
import { logger } from "../lib/logger.js";
export function notFoundHandler(req, res) {
    res.status(404).json({
        error: {
            code: "NOT_FOUND",
            message: `Route ${req.method} ${req.path} not found`,
            requestId: req.requestId ?? "unknown",
        },
    });
}
export function errorHandler(err, req, res, _next) {
    const requestId = req.requestId ?? "unknown";
    if (err instanceof AppError) {
        logger.warn("handled_app_error", {
            requestId,
            code: err.code,
            statusCode: err.statusCode,
            message: err.message,
        });
        res.status(err.statusCode).json({
            error: {
                code: err.code,
                message: err.message,
                requestId,
            },
        });
        return;
    }
    // Handle Express body-parser PayloadTooLargeError
    if (typeof err === "object" &&
        err !== null &&
        "type" in err &&
        err.type === "entity.too.large") {
        res.status(413).json({
            error: {
                code: "PAYLOAD_TOO_LARGE",
                message: "Request body exceeds maximum allowed size (4 MB)",
                requestId,
            },
        });
        return;
    }
    logger.error("unhandled_error", {
        requestId,
        name: err instanceof Error ? err.name : "UnknownError",
        message: err instanceof Error ? err.message : "Unexpected error",
    });
    res.status(500).json({
        error: {
            code: "INTERNAL_SERVER_ERROR",
            message: "An unexpected error occurred",
            requestId,
        },
    });
}
//# sourceMappingURL=errorHandler.js.map