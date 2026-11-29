
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Award,
  BadgeCheck,
  Briefcase,
  CalendarDays,
  Cake,
  Flag,
  Heart,
  Languages,
  MapPin,
  MessageCircle,
  UserRound,
} from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { StarRating } from "@/components/StarRating";
import { AvailabilityDot, VerificationBadge } from "@/components/Badges";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNanny } from "@/lib/marketplace";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import {
  useAddFavourite,
  useFavourites,
  useRemoveFavourite,
} from "@/lib/qualifications-favourites";
import { apiErrorMessage } from "@/lib/api";
import { usePublicReviews } from "@/lib/reviews";

export const Route = createFileRoute("/nanny/$id")({
  head: () => ({
    meta: [
      { title: "Verified nanny — Nanny Go" },
      {
        name: "description",
        content: "View a verified nanny profile, skills and availability.",
      },
    ],
  }),
  component: NannyProfile,
});

function NannyProfile() {
  const { id } = Route.useParams();
  const { data: nanny, isLoading, isError } = useNanny(id);
  const { user } = useAuth();
  const { data: favourites = [] } = useFavourites(user?.role === "parent");
  const addFavourite = useAddFavourite();
  const removeFavourite = useRemoveFavourite();
  const favourite = favourites.find((item) => String(item.nanny.id) === id);
  const { data: reviews = [] } = usePublicReviews(id);

  if (isLoading) {
    return (
      <SiteLayout>
        <StateMessage message="Loading verified nanny profile..." />
      </SiteLayout>
    );
  }

  if (isError || !nanny) {
    return (
      <SiteLayout>
        <StateMessage message="This verified nanny profile could not be found.">
          <Button asChild className="mt-4">
            <Link to="/discover">Back to search</Link>
          </Button>
        </StateMessage>
      </SiteLayout>
    );
  }

  const toggleFavourite = async () => {
    if (user?.role !== "parent") {
      toast("Log in as a parent to save nannies.");
      return;
    }

    try {
      if (favourite) {
        await removeFavourite.mutateAsync(favourite.id);
        toast.success("Removed from favourites.");
      } else {
        await addFavourite.mutateAsync(Number(id));
        toast.success("Saved to favourites.");
      }
    } catch (error) {
      toast.error(apiErrorMessage(error, "Favourite could not be updated."));
    }
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="grid gap-8 md:grid-cols-[1fr_320px]">
          <div className="space-y-8">
            <div className="flex flex-col gap-5 rounded-3xl border bg-card p-6 shadow-soft sm:flex-row sm:items-center">
              {nanny.photo ? (
                <img
                  src={nanny.photo}
                  alt={nanny.name}
                  className="h-28 w-28 shrink-0 rounded-2xl object-cover"
                />
              ) : (
                <div className="grid h-28 w-28 shrink-0 place-items-center rounded-2xl bg-gradient-soft">
                  <UserRound className="h-14 w-14 text-primary/45" />
                </div>
              )}

              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold">{nanny.name}</h1>
                  <VerificationBadge status={nanny.verification} />
                </div>

                <p className="text-muted-foreground">
                  Verified caregiver profile
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <StarRating
                    rating={nanny.rating}
                    count={nanny.reviewCount}
                    size="md"
                  />
                  <AvailabilityDot status={nanny.availability} />
                </div>
              </div>
            </div>

            <Section title="About">
              <p className="text-muted-foreground">
                {nanny.bio ||
                  "This nanny is still completing their public introduction."}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                <Stat
                  icon={Briefcase}
                  label="Experience"
                  value={`${nanny.experienceYears} years`}
                />
                <Stat
                  icon={Cake}
                  label="Age range"
                  value={nanny.ageRange ? `${nanny.ageRange} years` : "Not listed"}
                />
                <Stat
                  icon={MapPin}
                  label="Service area"
                  value={nanny.serviceArea || "Not listed"}
                />
                <Stat
                  icon={BadgeCheck}
                  label="Rate"
                  value={`$${nanny.hourlyRate}/hr`}
                />
                <Stat
                  icon={Languages}
                  label="Languages"
                  value={nanny.languages.join(", ") || "Not listed"}
                />
              </div>
            </Section>

            <Section title="Skills">
              <div className="flex flex-wrap gap-2">
                {nanny.skills.length ? (
                  nanny.skills.map((skill) => (
                    <Badge
                      key={skill}
                      variant="secondary"
                      className="font-medium"
                    >
                      {skill}
                    </Badge>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No skills have been listed yet.
                  </p>
                )}
              </div>
            </Section>

            <Section title="Weekly availability">
              {nanny.availabilitySchedule.length ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {nanny.availabilitySchedule.map((slot) => (
                    <div
                      key={slot.id}
                      className="flex items-center justify-between rounded-xl bg-muted/50 p-3 text-sm"
                    >
                      <span className="flex items-center gap-2 font-medium capitalize">
                        <CalendarDays className="h-4 w-4 text-primary" />
                        {slot.day_of_week}
                      </span>

                      <span className="text-muted-foreground">
                        {slot.is_available
                          ? `${slot.start_time?.slice(0, 5)}–${slot.end_time?.slice(0, 5)}`
                          : "Unavailable"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No weekly availability has been published yet.
                </p>
              )}
            </Section>

            <Section title="Certificates">
              {nanny.qualifications.length ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {nanny.qualifications.map((qualification) => (
                    <div
                      key={qualification.id}
                      className="rounded-xl bg-muted/50 p-4"
                    >
                      <div className="flex items-center gap-2">
                        <Award className="h-5 w-5 text-primary" />
                        <p className="font-semibold">{qualification.title}</p>
                      </div>

                      <p className="mt-1 text-sm text-muted-foreground">
                        {qualification.issuer} · verified
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <ComingSoon
                  icon={Award}
                  text="No staff-verified professional qualifications are published yet."
                />
              )}
            </Section>

            <Section title={`Reviews (${nanny.reviewCount})`}>
              {reviews.length ? (
                <div className="space-y-3">
                  {reviews.map((review) => (
                    <div
                      key={review.id}
                      className="rounded-xl bg-muted/50 p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold">{review.parent_name}</p>
                        <StarRating rating={review.rating} />
                      </div>

                      <p className="mt-2 text-sm text-muted-foreground">
                        {review.comment}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <ComingSoon
                  icon={MessageCircle}
                  text="No completed-booking reviews have been published yet."
                />
              )}
            </Section>
          </div>

          <aside>
            <div className="sticky top-20 space-y-3 rounded-3xl border bg-card p-6 shadow-card">
              <div className="text-3xl font-bold">
                ${nanny.hourlyRate}
                <span className="text-base font-normal text-muted-foreground">
                  /hour
                </span>
              </div>

              <Button asChild size="lg" className="w-full">
                <Link to="/book/$id" params={{ id: nanny.id }}>
                  Book {nanny.name.split(" ")[0]}
                </Link>
              </Button>

              {/* Opens the existing Messages page */}
              <Button asChild variant="outline" className="w-full">
                <Link to="/messages">
                  <MessageCircle className="h-4 w-4" />
                  Message
                </Link>
              </Button>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant={favourite ? "secondary" : "ghost"}
                  size="sm"
                  onClick={toggleFavourite}
                >
                  <Heart
                    className={`h-4 w-4 ${favourite ? "fill-current" : ""}`}
                  />
                  {favourite ? "Saved" : "Save"}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toast("Reporting is coming in a future block.")}
                >
                  <Flag className="h-4 w-4" />
                  Report
                </Button>
              </div>

              <p className="pt-2 text-center text-xs text-muted-foreground">
                Booking requests use server-calculated pricing.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </SiteLayout>
  );
}

function StateMessage({
  message,
  children,
}: {
  message: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="text-muted-foreground">{message}</p>
      {children}
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border bg-card p-6 shadow-soft">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-muted/50 p-3">
      <Icon className="mb-1 h-4 w-4 text-primary" />
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-semibold">{value}</p>
    </div>
  );
}

function ComingSoon({
  icon: Icon,
  text,
}: {
  icon: React.ElementType;
  text: string;
}) {
  return (
    <div className="flex gap-3 rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground">
      <Icon className="h-5 w-5 shrink-0 text-primary" />
      <p>{text}</p>
    </div>
  );
}
