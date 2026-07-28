import { Link } from "@tanstack/react-router";
import { Briefcase, MapPin, UserRound } from "lucide-react";
import type { MarketplaceNanny } from "@/lib/marketplace";
import { StarRating } from "./StarRating";
import { AvailabilityDot, VerificationBadge } from "./Badges";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function NannyCard({ nanny }: { nanny: MarketplaceNanny }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-soft transition-all hover:-translate-y-1 hover:shadow-card">
      <div className="relative">
        {nanny.photo ? (
          <img src={nanny.photo} alt={`${nanny.name}, nanny`} loading="lazy" className="h-52 w-full object-cover" />
        ) : (
          <div className="grid h-52 place-items-center bg-gradient-soft">
            <UserRound className="h-16 w-16 text-primary/45" />
          </div>
        )}
        <div className="absolute left-3 top-3">
          <VerificationBadge status={nanny.verification} />
        </div>
        <div className="absolute right-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-sm font-bold shadow-soft">
          ${nanny.hourlyRate}
          <span className="text-xs font-normal text-muted-foreground">/hr</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-semibold">{nanny.name}</h3>
            <p className="flex items-center gap-1 truncate text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0" /> {nanny.serviceArea || "Service area not listed"}
            </p>
          </div>
          <StarRating rating={nanny.rating} count={nanny.reviewCount} />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {nanny.skills.slice(0, 3).map((s) => (
            <Badge key={s} variant="secondary" className="font-medium">
              {s}
            </Badge>
          ))}
        </div>

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Briefcase className="h-3.5 w-3.5" /> {nanny.experienceYears} yrs exp
          </span>
          {nanny.ageRange && <span>{nanny.ageRange} yrs</span>}
          <AvailabilityDot status={nanny.availability} />
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-1">
          <Button asChild variant="outline" size="sm">
            <Link to="/nanny/$id" params={{ id: nanny.id }}>
              View profile
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/book/$id" params={{ id: nanny.id }}>Book now</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
