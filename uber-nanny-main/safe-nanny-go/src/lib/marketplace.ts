import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "./api";

export interface CatalogItem {
  id: number;
  name: string;
  created_at: string;
}

export interface AvailabilityEntry {
  id: number;
  day_of_week: string;
  start_time: string | null;
  end_time: string | null;
  is_available: boolean;
}

export interface PublicQualification {
  id: number;
  title: string;
  issuer: string;
  issued_on: string;
  expires_on: string | null;
}

export interface PublicNanny {
  id: number;
  first_name: string;
  last_name: string;
  profile_photo: string | null;
  bio: string;
  age_range: string | null;
  service_area: string;
  experience_years: number;
  hourly_rate: string;
  availability_status: "available" | "limited" | "unavailable";
  average_rating: string;
  total_reviews: number;
  skills: CatalogItem[];
  languages: CatalogItem[];
  availability: AvailabilityEntry[];
  qualifications: PublicQualification[];
}

export interface MarketplaceNanny {
  id: string;
  name: string;
  photo: string | null;
  ageRange: string | null;
  serviceArea: string;
  experienceYears: number;
  hourlyRate: number;
  skills: string[];
  languages: string[];
  rating: number;
  reviewCount: number;
  verification: "verified";
  availability: "available" | "busy" | "offline";
  availabilitySchedule: AvailabilityEntry[];
  bio: string;
  qualifications: PublicQualification[];
}

export function adaptNanny(nanny: PublicNanny): MarketplaceNanny {
  return {
    id: String(nanny.id),
    name: `${nanny.first_name} ${nanny.last_name}`.trim(),
    photo: nanny.profile_photo,
    ageRange: nanny.age_range,
    serviceArea: nanny.service_area,
    experienceYears: nanny.experience_years,
    hourlyRate: Number(nanny.hourly_rate),
    skills: nanny.skills.map((skill) => skill.name),
    languages: nanny.languages.map((language) => language.name),
    rating: Number(nanny.average_rating),
    reviewCount: nanny.total_reviews,
    verification: "verified",
    availability:
      nanny.availability_status === "available"
        ? "available"
        : nanny.availability_status === "limited"
          ? "busy"
          : "offline",
    availabilitySchedule: nanny.availability || [],
    bio: nanny.bio,
    qualifications: nanny.qualifications || [],
  };
}

export function useNannies() {
  return useQuery({
    queryKey: ["public-nannies", "v2"],
    queryFn: () => apiRequest<PublicNanny[]>("/api/profiles/nannies/"),
    select: (items) => items.map(adaptNanny),
  });
}

export function useNanny(id: string) {
  return useQuery({
    queryKey: ["public-nanny", id],
    queryFn: () => apiRequest<PublicNanny>(`/api/profiles/nannies/${id}/`),
    select: adaptNanny,
    retry: false,
  });
}

export function useSkills() {
  return useQuery({
    queryKey: ["skills"],
    queryFn: () => apiRequest<CatalogItem[]>("/api/profiles/skills/"),
  });
}

export function useLanguages() {
  return useQuery({
    queryKey: ["languages"],
    queryFn: () => apiRequest<CatalogItem[]>("/api/profiles/languages/"),
  });
}
