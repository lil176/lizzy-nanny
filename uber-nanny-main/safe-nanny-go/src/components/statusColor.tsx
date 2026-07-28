export function statusColor(status: string): string {
  switch (status) {
    case "accepted":
    case "paid":
    case "completed":
    case "in_progress":
      return "bg-success/12 text-success hover:bg-success/12";
    case "pending":
      return "bg-warning/15 text-warning-foreground hover:bg-warning/15";
    case "cancelled":
    case "failed":
      return "bg-destructive/12 text-destructive hover:bg-destructive/12";
    default:
      return "bg-muted text-muted-foreground";
  }
}
