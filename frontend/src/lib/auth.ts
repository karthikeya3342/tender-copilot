import type { User } from "@supabase/supabase-js";
import type { AppRole } from "@tender-copilot/shared";

const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || "karthikeya@askd.in";

export function getRoleFromUser(user: User, dbRole?: AppRole | null): AppRole {
  if (user.email === ADMIN_EMAIL || dbRole === "admin") return "admin";
  if (dbRole === "msme" || user.user_metadata?.role === "msme") return "msme";
  return "explorer";
}

export function getRedirectPath(role: AppRole): string {
  if (role === "admin") return "/admin";
  if (role === "msme") return "/dashboard";
  return "/explorer";
}
