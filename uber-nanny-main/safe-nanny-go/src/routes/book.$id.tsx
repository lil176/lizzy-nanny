import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { CalendarDays, ChevronLeft, Clock, UserRound } from "lucide-react";
import { useMemo, useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { ProtectedPage } from "@/components/ProtectedPage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useNanny } from "@/lib/marketplace";
import { buildBookingRequest, useCreateBooking } from "@/lib/bookings";
import { apiErrorMessage } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/book/$id")({
  component: () => <ProtectedPage roles={["parent"]}><BookingFlow /></ProtectedPage>,
});

function BookingFlow() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { data: nanny, isLoading, isError } = useNanny(id);
  const createBooking = useCreateBooking();
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [duration, setDuration] = useState(4);
  const [notes, setNotes] = useState("");

  const endTime = useMemo(() => {
    if (!startTime) return "";
    const [hours, minutes] = startTime.split(":").map(Number);
    const end = (hours + duration) * 60 + minutes;
    return `${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`;
  }, [duration, startTime]);

  if (isLoading) return <SiteLayout><Message text="Loading nanny availability..." /></SiteLayout>;
  if (isError || !nanny) return <SiteLayout><Message text="This nanny is not available for booking." /></SiteLayout>;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (Number(endTime.slice(0, 2)) >= 24) {
      toast.error("Bookings must end before midnight.");
      return;
    }
    try {
      const booking = await createBooking.mutateAsync(buildBookingRequest({ nannyId: nanny.id, date, startTime, endTime, notes }));
      toast.success(`Booking request #${booking.id} sent.`);
      navigate({ to: "/dashboard" });
    } catch (error) {
      toast.error(apiErrorMessage(error, "Could not create this booking."));
    }
  };

  return (
    <SiteLayout hideFooter>
      <div className="mx-auto max-w-3xl px-4 py-8">
        <Link to="/nanny/$id" params={{ id }} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-4 w-4" /> Back to profile
        </Link>
        <div className="grid gap-6 md:grid-cols-[1fr_280px]">
          <form onSubmit={submit} className="space-y-5 rounded-3xl border bg-card p-6 shadow-soft">
            <div><h1 className="text-2xl font-bold">Request a booking</h1><p className="mt-1 text-sm text-muted-foreground">The nanny must accept before the booking is confirmed.</p></div>
            <div className="space-y-2">
              <Label htmlFor="date"><CalendarDays className="mr-1 inline h-4 w-4" /> Date</Label>
              <Input id="date" type="date" required value={date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label htmlFor="start"><Clock className="mr-1 inline h-4 w-4" /> Start</Label><Input id="start" type="time" required value={startTime} onChange={(e) => setStartTime(e.target.value)} /></div>
              <div className="space-y-2"><Label htmlFor="duration">Duration</Label><select id="duration" value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="h-10 w-full rounded-md border bg-background px-3 text-sm">{[2, 3, 4, 6, 8].map((hours) => <option key={hours} value={hours}>{hours} hours</option>)}</select></div>
            </div>
            <div className="rounded-xl bg-muted/50 p-3 text-sm"><span className="text-muted-foreground">Requested window: </span><strong>{startTime || "—"}–{endTime || "—"}</strong></div>
            <div className="space-y-2"><Label htmlFor="notes">Care notes (optional)</Label><Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Children's ages, allergies and special instructions..." /></div>
            <Button type="submit" size="lg" className="w-full" disabled={createBooking.isPending}>{createBooking.isPending ? "Sending request..." : "Send booking request"}</Button>
          </form>
          <aside className="h-fit rounded-3xl border bg-card p-6 shadow-soft">
            <div className="flex items-center gap-3">
              {nanny.photo ? <img src={nanny.photo} alt={nanny.name} className="h-14 w-14 rounded-xl object-cover" /> : <div className="grid h-14 w-14 place-items-center rounded-xl bg-gradient-soft"><UserRound className="h-7 w-7 text-primary/50" /></div>}
              <div><p className="font-semibold">{nanny.name}</p><p className="text-sm text-muted-foreground">${nanny.hourlyRate}/hr</p></div>
            </div>
            <div className="mt-4 border-t pt-4"><p className="text-sm text-muted-foreground">Server estimate</p><p className="text-2xl font-bold">${(duration * nanny.hourlyRate).toFixed(2)}</p><p className="mt-2 text-xs text-muted-foreground">The Django response is authoritative. Payments are not collected in this block.</p></div>
          </aside>
        </div>
      </div>
    </SiteLayout>
  );
}

function Message({ text }: { text: string }) {
  return <div className="mx-auto max-w-md px-4 py-24 text-center text-muted-foreground">{text}</div>;
}
