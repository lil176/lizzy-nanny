// Sample data for Nanny Go marketplace.
// Replace with Lovable Cloud queries once the backend is wired up.

export type VerificationStatus = "verified" | "pending" | "unverified";
export type AvailabilityStatus = "available" | "busy" | "offline";
export type BookingStatus = "pending" | "accepted" | "in_progress" | "completed" | "cancelled";
export type PaymentMethod = "ecocash" | "bank" | "mobile_money";
export type PaymentStatus = "paid" | "pending" | "failed";

export interface Nanny {
  id: string;
  name: string;
  age: number;
  photo: string;
  location: string;
  lat: number;
  lng: number;
  experienceYears: number;
  hourlyRate: number; // USD
  skills: string[];
  languages: string[];
  rating: number;
  reviewCount: number;
  verification: VerificationStatus;
  availability: AvailabilityStatus;
  bio: string;
  certificates: string[];
}

export interface Review {
  id: string;
  nannyId: string;
  parentName: string;
  parentPhoto: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Booking {
  id: string;
  nannyId: string;
  nannyName: string;
  nannyPhoto: string;
  date: string;
  time: string;
  durationHours: number;
  address: string;
  status: BookingStatus;
  price: number;
}

export interface Transaction {
  id: string;
  bookingId: string;
  nannyName: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  date: string;
}

export const ALL_SKILLS = [
  "Newborn care",
  "Toddler care",
  "Homework help",
  "Cooking",
  "First aid",
  "Special needs",
  "Overnight care",
  "Light housekeeping",
  "Swimming",
  "Music & arts",
];

export const nannies: Nanny[] = [
  {
    id: "n1",
    name: "Tariro Moyo",
    age: 29,
    photo: "https://i.pravatar.cc/400?img=45",
    location: "Borrowdale, Harare",
    lat: -17.755,
    lng: 31.09,
    experienceYears: 7,
    hourlyRate: 8,
    skills: ["Newborn care", "First aid", "Cooking"],
    languages: ["English", "Shona"],
    rating: 4.9,
    reviewCount: 128,
    verification: "verified",
    availability: "available",
    bio: "Warm, patient and CPR-certified nanny with 7 years caring for newborns and toddlers. I treat every child like my own.",
    certificates: ["Pediatric First Aid", "Early Childhood Development Diploma"],
  },
  {
    id: "n2",
    name: "Chipo Ncube",
    age: 34,
    photo: "https://i.pravatar.cc/400?img=32",
    location: "Avondale, Harare",
    lat: -17.8,
    lng: 31.03,
    experienceYears: 12,
    hourlyRate: 12,
    skills: ["Special needs", "Homework help", "First aid"],
    languages: ["English", "Ndebele", "Shona"],
    rating: 5.0,
    reviewCount: 210,
    verification: "verified",
    availability: "busy",
    bio: "Experienced special-needs caregiver and former preschool teacher. Structured, calm and endlessly patient.",
    certificates: ["Special Needs Care Certificate", "First Aid Level 3"],
  },
  {
    id: "n3",
    name: "Rudo Chikafu",
    age: 25,
    photo: "https://i.pravatar.cc/400?img=20",
    location: "Mount Pleasant, Harare",
    lat: -17.77,
    lng: 31.05,
    experienceYears: 4,
    hourlyRate: 6,
    skills: ["Toddler care", "Music & arts", "Swimming"],
    languages: ["English", "Shona"],
    rating: 4.7,
    reviewCount: 64,
    verification: "verified",
    availability: "available",
    bio: "Energetic, fun-loving nanny who keeps kids active, creative and happy. Great with playful toddlers.",
    certificates: ["Lifeguard Certification"],
  },
  {
    id: "n4",
    name: "Nyasha Dube",
    age: 31,
    photo: "https://i.pravatar.cc/400?img=16",
    location: "Highlands, Harare",
    lat: -17.79,
    lng: 31.1,
    experienceYears: 9,
    hourlyRate: 10,
    skills: ["Overnight care", "Cooking", "Light housekeeping"],
    languages: ["English", "Shona"],
    rating: 4.8,
    reviewCount: 97,
    verification: "pending",
    availability: "offline",
    bio: "Reliable live-in and overnight nanny. Home-cooked meals, tidy home and gentle bedtime routines.",
    certificates: ["Home Management Certificate"],
  },
  {
    id: "n5",
    name: "Fadzai Mariga",
    age: 27,
    photo: "https://i.pravatar.cc/400?img=49",
    location: "Greendale, Harare",
    lat: -17.81,
    lng: 31.13,
    experienceYears: 5,
    hourlyRate: 7,
    skills: ["Homework help", "Toddler care", "Music & arts"],
    languages: ["English", "Shona", "Portuguese"],
    rating: 4.6,
    reviewCount: 52,
    verification: "verified",
    availability: "available",
    bio: "Trilingual nanny and tutor. I make learning fun and help kids build confidence at home.",
    certificates: ["Montessori Foundation Course"],
  },
  {
    id: "n6",
    name: "Precious Sibanda",
    age: 38,
    photo: "https://i.pravatar.cc/400?img=41",
    location: "Newlands, Harare",
    lat: -17.8,
    lng: 31.07,
    experienceYears: 15,
    hourlyRate: 14,
    skills: ["Newborn care", "Overnight care", "First aid", "Cooking"],
    languages: ["English", "Shona", "Ndebele"],
    rating: 5.0,
    reviewCount: 305,
    verification: "verified",
    availability: "available",
    bio: "Senior nanny and maternity nurse with 15 years' experience. Trusted by families across Harare.",
    certificates: ["Maternity Nurse Certification", "Advanced First Aid"],
  },
];

export const reviews: Review[] = [
  { id: "r1", nannyId: "n1", parentName: "Anna M.", parentPhoto: "https://i.pravatar.cc/100?img=5", rating: 5, comment: "Tariro was amazing with our newborn. Punctual, calm and so caring.", date: "2 weeks ago" },
  { id: "r2", nannyId: "n1", parentName: "David K.", parentPhoto: "https://i.pravatar.cc/100?img=12", rating: 5, comment: "We felt completely safe leaving our baby with her. Highly recommend!", date: "1 month ago" },
  { id: "r3", nannyId: "n2", parentName: "Grace T.", parentPhoto: "https://i.pravatar.cc/100?img=9", rating: 5, comment: "Chipo is incredible with our son who has autism. A true professional.", date: "3 weeks ago" },
  { id: "r4", nannyId: "n3", parentName: "Sarah P.", parentPhoto: "https://i.pravatar.cc/100?img=25", rating: 4, comment: "Fun and energetic — my toddler adores her.", date: "1 week ago" },
];

export const parentBookings: Booking[] = [
  { id: "b1", nannyId: "n1", nannyName: "Tariro Moyo", nannyPhoto: "https://i.pravatar.cc/400?img=45", date: "2026-07-15", time: "09:00", durationHours: 6, address: "12 Whitwell Rd, Borrowdale", status: "accepted", price: 48 },
  { id: "b2", nannyId: "n6", nannyName: "Precious Sibanda", nannyPhoto: "https://i.pravatar.cc/400?img=41", date: "2026-07-20", time: "18:00", durationHours: 4, address: "12 Whitwell Rd, Borrowdale", status: "pending", price: 56 },
  { id: "b3", nannyId: "n3", nannyName: "Rudo Chikafu", nannyPhoto: "https://i.pravatar.cc/400?img=20", date: "2026-06-28", time: "10:00", durationHours: 5, address: "12 Whitwell Rd, Borrowdale", status: "completed", price: 30 },
];

export const nannyRequests: Booking[] = [
  { id: "b1", nannyId: "n1", nannyName: "Anna M.", nannyPhoto: "https://i.pravatar.cc/400?img=5", date: "2026-07-15", time: "09:00", durationHours: 6, address: "12 Whitwell Rd, Borrowdale", status: "pending", price: 48 },
  { id: "b4", nannyId: "n1", nannyName: "James O.", nannyPhoto: "https://i.pravatar.cc/400?img=13", date: "2026-07-18", time: "14:00", durationHours: 3, address: "5 Enterprise Rd, Highlands", status: "pending", price: 24 },
];

export const transactions: Transaction[] = [
  { id: "t1", bookingId: "b3", nannyName: "Rudo Chikafu", amount: 30, method: "ecocash", status: "paid", date: "2026-06-28" },
  { id: "t2", bookingId: "b1", nannyName: "Tariro Moyo", amount: 48, method: "bank", status: "pending", date: "2026-07-10" },
  { id: "t3", bookingId: "b2", nannyName: "Precious Sibanda", amount: 56, method: "mobile_money", status: "pending", date: "2026-07-12" },
];

export function getNanny(id: string) {
  return nannies.find((n) => n.id === id);
}

export function getReviewsFor(id: string) {
  return reviews.filter((r) => r.nannyId === id);
}
