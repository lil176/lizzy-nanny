import { Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ProfileCompleteness as Completeness } from "@/lib/profile-completeness";

export function ProfileCompleteness({ value, to }: { value: Completeness; to: "/parent-profile" | "/nanny-profile" }) {
  const complete = value.percent === 100;
  return (
    <section className="mb-6 rounded-2xl border bg-card p-4 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3"><p className="font-semibold">{complete ? "Profile complete" : "Complete your profile"}</p><span className="text-sm font-semibold text-primary">{value.percent}%</span></div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${value.percent}%` }} /></div>
          <p className="mt-2 text-sm text-muted-foreground">{complete ? <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-4 w-4 text-primary" /> Your ready-now profile details are complete.</span> : `Still needed: ${value.missing.join(", ")}.`}</p>
        </div>
        {!complete && <Button asChild size="sm" variant="outline"><Link to={to}>Complete profile</Link></Button>}
      </div>
    </section>
  );
}
