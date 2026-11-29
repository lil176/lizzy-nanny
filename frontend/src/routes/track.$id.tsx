import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, MessageCircle, Navigation } from "lucide-react";
import { LeafletMap, type MapMarker } from "@/components/LeafletMap";
import { OnlineToggle } from "@/components/OnlineToggle";
import { ProtectedPage } from "@/components/ProtectedPage";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { distanceKm, HARARE, useTracking } from "@/lib/care";

export const Route = createFileRoute("/track/$id")({
  component: () => (
    <ProtectedPage roles={["parent", "nanny"]}>
      <TrackPage />
    </ProtectedPage>
  ),
});

// Assumed city speed for the rough arrival estimate.
const SPEED_KMH = 25;

function TrackPage() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const { data, error, isLoading } = useTracking(id);
  const isNanny = user?.role === "nanny";

  if (isLoading || !data) {
    return (
      <SiteLayout hideFooter>
        <p className="p-20 text-center text-muted-foreground">
          {error ? apiErrorMessage(error, "Tracking could not be loaded.") : "Loading tracking..."}
        </p>
      </SiteLayout>
    );
  }

  const { nanny, destination } = data;
  const markers: MapMarker[] = [
    ...(destination
      ? [
          {
            lat: destination.latitude,
            lng: destination.longitude,
            label: "Care address",
            kind: "parent" as const,
          },
        ]
      : []),
    ...(nanny
      ? [
          {
            lat: nanny.latitude,
            lng: nanny.longitude,
            label: data.nanny_name,
            kind: "nanny" as const,
          },
        ]
      : []),
  ];
  const distance = nanny && destination ? distanceKm(nanny, destination) : null;
  const arrived = distance !== null && distance < 0.1;

  return (
    <SiteLayout hideFooter>
      <div className="mx-auto max-w-5xl px-4 py-6">
        <h1 className="text-2xl font-bold">
          {isNanny ? "Your route to the job" : "Track your nanny"}
        </h1>
        <p className="mt-1 text-muted-foreground">
          Booking #{data.booking} · {data.nanny_name}
        </p>

        {isNanny && (
          <div className="mt-4">
            <OnlineToggle />
          </div>
        )}

        {!data.can_track ? (
          <p className="mt-5 rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
            {data.reason}
          </p>
        ) : (
          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_320px]">
            <div className="h-[420px] overflow-hidden rounded-3xl border shadow-soft">
              <LeafletMap
                markers={markers}
                center={markers[0] ? [markers[0].lat, markers[0].lng] : HARARE}
                zoom={14}
                routeLine={
                  nanny && destination
                    ? [
                        [nanny.latitude, nanny.longitude],
                        [destination.latitude, destination.longitude],
                      ]
                    : undefined
                }
              />
            </div>

            <aside className="space-y-4">
              <div className="rounded-3xl border bg-card p-5 shadow-soft" role="status">
                <p className="font-semibold">
                  {!nanny
                    ? "Waiting for the nanny to share their location"
                    : arrived
                      ? "At the care address"
                      : "Location is live"}
                </p>
                {nanny && (
                  <p className="text-sm text-muted-foreground">
                    Updated {new Date(nanny.updated_at).toLocaleTimeString()}
                  </p>
                )}
                {distance !== null && (
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <Stat
                      icon={Navigation}
                      label="Straight line"
                      value={`${distance.toFixed(1)} km`}
                    />
                    <Stat
                      icon={Clock}
                      label="Rough ETA"
                      value={
                        arrived
                          ? "Arrived"
                          : `${Math.max(1, Math.round((distance / SPEED_KMH) * 60))} min`
                      }
                    />
                  </div>
                )}
                {!destination && (
                  <p className="mt-3 text-sm text-muted-foreground">
                    No care address is saved for this booking.
                  </p>
                )}
              </div>
              <Button asChild variant="outline" className="w-full">
                <Link to="/messages">
                  <MessageCircle className="h-4 w-4" /> Chat
                </Link>
              </Button>
            </aside>
          </div>
        )}
      </div>
    </SiteLayout>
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
      <p className="font-semibold">{value}</p>
    </div>
  );
}
