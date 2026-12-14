import { env } from "../config/env.js";
import { RateLimitError } from "../errors/AppError.js";
import { logger } from "../lib/logger.js";
const localBuckets = new Map();
async function checkUpstashRateLimit(key, maxRequests, windowSeconds) {
    if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) {
        return true;
    }
    const res = await fetch(`${env.UPSTASH_REDIS_REST_URL}/pipeline`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify([
            ["INCR", key],
            ["EXPIRE", key, windowSeconds, "NX"],
        ]),
        signal: AbortSignal.timeout(2000),
    });
    if (!res.ok)
        return true;
    const data = (await res.json());
    const count = data?.[0]?.result ?? 0;
    return count <= maxRequests;
}
function checkLocalRateLimit(key, maxRequests, windowMs) {
    const now = Date.now();
    const entry = localBuckets.get(key);
    if (!entry || entry.resetAt <= now) {
        localBuckets.set(key, { count: 1, resetAt: now + windowMs });
        return true;
    }
    entry.count += 1;
    return entry.count <= maxRequests;
}
export function createRateLimiter(options = {}) {
    const maxRequests = options.maxRequests ?? 60;
    const windowSeconds = options.windowSeconds ?? 60;
    const prefix = options.prefix ?? "rl";
    return async (req, _res, next) => {
        const clientIp = req.header("x-forwarded-for")?.split(",")[0]?.trim() ||
            req.ip ||
            "unknown";
        const key = `${prefix}:${clientIp}`;
        try {
            if (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN) {
                const allowed = await checkUpstashRateLimit(key, maxRequests, windowSeconds);
                if (!allowed) {
                    next(new RateLimitError());
                    return;
                }
                next();
                return;
            }
        }
        catch (err) {
            logger.warn("Upstash rate limit check failed, falling back to local bucket", {
                requestId: req.requestId,
                reason: err instanceof Error ? err.message : "unknown",
            });
        }
        const allowed = checkLocalRateLimit(key, maxRequests, windowSeconds * 1000);
        if (!allowed) {
            next(new RateLimitError());
            return;
        }
        next();
    };
}
//# sourceMappingURL=rateLimit.js.map