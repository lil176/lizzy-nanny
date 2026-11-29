import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Check, LocateFixed, Navigation, Star, X } from "lucide-react";
import { toast } from "sonner";
import { LeafletMap, type MapMarker } from "@/components/LeafletMap";
import { ProtectedPage } from "@/components/ProtectedPage";
import { SiteLayout } from "@/components/SiteLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiErrorMessage } from "@/lib/api";
import {
  HARARE,
  toCoordinate,
  useAcceptOffer,
  useCancelCareRequest,
  useCreateCareRequest,
  useDeclineOffer,
  useMyCareRequests,
  useNearbyNannies,
  useSuggestedRate,
  type Coordinates,
  type MyCareRequest,
} from "@/lib/care";

export const Route = createFileRoute("/request")({
  component: () => (
    <ProtectedPage roles={["parent"]}>
      <RequestCare />
    </ProtectedPage>
  ),
});

const ZONE = "Africa/Harare";
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: ZONE });
const timeIn = (minutes: number) =>
  new Date(Date.now() + minutes * 60_000).toLocaleTimeString("en-GB", {
    timeZone: ZONE,
    hour: "2-digit",
    minute: "2-digit",
  });

function RequestCare() {
  const [location, setLocation] = useState<Coordinates | null>(null);
  const [locating, setLocating] = useState(false);
  const [rate, setRate] = useState("");
  const { data: nannies = [] } = useNearbyNannies(location);
  const { data: suggestion } = useSuggestedRate();
  const { data: requests = [], isLoading } = useMyCareRequests();
  const create = useCreateCareRequest();

  const pick = (latitude: number, longitude: number) => setLocation({ latitude, longitude });

  const useMyLocation = () => {
    if (!("geolocation" in navigator)) {
      toast.error("This browser cannot share a location. Tap the map instead.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        pick(coords.latitude, coords.longitude);
        setLocating(false);
      },
      () => {
        toast.error("Your location is unavailable. Tap the map instead.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15_000 },
    );
  };

  const markers: MapMarker[] = location
    ? [
        { lat: location.latitude, lng: location.longitude, label: "Care address", kind: "parent" },
        ...[...nannies]
          .sort((a, b) => a.nanny - b.nanny)
          .map((n) => ({
            lat: n.latitude,
            lng: n.longitude,
            label: `${n.name} · ${n.distance_km} km (approximate)`,
            kind: "nanny" as const,
            price: Number(n.hourly_rate),
          })),
      ]
    : [];

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!location) {
      toast.error("Set where care is needed on the map first.");
      return;
    }
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) || "").trim();
    try {
      await create.mutateAsync({
        booking_date: value("booking_date"),
        start_time: value("start_time"),
        end_time: value("end_time"),
        area: value("area"),
        children_count: Number(value("children_count")),
        notes: value("notes"),
        offered_rate: value("offered_rate"),
        latitude: toCoordinate(location.latitude),
        longitude: toCoordinate(location.longitude),
      });
      toast.success("Request sent. Offers will appear below.");
    } catch (error) {
      toast.error(apiErrorMessage(error, "Your request could not be sent."));
    }
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-6">
        <h1 className="text-3xl font-bold tracking-tight">Request care</h1>
        <p className="mt-1 text-muted-foreground">
          Name your price. Nearby nannies accept it or counter, and you choose.
        </p>

        <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_380px]">
          <div>
            <div className="h-[460px] overflow-hidden rounded-3xl border shadow-soft">
              <LeafletMap
                markers={markers}
                center={markers[0] ? [markers[0].lat, markers[0].lng] : HARARE}
                zoom={13}
                onPick={pick}
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground" role="status">
                {location
                  ? `${nannies.length} online ${nannies.length === 1 ? "nanny" : "nannies"} nearby (positions are approximate)`
                  : "Tap the map where care is needed."}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={useMyLocation}
                disabled={locating}
              >
                <LocateFixed className="h-4 w-4" />
                {locating ? "Finding you..." : "Use my location"}
              </Button>
            </div>
          </div>

          <form
            onSubmit={submit}
            className="h-fit space-y-4 rounded-3xl border bg-card p-5 shadow-soft"
          >
            <Field label="Neighbourhood" name="area" placeholder="Avondale" maxLength={120} />
            <Field
              label="Date"
              name="booking_date"
              type="date"
              defaultValue={today()}
              min={today()}
            />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Start" name="start_time" type="time" defaultValue={timeIn(30)} />
              <Field label="End" name="end_time" type="time" defaultValue={timeIn(270)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Children"
                name="children_count"
                type="number"
                min={1}
                max={12}
                defaultValue={1}
              />
              <Field
                label="Your price ($/hr)"
                name="offered_rate"
                type="number"
                min={1}
                max={1000}
                step="0.5"
                value={rate}
                onChange={(event) => setRate(event.target.value)}
              />
            </div>
            {suggestion?.suggested_rate && (
              <button
                type="button"
                className="text-sm text-primary hover:underline"
                onClick={() => setRate(suggestion.suggested_rate!)}
              >
                Typical rate: ${suggestion.suggested_rate}/hr. Use it
              </button>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="notes">Care notes (optional)</Label>
              <Textarea
                id="notes"
                name="notes"
                maxLength={1000}
                placeholder="Ages, allergies, instructions..."
              />
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={create.isPending}>
              {create.isPending ? "Sending..." : "Find a nanny"}
            </Button>
          </form>
        </div>

        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Your requests</h2>
          {isLoading && <p className="text-muted-foreground">Loading...</p>}
          {!isLoading && requests.length === 0 && (
            <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">
              No requests yet.
            </p>
          )}
          {requests.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
        </section>
      </div>
    </SiteLayout>
  );
}

function Field({
  label,
  name,
  ...props
}: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} required {...props} />
    </div>
  );
}

function RequestCard({ request }: { request: MyCareRequest }) {
  const accept = useAcceptOffer();
  const decline = useDeclineOffer();
  const cancel = useCancelCareRequest();
  const open = request.status === "open";
  const offers = request.offers.filter((offer) => offer.status === (open ? "pending" : "accepted"));
  const busy = accept.isPending || decline.isPending;

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      toast.success(success);
    } catch (error) {
      toast.error(apiErrorMessage(error, "That is no longer possible."));
    }
  };

  return (
    <article className="rounded-3xl border bg-card p-5 shadow-soft">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-semibold">
            {request.area} · ${request.offered_rate}/hr
          </p>
          <p className="text-sm text-muted-foreground">
            {request.booking_date} · {request.start_time.slice(0, 5)}–{request.end_time.slice(0, 5)}
            {open &&
              ` · open until ${new Date(request.expires_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
          </p>
        </div>
        <Badge variant={open ? "default" : "secondary"}>{request.status}</Badge>
        {open && (
          <Button
            size="sm"
            variant="outline"
            disabled={cancel.isPending}
            onClick={() => run(() => cancel.mutateAsync(request.id), "Request cancelled.")}
          >
            Cancel request
          </Button>
        )}
        {request.booking && (
          <Button asChild size="sm">
            <Link to="/track/$id" params={{ id: String(request.booking) }}>
              <Navigation className="h-4 w-4" /> Track nanny
            </Link>
          </Button>
        )}
      </div>

      {open && offers.length === 0 && (
        <p className="mt-3 text-sm text-muted-foreground">Waiting for offers...</p>
      )}
      <ul className="mt-3 space-y-2">
        {offers.map((offer) => (
          <li
            key={offer.id}
            className="flex flex-wrap items-center gap-3 rounded-2xl bg-muted/50 p-3"
          >
            <div className="min-w-0 flex-1">
              <Link
                to="/nanny/$id"
                params={{ id: String(offer.nanny) }}
                className="font-semibold hover:underline"
              >
                {offer.nanny_name}
              </Link>
              <p className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
                <Star className="h-3.5 w-3.5" />
                {offer.average_rating} ({offer.total_reviews}) · {offer.experience_years} yrs
                {offer.distance_km !== null && ` · about ${offer.distance_km} km away`}
              </p>
              {offer.message && <p className="text-sm">{offer.message}</p>}
            </div>
            <p className="text-lg font-bold">
              ${offer.rate}
              <span className="text-sm font-normal text-muted-foreground">/hr</span>
            </p>
            {open && (
              <>
                <Button
                  size="sm"
                  disabled={busy}
                  onClick={() =>
                    run(() => accept.mutateAsync(offer.id), `Booked ${offer.nanny_name}.`)
                  }
                >
                  <Check className="h-4 w-4" /> Accept
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy}
                  onClick={() => run(() => decline.mutateAsync(offer.id), "Offer declined.")}
                >
                  <X className="h-4 w-4" /> Decline
                </Button>
              </>
            )}
          </li>
        ))}
      </ul>
    </article>
  );
}
