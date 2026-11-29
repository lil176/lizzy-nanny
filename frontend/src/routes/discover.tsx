import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { SlidersHorizontal, Search, Map as MapIcon, List } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { NannyCard } from "@/components/NannyCard";
import { useNannies, useSkills } from "@/lib/marketplace";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/discover")({
  component: Discover,
});

function Discover() {
  const [query, setQuery] = useState("");
  const [maxRate, setMaxRate] = useState<number | null>(null);
  const [minExp, setMinExp] = useState(0);
  const [minRating, setMinRating] = useState("0");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [skills, setSkills] = useState<string[]>([]);
  const [view, setView] = useState<"list" | "map">("list");
  const { data: nannies = [], isLoading, isError } = useNannies();
  const { data: skillCatalog = [] } = useSkills();
  const rateCeiling = Math.max(15, ...nannies.map((n) => Math.ceil(n.hourlyRate)));

  const toggleSkill = (s: string) =>
    setSkills((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const results = useMemo(() => {
    return nannies.filter((n) => {
      if (query && !`${n.name} ${n.serviceArea} ${n.skills.join(" ")} ${n.languages.join(" ")}`.toLowerCase().includes(query.toLowerCase())) return false;
      if (maxRate !== null && n.hourlyRate > maxRate) return false;
      if (n.experienceYears < minExp) return false;
      if (n.rating < Number(minRating)) return false;
      if (availableOnly && n.availability !== "available") return false;
      if (skills.length && !skills.every((s) => n.skills.includes(s))) return false;
      return true;
    });
  }, [nannies, query, maxRate, minExp, minRating, availableOnly, skills]);

  const filters = (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Max hourly rate: {maxRate === null ? "Any" : `$${maxRate}`}</Label>
        <Slider value={[maxRate ?? rateCeiling]} onValueChange={(v) => setMaxRate(v[0] >= rateCeiling ? null : v[0])} min={5} max={rateCeiling} step={1} />
      </div>
      <div className="space-y-2">
        <Label>Min experience: {minExp} yrs</Label>
        <Slider value={[minExp]} onValueChange={(v) => setMinExp(v[0])} min={0} max={15} step={1} />
      </div>
      <div className="space-y-2">
        <Label>Minimum rating</Label>
        <Select value={minRating} onValueChange={setMinRating}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="0">Any rating</SelectItem>
            <SelectItem value="4">4.0+</SelectItem>
            <SelectItem value="4.5">4.5+</SelectItem>
            <SelectItem value="4.8">4.8+</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center justify-between rounded-lg border p-3">
        <Label htmlFor="avail" className="cursor-pointer">Available now only</Label>
        <Switch id="avail" checked={availableOnly} onCheckedChange={setAvailableOnly} />
      </div>
      <div className="space-y-2">
        <Label>Skills</Label>
        <div className="flex flex-wrap gap-1.5">
          {skillCatalog.map(({ id, name: s }) => (
            <button key={id} type="button" onClick={() => toggleSkill(s)}>
              <Badge variant={skills.includes(s) ? "default" : "outline"} className="cursor-pointer font-medium">
                {s}
              </Badge>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Find a nanny</h1>
            <p className="mt-1 text-muted-foreground">{results.length} verified nannies in the marketplace</p>
          </div>
          <div className="flex rounded-full border bg-card p-1 shadow-soft">
            <button
              type="button"
              onClick={() => setView("list")}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${view === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              <List className="h-4 w-4" /> List
            </button>
            <button
              type="button"
              onClick={() => setView("map")}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${view === "map" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              <MapIcon className="h-4 w-4" /> Map
            </button>
          </div>
        </div>

        <div className="relative mb-6">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name, area, skill or language..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-20 rounded-2xl border bg-card p-5 shadow-soft">
              <h2 className="mb-4 flex items-center gap-2 font-semibold">
                <SlidersHorizontal className="h-4 w-4" /> Filters
              </h2>
              {filters}
            </div>
          </aside>

          <div className="lg:hidden">
            <details className="rounded-2xl border bg-card p-5 shadow-soft">
              <summary className="flex cursor-pointer items-center gap-2 font-semibold">
                <SlidersHorizontal className="h-4 w-4" /> Filters
              </summary>
              <div className="mt-4">{filters}</div>
            </details>
          </div>

          <div>
            {isLoading ? (
              <div className="rounded-2xl border p-12 text-center text-muted-foreground">Loading verified nannies...</div>
            ) : isError ? (
              <div className="rounded-2xl border border-destructive/30 p-12 text-center text-destructive">
                We could not load nannies. Check that the Django API is running and try again.
              </div>
            ) : view === "map" ? (
              <div className="grid h-[480px] place-items-center rounded-3xl border bg-gradient-soft p-8 text-center shadow-card">
                <div className="max-w-md">
                  <MapIcon className="mx-auto mb-4 h-10 w-10 text-primary" />
                  <h2 className="text-xl font-semibold">Privacy-safe map search is coming later</h2>
                  <p className="mt-2 text-muted-foreground">
                    Service areas are now searchable in the list. Exact nanny coordinates remain private while coarse distance and map behavior are designed.
                  </p>
                  <Button className="mt-5" variant="outline" onClick={() => setView("list")}>View verified nannies</Button>
                </div>
              </div>
            ) : results.length === 0 ? (
              <div className="rounded-2xl border border-dashed p-12 text-center text-muted-foreground">
                No nannies match your filters. Try widening your search.
                <div className="mt-4">
                  <Button variant="outline" onClick={() => { setMaxRate(null); setMinExp(0); setMinRating("0"); setAvailableOnly(false); setSkills([]); setQuery(""); }}>
                    Reset filters
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {results.map((n) => (
                  <NannyCard key={n.id} nanny={n} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
