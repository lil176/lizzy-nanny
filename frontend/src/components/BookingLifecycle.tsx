import { Check } from "lucide-react";
import { BookingSafety } from "./BookingSafety";
import { bookingStatusDetails, type Booking } from "@/lib/bookings";

const steps = ["Requested", "Accepted", "In care", "Completed"];

export function BookingLifecycle({ booking }: { booking: Booking }) {
  const detail = bookingStatusDetails[booking.status];
  const terminal = ["rejected", "cancelled"].includes(booking.status);
  return (
    <div className="mt-3 space-y-2 border-t pt-3">
      <div className="flex items-center gap-1" aria-label={`Booking progress: ${detail.label}`}>
        {steps.map((label, index) => {
          const reached = !terminal && index < detail.step;
          return <div key={label} className="flex flex-1 items-center gap-1"><span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] ${reached ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{reached ? <Check className="h-3 w-3" /> : index + 1}</span><span className="hidden text-xs text-muted-foreground sm:inline">{label}</span></div>;
        })}
      </div>
      <p className="text-xs text-muted-foreground"><strong className="text-foreground">{detail.label}.</strong> {detail.description}</p>
      {booking.cancellation_reason && (
        <p className="text-xs text-muted-foreground">
          <strong className="text-foreground">Reason from the {booking.cancelled_by_role}:</strong> {booking.cancellation_reason}
        </p>
      )}
      <BookingSafety booking={booking} />
    </div>
  );
}
