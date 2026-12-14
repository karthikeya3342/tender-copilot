const SENSITIVE_KEYS = new Set([
    "authorization",
    "cookie",
    "password",
    "token",
    "apikey",
    "api_key",
    "secret",
    "service_role",
    "filebase64",
]);
function sanitize(value) {
    if (value === null || value === undefined)
        return value;
    if (Array.isArray(value))
        return value.map(sanitize);
    if (typeof value === "object") {
        const out = {};
        for (const [k, v] of Object.entries(value)) {
            if (SENSITIVE_KEYS.has(k.toLowerCase())) {
                out[k] = "[REDACTED]";
            }
            else {
                out[k] = sanitize(v);
            }
        }
        return out;
    }
    return value;
}
function writeLog(level, message, meta) {
    const entry = {
        ts: new Date().toISOString(),
        level,
        message,
        ...(meta ? sanitize(meta) : {}),
    };
    const line = JSON.stringify(entry);
    if (level === "error") {
        console.error(line);
    }
    else if (level === "warn") {
        console.warn(line);
    }
    else {
        console.log(line);
    }
}
export const logger = {
    info: (message, meta) => writeLog("info", message, meta),
    warn: (message, meta) => writeLog("warn", message, meta),
    error: (message, meta) => writeLog("error", message, meta),
};
//# sourceMappingURL=logger.js.map