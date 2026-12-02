import { Link } from "@tanstack/react-router";
import { Check, Flag, KeyRound, Phone, Siren } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiErrorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Booking } from "@/lib/bookings";
import { toCoordinate } from "@/lib/care";
import {
  EMERGENCY_NUMBER,
  useArrivalPin,
  useConfirmCheckout,
  useFileReport,
  useRaiseSOS,
  type ReportCategory,
} from "@/lib/safety";

/** Arrival PIN, check-out, SOS and reporting for one booking. */
export function BookingSafety({ booking }: { booking: Booking }) {
  const { user } = useAuth();
  const isParent = user?.role === "parent";
  const pin = useArrivalPin(booking.id, isParent && booking.status === "accepted");
  const checkout = useConfirmCheckout();
  const active = booking.status === "accepted" || booking.status === "in_progress";
  const justFinished =
    booking.status === "completed" &&
    booking.completed_at !== null &&
    Date.now() - new Date(booking.completed_at).getTime() < 24 * 60 * 60 * 1000;

  if (user?.role !== "parent" && user?.role !== "nanny") return null;
  if (["pending", "rejected"].includes(booking.status)) return null;

  const confirm = async () => {
    try {
      await checkout.mutateAsync(booking.id);
      toast.success("Check-out confirmed.");
    } catch (error) {
      toast.error(apiErrorMessage(error, "Check-out could not be confirmed."));
    }
  };

  return (
    <div className="space-y-2">
      {pin.data && (
        <p className="flex flex-wrap items-center gap-2 rounded-xl bg-muted/50 p-3 text-sm">
          <KeyRound className="h-4 w-4 text-primary" />
          Arrival PIN: <strong className="text-lg tracking-widest">{pin.data.pin}</strong>
          <span className="text-muted-foreground">Share it only when the nanny is with you.</span>
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {isParent && booking.status === "completed" && !booking.checkout_confirmed_at && (
          <Button size="sm" disabled={checkout.isPending} onClick={confirm}>
            <Check className="h-4 w-4" /> Confirm check-out
          </Button>
        )}
        {booking.checkout_confirmed_at && (
          <span className="text-xs text-muted-foreground">Check-out confirmed</span>
        )}
        {(active || justFinished) && <SOSDialog bookingId={booking.id} />}
        <ReportDialog bookingId={booking.id} />
        <Link to="/safety" className="text-xs text-muted-foreground hover:underline">
          Reports and blocked people
        </Link>
      </div>
    </div>
  );
}

function currentPosition() {
  return new Promise<{ latitude: string; longitude: string } | null>((resolve) => {
    if (!("geolocation" in navigator)) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          latitude: toCoordinate(coords.latitude),
          longitude: toCoordinate(coords.longitude),
        }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 5_000, maximumAge: 30_000 },
    );
  });
}

function SOSDialog({ bookingId }: { bookingId: number }) {
  const raise = useRaiseSOS();
  const [sending, setSending] = useState(false);

  const send = async () => {
    setSending(true);
    try {
      await raise.mutateAsync({ id: bookingId, ...(await currentPosition()) });
    } catch (error) {
      toast.error(apiErrorMessage(error, `The alert was not sent. Call ${EMERGENCY_NUMBER} now.`));
    } finally {
      setSending(false);
    }
  };

  const contacts = raise.data;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="destructive">
          <Siren className="h-4 w-4" /> SOS
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Emergency help</DialogTitle>
          <DialogDescription>
            If anyone is in danger, call first. The app cannot call emergency services for you.
          </DialogDescription>
        </DialogHeader>
        <CallButton label={`Call ${EMERGENCY_NUMBER}`} number={EMERGENCY_NUMBER} urgent />
        {contacts ? (
          <div className="space-y-2" role="status">
            <p className="text-sm font-semibold">Our team has been alerted.</p>
            {contacts.emergency_contact_phone ? (
              <CallButton
                label={`Call emergency contact ${contacts.emergency_contact_name}`}
                number={contacts.emergency_contact_phone}
              />
            ) : (
              <p className="text-sm text-muted-foreground">No emergency contact is saved.</p>
            )}
            {contacts.other_phone && (
              <CallButton label={`Call ${contacts.other_name}`} number={contacts.other_phone} />
            )}
          </div>
        ) : (
          <Button variant="outline" disabled={sending} onClick={send}>
            {sending ? "Sending alert..." : "Alert our team and show contacts"}
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}

function CallButton({
  label,
  number,
  urgent,
}: {
  label: string;
  number: string;
  urgent?: boolean;
}) {
  return (
    <Button asChild variant={urgent ? "destructive" : "outline"} className="w-full">
      <a href={`tel:${number.replace(/\s/g, "")}`}>
        <Phone className="h-4 w-4" /> {label}
      </a>
    </Button>
  );
}

const categories: { value: ReportCategory; label: string }[] = [
  { value: "safety", label: "Safety concern" },
  { value: "conduct", label: "Behaviour" },
  { value: "no_show", label: "Did not show up" },
  { value: "payment", label: "Payment" },
  { value: "other", label: "Other" },
];

function ReportDialog({ bookingId }: { bookingId: number }) {
  const report = useFileReport();
  const [open, setOpen] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await report.mutateAsync({
        id: bookingId,
        category: String(form.get("category")) as ReportCategory,
        details: String(form.get("details") || "").trim(),
        block: form.get("block") === "on",
      });
      toast.success("Report sent to our team.");
      setOpen(false);
    } catch (error) {
      toast.error(apiErrorMessage(error, "The report could not be sent."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost">
          <Flag className="h-4 w-4" /> Report
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report booking #{bookingId}</DialogTitle>
          <DialogDescription>
            Only our team sees this. For immediate danger, use SOS or call {EMERGENCY_NUMBER}.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor={`category-${bookingId}`}>What is it about?</Label>
            <select
              id={`category-${bookingId}`}
              name="category"
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              {categories.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`details-${bookingId}`}>What happened?</Label>
            <Textarea id={`details-${bookingId}`} name="details" required maxLength={2000} />
          </div>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" name="block" className="mt-1" />
            <span>
              Block this person. This stops new bookings and messages. Cancel any accepted booking
              separately.
            </span>
          </label>
          <Button type="submit" className="w-full" disabled={report.isPending}>
            {report.isPending ? "Sending..." : "Send report"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
