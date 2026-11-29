import { BadgeCheck, Clock, ShieldQuestion } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AvailabilityStatus, VerificationStatus } from "@/data/sample";

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  if (status === "verified") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-xs font-semibold text-success">
        <BadgeCheck className="h-3.5 w-3.5" /> Verified
      </span>
    );
  }
  if (status === "pending") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-warning/15 px-2 py-0.5 text-xs font-semibold text-warning-foreground">
        <Clock className="h-3.5 w-3.5" /> Pending
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
      <ShieldQuestion className="h-3.5 w-3.5" /> Unverified
    </span>
  );
}

const dot: Record<AvailabilityStatus, string> = {
  available: "bg-success",
  busy: "bg-warning",
  offline: "bg-muted-foreground",
};
const label: Record<AvailabilityStatus, string> = {
  available: "Available now",
  busy: "Busy",
  offline: "Offline",
};

export function AvailabilityDot({ status }: { status: AvailabilityStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
      <span className={cn("h-2 w-2 rounded-full", dot[status])} />
      {label[status]}
    </span>
  );
}
