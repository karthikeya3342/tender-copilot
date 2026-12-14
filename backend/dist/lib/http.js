import { UpstreamError } from "../errors/AppError.js";
export async function fetchWithTimeout(url, init = {}, timeoutMs = 15000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        return await fetch(url, {
            ...init,
            signal: controller.signal,
        });
    }
    catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
            throw new UpstreamError("Upstream request timed out", 504);
        }
        throw new UpstreamError("Upstream network request failed", 502);
    }
    finally {
        clearTimeout(timer);
    }
}
export async function fetchGetWithRetry(url, init = {}, options = {}) {
    const { timeoutMs = 10000, retries = 2 } = options;
    let lastError;
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const res = await fetchWithTimeout(url, { ...init, method: "GET" }, timeoutMs);
            if (res.status >= 500 && attempt < retries) {
                await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
                continue;
            }
            return res;
        }
        catch (err) {
            lastError = err;
            if (attempt < retries) {
                await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
            }
        }
    }
    throw lastError instanceof Error ? lastError : new UpstreamError("Upstream GET failed");
}
//# sourceMappingURL=http.js.map