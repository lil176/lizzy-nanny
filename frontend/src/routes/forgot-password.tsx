import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AccountPanel } from "@/components/AccountPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiErrorMessage, requestPasswordReset } from "@/lib/api";

export const Route = createFileRoute("/forgot-password")({ component: ForgotPassword });

function ForgotPassword() {
  const [sent, setSent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") || "").trim();
    setSubmitting(true);
    try {
      setSent((await requestPasswordReset(email)).detail);
    } catch (error) {
      toast.error(apiErrorMessage(error, "Unable to connect. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AccountPanel
      title="Reset your password"
      description="We will email you a link that works for one hour."
    >
      {sent ? (
        <p role="status" className="mt-5 rounded-xl bg-success/10 p-4 text-sm">
          {sent}
        </p>
      ) : (
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required placeholder="you@example.com" />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Please wait..." : "Send reset link"}
          </Button>
        </form>
      )}
      <p className="mt-6 text-center text-sm">
        <Link
          to="/auth"
          search={{ mode: "login" }}
          className="font-semibold text-primary hover:underline"
        >
          Back to log in
        </Link>
      </p>
    </AccountPanel>
  );
}
