import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";
import type { UserRole } from "@/lib/api";
import { roleHome } from "@/lib/auth-routing";

export function ProtectedPage({
  children,
  roles,
  staffOnly = false,
}: {
  children: React.ReactNode;
  roles?: UserRole[];
  staffOnly?: boolean;
}) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const allowed = Boolean(user && (!roles || roles.includes(user.role)) && (!staffOnly || user.is_staff));

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth", search: { mode: "login" }, replace: true });
    if (!loading && user && !allowed) {
      navigate({ to: roleHome(user), replace: true });
    }
  }, [allowed, loading, navigate, user]);

  if (!allowed) {
    return (
      <div className="grid min-h-[70vh] place-items-center px-4">
        <div className="text-center text-muted-foreground">
          <ShieldCheck className="mx-auto mb-3 h-8 w-8 text-primary" />
          <p>{loading ? "Restoring your secure session..." : "Redirecting to the right dashboard..."}</p>
        </div>
      </div>
    );
  }

  return children;
}
