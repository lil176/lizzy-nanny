import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { LeafletMap, type MapMarker } from "@/components/LeafletMap";
import { OnlineToggle } from "@/components/OnlineToggle";
import { ProtectedPage } from "@/components/ProtectedPage";
import { SiteLayout } from "@/components/SiteLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiErrorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import {
  HARARE,
  MAX_OFFERS_PER_REQUEST,
  useOpenCareRequests,
  useSubmitOffer,
  useWithdrawOffer,
  type OpenCareRequest,
} from "@/lib/care";
import { usePresence } from "@/lib/presence";

export const Route = createFileRoute("/jobs")({
  component: () => (
    <ProtectedPage roles={["nanny"]}>
      <Jobs />
    </ProtectedPage>
  ),
});

function Jobs() {
  const { user } = useAuth();
  const { position } = usePresence();
  const verified = Boolean(user?.is_verified);
  const { data: requests = [], isLoading, isError } = useOpenCareRequests(verified);

  const markers: MapMarker[] = [
    ...(position
      ? [{ lat: position.latitude, lng: position.longitude, label: "You", kind: "nanny" as const }]
      : []),
    ...[...requests]
      .sort((a, b) => a.id - b.id)
      .map((r) => ({
        lat: r.latitude,
        lng: r.longitude,
        label: `${r.area} (approximate)`,
        kind: "parent" as const,
        price: Number(r.offered_rate),
      })),
  ];

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Care requests</h1>
          <p className="mt-1 text-muted-foreground">Accept the parent's price or send your own.</p>
        </div>
        <OnlineToggle />
        {!verified ? (
          <div className="rounded-2xl border border-dashed p-8 text-center">
            <p className="text-muted-foreground">Complete verification to see care requests.</p>
            <Button asChild className="mt-4">
              <Link to="/nanny-profile">Go to verification</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="h-[360px] overflow-hidden rounded-3xl border shadow-soft">
              <LeafletMap
                markers={markers}
                center={position ? [position.latitude, position.longitude] : HARARE}
                zoom={13}
              />
            </div>
            {isLoading && <p className="text-muted-foreground">Loading requests...</p>}
            {isError && <p className="text-destructive">Requests could not be loaded.</p>}
            {!isLoading && !isError && requests.length === 0 && (
              <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">
                No open requests {position ? "within 25 km" : "right now"}.
              </p>
            )}
            <div className="space-y-3">
              {requests.map((request) => (
                <JobCard key={request.id} request={request} />
              ))}
            </div>
          </>
        )}
      </div>
    </SiteLayout>
  );
}

function JobCard({ request }: { request: OpenCareRequest }) {
  const submit = useSubmitOffer();
  const withdraw = useWithdrawOffer();
  const [counter, setCounter] = useState("");
  const mine = request.my_offer;
  const left = MAX_OFFERS_PER_REQUEST - (mine?.submissions ?? 0);

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      toast.success(success);
      setCounter("");
    } catch (error) {
      toast.error(apiErrorMessage(error, "That offer could not be updated."));
    }
  };
  const offer = (rate: string) =>
    run(() => submit.mutateAsync({ requestId: request.id, rate }), "Offer sent.");

  return (
    <article className="space-y-3 rounded-3xl border bg-card p-5 shadow-soft">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-semibold">
            {request.parent_first_name} · {request.area}
            {request.distance_km !== null && ` · about ${request.distance_km} km`}
          </p>
          <p className="text-sm text-muted-foreground">
            {request.booking_date} · {request.start_time.slice(0, 5)}–{request.end_time.slice(0, 5)}{" "}
            · {request.children_count} {request.children_count === 1 ? "child" : "children"}
          </p>
          {request.notes && <p className="mt-1 text-sm">{request.notes}</p>}
        </div>
        <p className="text-2xl font-bold">
          ${request.offered_rate}
          <span className="text-sm font-normal text-muted-foreground">/hr</span>
        </p>
      </div>

      {mine && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Badge variant="secondary">
            Your offer: ${mine.rate} · {mine.status}
          </Badge>
          {mine.status === "pending" && (
            <Button
              size="sm"
              variant="ghost"
              disabled={withdraw.isPending}
              onClick={() => run(() => withdraw.mutateAsync(mine.id), "Offer withdrawn.")}
            >
              Withdraw
            </Button>
          )}
        </div>
      )}

      {left > 0 ? (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            offer(counter);
          }}
        >
          <Button
            type="button"
            disabled={submit.isPending}
            onClick={() => offer(request.offered_rate)}
          >
            Accept ${request.offered_rate}/hr
          </Button>
          <Input
            aria-label="Your counter price per hour"
            className="w-36"
            type="number"
            min={1}
            max={1000}
            step="0.5"
            required
            placeholder="Your price"
            value={counter}
            onChange={(event) => setCounter(event.target.value)}
          />
          <Button type="submit" variant="outline" disabled={submit.isPending}>
            Counter
          </Button>
          <span className="text-xs text-muted-foreground">
            {left} {left === 1 ? "offer" : "offers"} left
          </span>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">
          You have used all your offers for this request.
        </p>
      )}
    </article>
  );
}
