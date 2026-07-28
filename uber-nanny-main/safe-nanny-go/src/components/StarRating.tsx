import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRating({
  rating,
  count,
  size = "sm",
  className,
}: {
  rating: number;
  count?: number;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <Star className={cn("fill-warning text-warning", size === "sm" ? "h-4 w-4" : "h-5 w-5")} />
      <span className={cn("font-semibold", size === "md" && "text-lg")}>{rating.toFixed(1)}</span>
      {count !== undefined && <span className="text-sm text-muted-foreground">({count})</span>}
    </span>
  );
}
