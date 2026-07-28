import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Phone, MessageCircle, Navigation, Clock } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { getNanny } from "@/data/sample";
import { Button } from "@/components/ui/button";
import { LeafletMap, type MapMarker } from "@/components/LeafletMap";

export const Route = createFileRoute("/track/$id")({
  loader: ({ params }) => {
    const nanny = getNanny(params.id);
    if (!nanny) throw notFound();
    return { nanny };
  },
  component: TrackPage,
});

const PARENT: [number, number] = [-17.755, 31.09];

function haversine(a: [number, number], b: [number, number]) {
  const R = 6371;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos((a[0] * Math.PI) / 180) * Math.cos((b[0] * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function TrackPage() {
  const { nanny } = Route.useLoaderData();
  const [mounted, setMounted] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1 along route

  const start: [number, number] = [nanny.lat, nanny.lng];
  const current: [number, number] = [
    start[0] + (PARENT[0] - start[0]) * progress,
    start[1] + (PARENT[1] - start[1]) * progress,
  ];

  useEffect(() => {
    setMounted(true);
    const t = setInterval(() => setProgress((p) => Math.min(1, p + 0.04)), 800);
    return () => clearInterval(t);
  }, []);

  const distance = haversine(current, PARENT);
  const etaMin = Math.max(1, Math.round((distance / 25) * 60)); // ~25km/h city speed
  const arrived = progress >= 1;

  const markers: MapMarker[] = [
    { lat: current[0], lng: current[1], label: `${nanny.name} (nanny)`, kind: "nanny" },
    { lat: PARENT[0], lng: PARENT[1], label: "Your home", kind: "parent" },
  ];

  return (
    <SiteLayout hideFooter>
      <div className="mx-auto max-w-5xl px-4 py-6">
        <h1 className="text-2xl font-bold">Track your nanny</h1>
        <p className="mt-1 text-muted-foreground">Live location, just like ride-hailing.</p>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="h-[420px] overflow-hidden rounded-3xl border shadow-soft">
            {mounted && (
              <LeafletMap
                markers={markers}
                center={[(current[0] + PARENT[0]) / 2, (current[1] + PARENT[1]) / 2]}
                zoom={13}
                routeLine={[current, PARENT]}
              />
            )}
          </div>

          <aside className="space-y-4">
            <div className="rounded-3xl border bg-card p-5 shadow-soft">
              <div className="flex items-center gap-3">
                <img src={nanny.photo} alt={nanny.name} className="h-14 w-14 rounded-xl object-cover" />
                <div>
                  <p className="font-semibold">{nanny.name}</p>
                  <p className="text-sm text-muted-foreground">On the way to you</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Stat icon={Clock} label="ETA" value={arrived ? "Arrived" : `${etaMin} min`} />
                <Stat icon={Navigation} label="Distance" value={`${distance.toFixed(1)} km`} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button asChild variant="outline"><Link to="/messages"><MessageCircle className="h-4 w-4" /> Chat</Link></Button>
                <Button variant="outline"><Phone className="h-4 w-4" /> Call</Button>
              </div>
            </div>

            <div className={`rounded-3xl border p-5 shadow-soft ${arrived ? "bg-success/10" : "bg-card"}`}>
              <p className="font-semibold">{arrived ? "Your nanny has arrived! 🎉" : "Nanny en route"}</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-gradient-brand transition-all duration-700" style={{ width: `${progress * 100}%` }} />
              </div>
            </div>

            <Button asChild variant="destructive" className="w-full">
              <Link to="/dashboard">Emergency / Support</Link>
            </Button>
          </aside>
        </div>
      </div>
    </SiteLayout>
  );
}

function Stat({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-muted/50 p-3">
      <Icon className="mb-1 h-4 w-4 text-primary" />
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}
