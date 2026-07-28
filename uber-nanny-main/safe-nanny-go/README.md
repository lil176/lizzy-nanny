# Nanny Go 🛡️

On-demand childcare marketplace connecting parents with verified, trusted nannies.
Search, book, track and pay for childcare — reimagined like ride-hailing.

## Tech stack (this build)

- **React 19 + TanStack Start** (full-stack, SSR-ready) — file-based routing in `src/routes/`
- **Tailwind CSS v4** with a semantic design system in `src/styles.css` (Poppins, purple/blue + soft pink)
- **shadcn/ui** components
- **Leaflet + OpenStreetMap** for live map tracking
- **Lovable Cloud** (managed PostgreSQL, auth, storage, server functions) — for the backend milestone

> Note: The original brief specified Next.js/Django/PostgreSQL. This project runs on the equivalent
> full-stack Lovable stack (TanStack Start + Lovable Cloud), which provides the same capabilities —
> JWT-style auth, PostgreSQL, cloud storage and server APIs — with zero infrastructure setup.

## Run locally

```bash
bun install      # or npm install
bun dev          # starts the dev server on http://localhost:8080
```

Build for production:

```bash
bun run build
```

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/auth?mode=login\|register` | Login / register with role selection (Parent / Nanny) |
| `/discover` | Nanny discovery with filters (price, experience, rating, availability, skills) |
| `/nanny/$id` | Nanny profile (skills, certificates, reviews) |
| `/book/$id` | 4-step booking flow (date/time → duration → address → confirm) |
| `/payment/$id` | Payment (EcoCash, Mobile Money, Bank) |
| `/track/$id` | Live map tracking simulation |
| `/dashboard` | Parent dashboard (bookings, favourites, payments) |
| `/nanny-dashboard` | Nanny dashboard (requests, earnings, availability, reviews) |
| `/admin` | Admin dashboard (verifications, users, bookings, payments, reports) |
| `/messages` | Real-time-style chat |

## Sample data

All screens are driven by sample data in `src/data/sample.ts`. Replace these with Lovable Cloud
queries when wiring the backend.

## Roadmap to production (next milestones)

1. **Enable Lovable Cloud** — database + auth + storage.
2. **Schema & RLS** — `profiles`, `user_roles`, `nanny_profiles`, `bookings`, `payments`, `reviews`, `messages`.
3. **Auth** — email/password + Google, role-based routing, protected routes, forgot password.
4. **File uploads** — ID documents, certificates and profile photos to Cloud storage.
5. **Real chat** — Supabase Realtime channels per booking.
6. **Payments** — integrate a Zimbabwe payment gateway (Paynow / EcoCash API).
