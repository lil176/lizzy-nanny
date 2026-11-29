import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AccountPanel } from "@/components/AccountPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiErrorMessage, confirmPasswordReset } from "@/lib/api";

export const Route = createFileRoute("/reset-password")({
  validateSearch: (search: Record<string, unknown>) => ({
    uid: String(search.uid ?? ""),
    token: String(search.token ?? ""),
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const { uid, token } = Route.useSearch();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSubmitting(true);
    try {
      const result = await confirmPasswordReset({
        uid,
        token,
        password: String(form.get("password") || ""),
        password_confirmation: String(form.get("password_confirmation") || ""),
      });
      toast.success(result.detail);
      navigate({ to: "/auth", search: { mode: "login" }, replace: true });
    } catch (error) {
      toast.error(apiErrorMessage(error, "Unable to connect. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AccountPanel title="Choose a new password" description="Use at least 8 characters.">
      {uid && token ? (
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="password">New password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password_confirmation">Confirm new password</Label>
            <Input
              id="password_confirmation"
              name="password_confirmation"
              type="password"
              required
              autoComplete="new-password"
            />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Please wait..." : "Change password"}
          </Button>
        </form>
      ) : (
        <p className="mt-5 text-sm text-destructive">This reset link is incomplete.</p>
      )}
      <p className="mt-6 text-center text-sm">
        <Link to="/forgot-password" className="font-semibold text-primary hover:underline">
          Request a new link
        </Link>
      </p>
    </AccountPanel>
  );
}
