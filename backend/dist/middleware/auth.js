import { env } from "../config/env.js";
import { ForbiddenError, UnauthorizedError } from "../errors/AppError.js";
import { createAnonClient, createUserClient } from "../lib/supabase.js";
function resolveRole(user, dbRole) {
    if (user.email === env.ADMIN_EMAIL || dbRole === "admin")
        return "admin";
    if (dbRole === "msme" || user.user_metadata?.role === "msme")
        return "msme";
    return "explorer";
}
function extractBearerToken(req) {
    const header = req.header("authorization");
    if (!header)
        return null;
    const [scheme, token] = header.split(" ");
    if (scheme?.toLowerCase() !== "bearer" || !token)
        return null;
    return token.trim();
}
export async function requireAuth(req, _res, next) {
    try {
        const token = extractBearerToken(req);
        if (!token) {
            next(new UnauthorizedError("Missing Bearer token"));
            return;
        }
        const anon = createAnonClient();
        const { data, error } = await anon.auth.getUser(token);
        if (error || !data.user) {
            next(new UnauthorizedError("Invalid or expired session token"));
            return;
        }
        const userClient = createUserClient(token);
        const { data: profile } = await userClient
            .from("profiles")
            .select("role")
            .eq("id", data.user.id)
            .single();
        req.user = data.user;
        req.accessToken = token;
        req.supabase = userClient;
        req.userRole = resolveRole(data.user, profile?.role);
        next();
    }
    catch (err) {
        next(err);
    }
}
export function requireRole(...allowedRoles) {
    return (req, _res, next) => {
        if (!req.user || !req.userRole) {
            next(new UnauthorizedError());
            return;
        }
        if (!allowedRoles.includes(req.userRole)) {
            next(new ForbiddenError("Insufficient role permissions"));
            return;
        }
        next();
    };
}
//# sourceMappingURL=auth.js.map