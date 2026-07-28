import { cn } from "@/lib/utils";

const tones: Record<string, string> = {
  primary: "bg-primary/10 text-primary",
  pink: "bg-secondary text-secondary-foreground",
  success: "bg-success/12 text-success",
  warning: "bg-warning/15 text-warning-foreground",
};

export function StatCard({
  icon: Icon,
  label,
  value,
  tone = "primary",
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  tone?: keyof typeof tones;
}) {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-soft">
      <div className={cn("mb-3 grid h-10 w-10 place-items-center rounded-xl", tones[tone])}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
