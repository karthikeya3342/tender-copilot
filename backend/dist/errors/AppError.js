export class AppError extends Error {
    statusCode;
    code;
    constructor(statusCode, code, message) {
        super(message);
        this.name = this.constructor.name;
        this.statusCode = statusCode;
        this.code = code;
    }
}
export class ValidationError extends AppError {
    constructor(message = "Invalid request payload") {
        super(400, "VALIDATION_ERROR", message);
    }
}
export class UnauthorizedError extends AppError {
    constructor(message = "Authentication required") {
        super(401, "UNAUTHORIZED", message);
    }
}
export class ForbiddenError extends AppError {
    constructor(message = "You do not have permission to perform this action") {
        super(403, "FORBIDDEN", message);
    }
}
export class NotFoundError extends AppError {
    constructor(message = "Resource not found") {
        super(404, "NOT_FOUND", message);
    }
}
export class PayloadTooLargeError extends AppError {
    constructor(message = "Payload exceeds maximum allowed size") {
        super(413, "PAYLOAD_TOO_LARGE", message);
    }
}
export class RateLimitError extends AppError {
    constructor(message = "Too many requests, please try again later") {
        super(429, "RATE_LIMIT_EXCEEDED", message);
    }
}
export class UpstreamError extends AppError {
    constructor(message = "Upstream service request failed", statusCode = 502) {
        super(statusCode, "UPSTREAM_ERROR", message);
    }
}
//# sourceMappingURL=AppError.js.map