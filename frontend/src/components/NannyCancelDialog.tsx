import { useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiErrorMessage } from "@/lib/api";
import { useCancelWithReason } from "@/lib/bookings";

export function NannyCancelDialog({ bookingId }: { bookingId: number }) {
  const cancel = useCancelWithReason();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");

  const submit = async () => {
    try {
      await cancel.mutateAsync({ id: bookingId, reason: reason.trim() });
      toast.success("Booking cancelled.");
      setOpen(false);
    } catch (error) {
      toast.error(apiErrorMessage(error, "This booking can no longer be cancelled."));
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button size="sm" variant="outline">
          <X className="h-4 w-4" />
          Cancel
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel booking #{bookingId}?</AlertDialogTitle>
          <AlertDialogDescription>
            The parent will see your reason, and any payment is refunded. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-2">
          <Label htmlFor={`cancel-reason-${bookingId}`}>Reason</Label>
          <Textarea
            id={`cancel-reason-${bookingId}`}
            value={reason}
            maxLength={500}
            onChange={(event) => setReason(event.target.value)}
          />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep booking</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={!reason.trim() || cancel.isPending}
            onClick={submit}
          >
            Cancel booking
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
