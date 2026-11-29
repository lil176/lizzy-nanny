import { createFileRoute, Link } from "@tanstack/react-router";
import { Briefcase, Check, Star, TrendingUp, Wallet, X } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/StatCard";
import { statusColor } from "@/components/statusColor";
import { ProtectedPage } from "@/components/ProtectedPage";
import { useAuth } from "@/lib/auth";
import { useBookingAction, useBookings } from "@/lib/bookings";
import { NannyCancelDialog } from "@/components/NannyCancelDialog";
import { OnlineToggle } from "@/components/OnlineToggle";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api";
import { bookingActionsFor } from "@/lib/bookings";
import { BookingLifecycle } from "@/components/BookingLifecycle";
import { useMyProfile } from "@/lib/nanny-operations";
import { nannyCompleteness } from "@/lib/profile-completeness";
import { ProfileCompleteness } from "@/components/ProfileCompleteness";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { usePayments } from "@/lib/payments";

export const Route = createFileRoute("/nanny-dashboard")({
  component: () => <ProtectedPage roles={["nanny"]}><NannyDashboard /></ProtectedPage>,
});

function NannyDashboard() {
  const { user } = useAuth();
  const { data: bookings = [], isLoading } = useBookings();
  const { data: profile } = useMyProfile();
  const accept = useBookingAction("accept");
  const reject = useBookingAction("reject");
  const start = useBookingAction("start");
  const complete = useBookingAction("complete");
  const pending = bookings.filter((booking) => booking.status === "pending");
  const completed = bookings.filter((booking) => booking.status === "completed");
  const { data: payments = [] } = usePayments();
  const earnings = payments.filter((payment) => payment.status === "succeeded").reduce((total, payment) => total + Number(payment.nanny_net_amount), 0);

  const act = async (action: typeof accept, id: number, message: string) => {
    try { await action.mutateAsync(id); toast.success(message); }
    catch (error) { toast.error(apiErrorMessage(error, "That booking action is not currently allowed.")); }
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><Avatar className="h-14 w-14 border"><AvatarImage src={profile?.profile_photo || undefined} alt="" /><AvatarFallback>{user?.first_name.slice(0,1)}{user?.last_name.slice(0,1)}</AvatarFallback></Avatar><div><h1 className="text-3xl font-bold tracking-tight">Hi {user?.first_name} 👋</h1><p className="mt-1 text-muted-foreground">Manage real booking requests and lifecycle actions.</p></div></div><Button asChild variant="outline"><Link to="/nanny-profile">Profile & verification</Link></Button></div>
        {profile && <ProfileCompleteness value={nannyCompleteness(profile)} to="/nanny-profile" />}
        <div className="mb-4 space-y-3"><OnlineToggle /><Button asChild className="w-full"><Link to="/jobs">Find care requests near you</Link></Button></div>
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Briefcase} label="Pending requests" value={String(pending.length)} tone="primary" />
          <StatCard icon={Check} label="Completed" value={String(completed.length)} tone="success" />
          <StatCard icon={Wallet} label="Sandbox earnings" value={`$${earnings.toFixed(2)}`} tone="warning" />
          <StatCard icon={Star} label="Reviews" value={`${profile?.average_rating || "0.00"} (${profile?.total_reviews || 0})`} tone="pink" />
        </div>
        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Booking requests</h2>
          {isLoading && <p className="rounded-2xl border p-8 text-center text-muted-foreground">Loading requests...</p>}
          {!isLoading && bookings.length === 0 && <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">No booking requests yet.</p>}
          {bookings.map((booking) => (
            <div key={booking.id} className="flex flex-wrap items-center gap-4 rounded-2xl border bg-card p-4 shadow-soft">
              <div className="min-w-0 flex-1"><p className="font-semibold">{booking.parent.first_name} {booking.parent.last_name}</p><p className="text-sm text-muted-foreground">{booking.booking_date} · {booking.start_time.slice(0, 5)}–{booking.end_time.slice(0, 5)} · ${booking.estimated_total}</p>{booking.parent_notes && <p className="mt-1 text-sm"><span className="text-muted-foreground">Care notes:</span> {booking.parent_notes}</p>}<BookingLifecycle booking={booking} /></div>
              <Badge className={statusColor(booking.status)}>{booking.status.replace("_", " ")}</Badge>
              {bookingActionsFor("nanny", booking.status).includes("accept") && <><Button size="sm" onClick={() => act(accept, booking.id, "Booking accepted.")}><Check className="h-4 w-4" /> Accept</Button><Button size="sm" variant="outline" onClick={() => act(reject, booking.id, "Booking declined.")}><X className="h-4 w-4" /> Decline</Button></>}
              {bookingActionsFor("nanny", booking.status).includes("start") && <Button size="sm" onClick={() => act(start, booking.id, "Booking started.")}><TrendingUp className="h-4 w-4" /> Start</Button>}
              {["accepted", "in_progress"].includes(booking.status) && <Button asChild size="sm" variant="outline"><Link to="/track/$id" params={{ id: String(booking.id) }}>Route</Link></Button>}
              {bookingActionsFor("nanny", booking.status).includes("cancel") && <NannyCancelDialog bookingId={booking.id} />}
              {bookingActionsFor("nanny", booking.status).includes("complete") && <Button size="sm" onClick={() => act(complete, booking.id, "Booking completed.")}><Check className="h-4 w-4" /> Complete</Button>}
            </div>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}
