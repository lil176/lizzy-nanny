import { Link } from "@tanstack/react-router";
import { Shield } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn("flex items-center gap-2 font-bold", className)}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-brand text-primary-foreground shadow-soft">
        <Shield className="h-5 w-5" />
      </span>
      <span className="text-lg tracking-tight">
        Nanny <span className="text-gradient-brand">Go</span>
      </span>
    </Link>
  );
}
