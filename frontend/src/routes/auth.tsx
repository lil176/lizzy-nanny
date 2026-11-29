import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Baby, HeartHandshake, Mail, Lock, User, Phone } from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { ApiError } from "@/lib/api";

type Mode = "login" | "register";
type Role = "parent" | "nanny";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>) => ({
    mode: (s.mode === "register" ? "register" : "login") as Mode,
  }),
  component: AuthPage,
});

function AuthPage() {
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  const auth = useAuth();
  const [role, setRole] = useState<Role>("parent");
  const [submitting, setSubmitting] = useState(false);
  const isRegister = mode === "register";

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    setSubmitting(true);

    try {
      const user = isRegister
        ? await auth.register({
            email,
            password,
            password_confirmation: String(form.get("password_confirmation") || ""),
            first_name: String(form.get("first_name") || "").trim(),
            last_name: String(form.get("last_name") || "").trim(),
            phone_number: String(form.get("phone_number") || "").trim(),
            role,
          })
        : await auth.login({ email, password });
      toast.success(isRegister ? "Account created. Welcome to Nanny Go!" : "Welcome back!");
      navigate({ to: user.is_staff ? "/admin" : user.role === "nanny" ? "/nanny-dashboard" : "/dashboard" });
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Unable to connect. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left brand panel */}
      <div className="hidden flex-col justify-between bg-gradient-brand p-10 text-primary-foreground lg:flex">
        <Logo className="text-primary-foreground [&_span]:text-primary-foreground" />
        <div className="space-y-4">
          <h2 className="text-4xl font-extrabold leading-tight">Childcare you can trust, on demand.</h2>
          <p className="max-w-sm opacity-90">
            Join thousands of parents and verified nannies building safer childcare together.
          </p>
        </div>
        <p className="text-sm opacity-70">© {new Date().getFullYear()} Nanny Go</p>
      </div>

      {/* Form */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <BackButton className="-ml-3 mb-4" />
          <div className="mb-6 lg:hidden"><Logo /></div>
          <h1 className="text-2xl font-bold">{isRegister ? "Create your account" : "Welcome back"}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isRegister ? "Sign up in seconds to get started." : "Log in to your Nanny Go account."}
          </p>

          {isRegister && (
            <div className="mt-5 grid grid-cols-2 gap-3">
              <RoleCard active={role === "parent"} onClick={() => setRole("parent")} icon={Baby} label="I'm a parent" />
              <RoleCard active={role === "nanny"} onClick={() => setRole("nanny")} icon={HeartHandshake} label="I'm a nanny" />
            </div>
          )}

          <form onSubmit={submit} className="mt-5 space-y-4">
            {isRegister && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Field icon={User} id="first_name" label="First name" placeholder="Jane" />
                  <Field icon={User} id="last_name" label="Last name" placeholder="Doe" />
                </div>
                <Field icon={Phone} id="phone_number" label="Phone" placeholder="+263 77 123 4567" type="tel" />
              </>
            )}
            <Field icon={Mail} id="email" label="Email" placeholder="you@example.com" type="email" />
            <Field icon={Lock} id="password" label="Password" placeholder="••••••••" type="password" />
            {isRegister && (
              <Field
                icon={Lock}
                id="password_confirmation"
                label="Confirm password"
                placeholder="••••••••"
                type="password"
              />
            )}

            {!isRegister && (
              <div className="text-right">
                <Link to="/auth" search={{ mode: "login" }} className="text-sm text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? "Please wait..." : isRegister ? "Create account" : "Log in"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {isRegister ? "Already have an account? " : "New to Nanny Go? "}
            <Link to="/auth" search={{ mode: isRegister ? "login" : "register" }} className="font-semibold text-primary hover:underline">
              {isRegister ? "Log in" : "Sign up"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function RoleCard({ active, onClick, icon: Icon, label }: { active: boolean; onClick: () => void; icon: React.ElementType; label: string }) {
  return (
    <button type="button" onClick={onClick}
      className={`flex flex-col items-center gap-2 rounded-2xl border p-4 transition-all ${active ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:bg-muted"}`}>
      <Icon className={`h-6 w-6 ${active ? "text-primary" : "text-muted-foreground"}`} />
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}

function Field({ icon: Icon, id, label, ...props }: { icon: React.ElementType; id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input id={id} name={id} className="pl-9" required {...props} />
      </div>
    </div>
  );
}
