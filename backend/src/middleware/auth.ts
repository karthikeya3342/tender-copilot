import type { Request, Response, NextFunction } from "express";
import type { User } from "@supabase/supabase-js";
import type { AppRole } from "@tender-copilot/shared";
import { env } from "../config/env.js";
import { ForbiddenError, UnauthorizedError } from "../errors/AppError.js";
import { createAnonClient, createUserClient, type AppSupabaseClient } from "../lib/supabase.js";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      requestId: string;
      user?: User;
      userRole?: AppRole;
      accessToken?: string;
      supabase?: AppSupabaseClient;
    }
  }
}

function resolveRole(user: User, dbRole?: AppRole | null): AppRole {
  if (user.email === env.ADMIN_EMAIL || dbRole === "admin") return "admin";
  if (dbRole === "msme" || user.user_metadata?.role === "msme") return "msme";
  return "explorer";
}

function extractBearerToken(req: Request): string | null {
  const header = req.header("authorization");
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) return null;
  return token.trim();
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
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
  } catch (err) {
    next(err);
  }
}

export function requireRole(...allowedRoles: AppRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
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
