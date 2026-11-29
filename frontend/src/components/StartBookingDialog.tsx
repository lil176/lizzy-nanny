import { TrendingUp } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { apiErrorMessage } from "@/lib/api";
import { useStartWithPin } from "@/lib/safety";

export function StartBookingDialog({ bookingId }: { bookingId: number }) {
  const start = useStartWithPin();
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await start.mutateAsync({ id: bookingId, pin });
      toast.success("Booking started.");
      setOpen(false);
    } catch (error) {
      toast.error(apiErrorMessage(error, "This booking cannot be started now."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <TrendingUp className="h-4 w-4" /> Start
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Start booking #{bookingId}</DialogTitle>
          <DialogDescription>
            When you arrive, ask the parent for the 4-digit PIN.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <Input
            aria-label="Arrival PIN"
            className="text-center text-2xl tracking-widest"
            inputMode="numeric"
            pattern="[0-9]{4}"
            maxLength={4}
            required
            autoComplete="one-time-code"
            value={pin}
            onChange={(event) => setPin(event.target.value.replace(/\D/g, ""))}
          />
          <Button type="submit" className="w-full" disabled={pin.length !== 4 || start.isPending}>
            {start.isPending ? "Checking..." : "Start booking"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
