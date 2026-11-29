import { Radio } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/lib/auth";
import { usePresence } from "@/lib/presence";

export function OnlineToggle() {
  const { user } = useAuth();
  const { online, position, problem, goOnline, goOffline } = usePresence();

  return (
    <div className="flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-soft">
      <Radio className={`h-5 w-5 shrink-0 ${online ? "text-success" : "text-muted-foreground"}`} />
      <div className="min-w-0 flex-1">
        <Label htmlFor="online" className="font-semibold">
          {online ? "You are online" : "You are offline"}
        </Label>
        <p className="text-sm text-muted-foreground">
          {online
            ? position
              ? "Parents see your approximate area. A booked parent sees your exact position from one hour before the job."
              : "Finding your location..."
            : "Go online to appear on the map. Keep the app open while travelling to a job."}
        </p>
        {online && !user?.is_verified && (
          <p className="text-sm text-destructive">
            Parents cannot see you until your verification is approved.
          </p>
        )}
        {problem && <p className="text-sm text-destructive">{problem}</p>}
      </div>
      <Switch
        id="online"
        checked={online}
        onCheckedChange={(next) => (next ? goOnline() : void goOffline())}
      />
    </div>
  );
}
