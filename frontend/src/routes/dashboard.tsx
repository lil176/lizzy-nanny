
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CalendarClock,
  Heart,
  MessageCircle,
  Star,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import { useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/StatCard";
import { statusColor } from "@/components/statusColor";
import { ProtectedPage } from "@/components/ProtectedPage";
import { useAuth } from "@/lib/auth";
import { useBookingAction, useBookings } from "@/lib/bookings";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api";
import { bookingActionsFor } from "@/lib/bookings";
import { BookingLifecycle } from "@/components/BookingLifecycle";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useParentProfile } from "@/lib/nanny-operations";
import { parentCompleteness } from "@/lib/profile-completeness";
import { ProfileCompleteness } from "@/components/ProfileCompleteness";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useFavourites } from "@/lib/qualifications-favourites";
import { adaptNanny } from "@/lib/marketplace";
import { NannyCard } from "@/components/NannyCard";
import { Textarea } from "@/components/ui/textarea";
import { useCreateReview } from "@/lib/reviews";
import { usePayments } from "@/lib/payments";

export const Route = createFileRoute("/dashboard")({
  component: () => (
    <ProtectedPage roles={["parent"]}>
      <ParentDashboard />
    </ProtectedPage>
  ),
});

function ParentDashboard() {
  const { user } = useAuth();
  const { data: bookings = [], isLoading } = useBookings();
  const { data: profile } = useParentProfile();
  const { data: favourites = [] } = useFavourites();
  const createReview = useCreateReview();

  const [reviewingId, setReviewingId] = useState<number | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const { data: payments = [] } = usePayments();
  const cancel = useBookingAction("cancel");

  const active = bookings.filter(
    (booking) =>
      !["completed", "rejected", "cancelled"].includes(booking.status)
  );

  const completed = bookings.filter(
    (booking) => booking.status === "completed"
  );

  const cancelBooking = async (id: number) => {
    try {
      await cancel.mutateAsync(id);
      toast.success("Booking cancelled.");
    } catch (error) {
      toast.error(
        apiErrorMessage(error, "This booking can no longer be cancelled.")
      );
    }
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-14 w-14 border">
              <AvatarImage
                src={profile?.profile_photo || undefined}
                alt=""
              />
              <AvatarFallback>
                {user?.first_name.slice(0, 1)}
                {user?.last_name.slice(0, 1)}
              </AvatarFallback>
            </Avatar>

            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Welcome back, {user?.first_name} 👋
              </h1>
              <p className="mt-1 text-muted-foreground">
                Your real booking requests and status updates.
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link to="/parent-profile">
                <UserRound className="h-4 w-4" />
                My profile
              </Link>
            </Button>

            <Button asChild>
              <Link to="/discover">Book a nanny</Link>
            </Button>
          </div>
        </div>

        {profile && (
          <ProfileCompleteness
            value={parentCompleteness(profile)}
            to="/parent-profile"
          />
        )}

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={CalendarClock}
            label="Active bookings"
            value={String(active.length)}
            tone="primary"
          />
          <StatCard
            icon={CalendarClock}
            label="Completed"
            value={String(completed.length)}
            tone="success"
          />
          <StatCard
            icon={Heart}
            label="Favourites"
            value={String(favourites.length)}
            tone="pink"
          />
          <StatCard
            icon={Wallet}
            label="Payments"
            value={String(
              payments.filter((payment) => payment.status === "succeeded")
                .length
            )}
            tone="warning"
          />
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Bookings</h2>

          {isLoading && (
            <p className="rounded-2xl border p-8 text-center text-muted-foreground">
              Loading bookings...
            </p>
          )}

          {!isLoading && bookings.length === 0 && (
            <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">
              No bookings yet. Choose a verified nanny to send your first
              request.
            </p>
          )}

          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="flex flex-wrap items-center gap-4 rounded-2xl border bg-card p-4 shadow-soft"
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-soft font-bold text-primary">
                #{booking.id}
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {booking.nanny.first_name} {booking.nanny.last_name}
                </p>

                <p className="text-sm text-muted-foreground">
                  {booking.booking_date} · {booking.start_time.slice(0, 5)}–
                  {booking.end_time.slice(0, 5)} · {booking.estimated_hours}h
                </p>

                <p className="text-sm font-medium">
                  ${booking.estimated_total}
                </p>

                <BookingLifecycle booking={booking} />
              </div>

              <Badge className={statusColor(booking.status)}>
                {booking.status.replace("_", " ")}
              </Badge>

              {booking.status === "completed" && !booking.review && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setReviewingId(booking.id)}
                >
                  <Star className="h-4 w-4" />
                  Review
                </Button>
              )}

              {booking.review && (
                <Badge variant="secondary">
                  {booking.review.rating}/5 reviewed
                </Badge>
              )}

              {booking.payment && (
                <Badge variant="secondary">
                  Payment: {booking.payment.status}
                </Badge>
              )}

              {["accepted", "completed"].includes(booking.status) &&
                (!booking.payment ||
                  booking.payment.status === "failed") && (
                  <Button asChild size="sm">
                    <Link
                      to="/payment/$id"
                      params={{ id: String(booking.id) }}
                    >
                      <Wallet className="h-4 w-4" />
                      Pay sandbox
                    </Link>
                  </Button>
                )}

              {bookingActionsFor("parent", booking.status).includes(
                "cancel"
              ) && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="outline">
                      <X className="h-4 w-4" />
                      Cancel
                    </Button>
                  </AlertDialogTrigger>

                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Cancel booking request?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        This will cancel booking #{booking.id} with{" "}
                        {booking.nanny.first_name} {booking.nanny.last_name}.
                        {booking.payment?.status === "succeeded" && " Your payment will be refunded."}{" "}
                        The action cannot be reversed.
                      </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                      <AlertDialogCancel>
                        Keep booking
                      </AlertDialogCancel>

                      <AlertDialogAction
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        onClick={() => cancelBooking(booking.id)}
                      >
                        Cancel booking
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}

              {["accepted", "in_progress"].includes(booking.status) && (
                <Button asChild size="sm" variant="outline">
                  <Link to="/track/$id" params={{ id: String(booking.id) }}>
                    Track
                  </Link>
                </Button>
              )}

              {/* Messaging button */}
              {["accepted", "in_progress", "completed"].includes(
                booking.status
              ) ? (
                <Button asChild size="sm" variant="outline">
                  <Link to="/messages">
                    <MessageCircle className="h-4 w-4" />
                    Message
                  </Link>
                </Button>
              ) : (
                <Button size="sm" variant="outline" disabled>
                  <MessageCircle className="h-4 w-4" />
                  Message unavailable
                </Button>
              )}

              {reviewingId === booking.id && (
                <div className="w-full space-y-3 border-t pt-4">
                  <div className="flex items-center gap-3">
                    <label
                      htmlFor={`rating-${booking.id}`}
                      className="text-sm font-medium"
                    >
                      Rating
                    </label>

                    <select
                      id={`rating-${booking.id}`}
                      value={reviewRating}
                      onChange={(event) =>
                        setReviewRating(Number(event.target.value))
                      }
                      className="h-9 rounded-md border bg-background px-3"
                    >
                      {[5, 4, 3, 2, 1].map((value) => (
                        <option key={value} value={value}>
                          {value} stars
                        </option>
                      ))}
                    </select>
                  </div>

                  <Textarea
                    aria-label={`Review for ${booking.nanny.first_name}`}
                    value={reviewComment}
                    onChange={(event) => setReviewComment(event.target.value)}
                    placeholder="Share your completed-booking experience."
                  />

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      disabled={!reviewComment.trim()}
                      onClick={() =>
                        createReview
                          .mutateAsync({
                            bookingId: booking.id,
                            rating: reviewRating,
                            comment: reviewComment.trim(),
                          })
                          .then(() => {
                            setReviewingId(null);
                            setReviewComment("");
                            toast.success("Review published.");
                          })
                          .catch((error) =>
                            toast.error(
                              apiErrorMessage(
                                error,
                                "Review could not be published."
                              )
                            )
                          )
                      }
                    >
                      Publish review
                    </Button>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setReviewingId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Favourite nannies</h2>

          {favourites.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {favourites.map((favourite) => (
                <NannyCard
                  key={favourite.id}
                  nanny={adaptNanny(favourite.nanny)}
                />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">
              No favourites yet. Save a nanny from their public profile.
            </p>
          )}
        </section>
      </div>
    </SiteLayout>
  );
}
