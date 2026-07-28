import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Search,
  ShieldCheck,
  MapPin,
  CalendarCheck,
  Wallet,
  MessageCircle,
  Star,
  ArrowRight,
} from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { NannyCard } from "@/components/NannyCard";
import { useNannies } from "@/lib/marketplace";
import heroImg from "@/assets/hero-nanny.jpg";

export const Route = createFileRoute("/")({
  component: Landing,
});

const steps = [
  { icon: Search, title: "Search nearby", desc: "Filter verified nannies by location, price, skills and rating." },
  { icon: CalendarCheck, title: "Book in seconds", desc: "Pick a date, time and duration. Confirm instantly." },
  { icon: MapPin, title: "Track arrival", desc: "Follow your nanny live on the map, just like ride-hailing." },
  { icon: Wallet, title: "Pay securely", desc: "EcoCash, bank transfer or mobile money — your choice." },
];

const trust = [
  { icon: ShieldCheck, title: "ID & document verified", desc: "Every nanny passes identity and document checks." },
  { icon: Star, title: "Real parent reviews", desc: "Transparent ratings from families like yours." },
  { icon: MessageCircle, title: "In-app chat", desc: "Message your nanny before and during every booking." },
];

function Landing() {
  const { data: nannies = [], isLoading } = useNannies();
  return (
    <SiteLayout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-soft">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 text-sm font-medium shadow-soft">
              <ShieldCheck className="h-4 w-4 text-primary" /> Verified & trusted childcare
            </span>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Trusted nannies, <span className="text-gradient-brand">on demand.</span>
            </h1>
            <p className="max-w-md text-lg text-muted-foreground">
              Nanny Go connects you with verified, background-checked nannies nearby. Search, book,
              track and pay — all in one app.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="text-base">
                <Link to="/discover">
                  <Search className="h-5 w-5" /> Find a nanny
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="text-base">
                <Link to="/auth" search={{ mode: "register" }}>
                  Become a nanny <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
            </div>
            <div className="flex items-center gap-6 pt-2 text-sm text-muted-foreground">
              <div><span className="text-xl font-bold text-foreground">2,400+</span> families</div>
              <div><span className="text-xl font-bold text-foreground">800+</span> verified nannies</div>
              <div className="flex items-center gap-1"><Star className="h-4 w-4 fill-warning text-warning" /><span className="text-xl font-bold text-foreground">4.9</span></div>
            </div>
          </div>
          <div className="relative">
            <img
              src={heroImg}
              alt="Nanny playing with happy children"
              width={1600}
              height={1200}
              className="w-full rounded-3xl object-cover shadow-card"
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold tracking-tight">How Nanny Go works</h2>
          <p className="mt-2 text-muted-foreground">Childcare booking, reimagined like ride-hailing.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <div key={s.title} className="rounded-2xl border bg-card p-6 shadow-soft">
              <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-gradient-brand text-primary-foreground">
                <s.icon className="h-5 w-5" />
              </div>
              <div className="mb-1 text-sm font-semibold text-primary">Step {i + 1}</div>
              <h3 className="font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured nannies */}
      <section className="bg-muted/40 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Top-rated nannies near you</h2>
              <p className="mt-2 text-muted-foreground">Hand-picked, verified and loved by parents.</p>
            </div>
            <Button asChild variant="outline" className="hidden sm:inline-flex">
              <Link to="/discover">See all <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {isLoading && <p className="text-muted-foreground">Loading verified nannies...</p>}
            {!isLoading && nannies.length === 0 && (
              <p className="text-muted-foreground">Verified nanny profiles will appear here as they are approved.</p>
            )}
            {nannies.slice(0, 3).map((n) => (
              <NannyCard key={n.id} nanny={n} />
            ))}
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-5 md:grid-cols-3">
          {trust.map((t) => (
            <div key={t.title} className="flex gap-4 rounded-2xl border bg-card p-6 shadow-soft">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground">
                <t.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold">{t.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{t.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="overflow-hidden rounded-3xl bg-gradient-brand px-6 py-14 text-center text-primary-foreground shadow-card">
          <h2 className="text-3xl font-bold">Ready to find the perfect nanny?</h2>
          <p className="mx-auto mt-3 max-w-lg opacity-90">
            Join thousands of parents who trust Nanny Go for safe, reliable childcare.
          </p>
          <Button asChild size="lg" variant="secondary" className="mt-6 text-base">
            <Link to="/discover">Get started free</Link>
          </Button>
        </div>
      </section>
    </SiteLayout>
  );
}
