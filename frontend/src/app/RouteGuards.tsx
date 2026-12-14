import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { getRedirectPath } from "@/lib/auth";
import { useAuth } from "@/lib/AuthContext";

function AuthLoadingScreen() {
  return (
    <div className="min-h-screen bg-[#FFF6ED] flex items-center justify-center">
      <Loader2 className="w-8 h-8 text-[#7C6FF7] animate-spin" />
    </div>
  );
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <AuthLoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { user, role, loading } = useAuth();
  if (loading) return <AuthLoadingScreen />;
  if (user && role) return <Navigate to={getRedirectPath(role)} replace />;
  return <>{children}</>;
}

export function AdminRoute({ children }: { children: ReactNode }) {
  const { user, role, loading } = useAuth();
  if (loading) return <AuthLoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (role !== "admin") return <Navigate to={getRedirectPath(role ?? "explorer")} replace />;
  return <>{children}</>;
}
