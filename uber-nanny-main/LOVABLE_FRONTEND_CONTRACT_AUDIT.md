# Lovable Frontend Contract Audit

Read-only audit of `safe-nanny-go` against `BACKEND_API_REFERENCE.md` and `FRONTEND_INTEGRATION_PLAN.md`, performed 2026-07-24. No frontend or backend implementation was changed.

## Executive summary

`safe-nanny-go` is a polished React 19 + TypeScript + TanStack Start prototype using file-based routes, TanStack Query, Tailwind CSS 4, shadcn/Radix components, and Leaflet. It is not connected to Django:

- every business screen reads from `src/data/sample.ts` or local component state;
- there is no API base URL, API client, DTO layer, query/mutation hook, auth context, token persistence, refresh logic, logout, current-user load, route guard, or role/staff guard;
- there are no verification/profile upload forms;
- all protected pages are publicly navigable;
- the README still proposes Lovable Cloud/Supabase-style services rather than the existing Django REST API.

The existing visual structure is reusable. Integration should add a typed API/auth layer and replace sample imports route by route, not rewrite the UI framework.

The frontend’s location, age display, certificates, reviews, payments, chat, tracking, favourites, and reporting experiences are intentional product scope. Their absence from the current Django API is a roadmap gap, not a reason to permanently remove or simplify the designs.

### Classification used in this audit

Every frontend/backend comparison uses one or more of these classifications:

1. **Backend ready now** — the required model/API exists.
2. **Immediate integration requirement** — required to connect an existing backend capability safely.
3. **Planned future backend capability** — intended product scope requiring later backend design and implementation.
4. **Frontend currently backed by mock/static data** — the screen exists but is not durable or authoritative.
5. **Product decision still required** — requirements or security/business rules must be agreed before implementation.

## Frontend inventory

### Runtime and configuration

- React `19.2`, TypeScript `5.8`, Vite `8`, TanStack Start/Router/Query, SSR-ready file routes.
- Tailwind CSS 4 with Radix/shadcn UI components.
- No Axios dependency; native `fetch` is suitable unless the team deliberately adds Axios.
- Vite configuration delegates host/port and `VITE_*` injection to `@lovable.dev/vite-tanstack-config`.
- README says local port `8080`; backend documentation had anticipated standard Vite port `5173`. The actual dev origin must be observed/confirmed before changing Django CORS.
- No `.env.example` or `VITE_API_BASE_URL` usage exists.
- No test script or frontend test files were found.
- `src/routeTree.gen.ts` is generated and should not be hand-edited.

### Route inventory

| Route | Current data/behavior | Backend readiness | Contract result |
|---|---|---|---|
| `/` | Static claims and first three sample nannies | Public nanny list exists | **1, 2, 3, 4:** featured nanny integration is immediate; reviews/chat/tracking/payments remain planned product capabilities; counts remain mock until analytics exist. |
| `/auth?mode=login\|register` | Required HTML fields, fake toast, role-state redirect | Register/login/me/refresh exist | Partly compatible; form and auth lifecycle mismatch. |
| `/discover` | Client-side sample filtering and Leaflet markers | Public list supports skill, language, availability status, minimum rating and maximum rate | **1, 2, 3, 4, 5:** basic list is ready; DTO/enums/catalogs are immediate; location/text/experience/multi-skill search is planned and needs product rules. |
| `/nanny/$id` | Sample nanny, certificates, reviews, save/report/message actions | Public nanny detail exists | **1, 2, 3, 4, 5:** base profile is ready; age policy, certificates, reviews, favourites, reporting and chat are planned. |
| `/book/$id` | Four-step local form, local price/fee, simulated tracking, then payment | Booking creation exists | **1, 2, 3, 4, 5:** booking integration is immediate; address/pricing rules need decisions; payment/tracking are planned. |
| `/dashboard` | Sample bookings, favourites, payments and hardcoded counters/name | Role-scoped booking list exists | **1, 2, 3, 4:** bookings/auth are immediate; favourites, payments, messages, reviews and reporting are planned and currently mocked. |
| `/nanny-dashboard` | Local booking accept/reject, availability toggle/display, earnings/reviews | Booking actions and availability CRUD exist | **1, 2, 3, 4:** bookings/availability are ready; earnings and reviews are planned reporting/review phases. |
| `/admin` | Sample verification/users/bookings/payments/reports; fake actions | Verification queue/actions and staff booking list exist | **1, 2, 3, 4, 5:** verification/bookings are ready; staff capability is immediate; analytics, payment and report management are planned. |
| `/messages` | Local in-memory chat | None | **3, 4, 5:** intentional future chat experience; relationship, retention and realtime rules required. |
| `/payment/$id` | Simulated EcoCash/mobile/bank payment | None | **3, 4, 5:** intentional future payment experience; commercial/provider rules required. |
| `/track/$id` | Timer-based simulated movement using public sample coordinates | None | **3, 4, 5:** intentional future active-booking tracking experience; consent, time window and location rules required. |
| `/sitemap.xml` | Server handler with empty base URL | Independent | Needs deployment base URL; should not list protected routes. |

## Authentication and form mismatches

### Registration

Frontend fields:

```text
name, phone, email, password, selected role
```

Backend requires:

```text
first_name, last_name, phone_number, email, password,
password_confirmation, role
```

Mismatches:

- `name` must be replaced by explicit first/last names or split with an agreed rule.
- `phone` must map to `phone_number`.
- Password confirmation is missing.
- Frontend only offers `parent` and `nanny`, which is correct for public UX; backend also accepts `admin`, which is unsafe.
- Frontend only uses native `required`; it does not surface Django password rules or field/non-field API errors.
- Submit does not call the API or retain the returned user.
- After registration, backend returns a user but no tokens. The frontend must either send the user to login or the backend contract must deliberately change to return tokens. Do not assume registration authenticates.

Decision: public registration should accept only `parent` and `nanny`. Prefer fixing this server-side as well as hiding admin in the UI.

### Login

- The form has email/password, matching login input.
- Current submit redirects using local `role` state. In login mode that state always defaults to `parent`, so a real nanny would currently be sent to the parent dashboard.
- Redirect must use `response.user.role`.
- No access/refresh token storage, current-user boot, refresh, 401 retry, loading state, logout, or error rendering exists.
- “Forgot password?” links back to the same login route; the backend has no password-reset endpoint.

### Current user and staff capability

Backend `/api/auth/me/` returns role but not `is_staff`. The admin API requires `is_staff`, not merely `role === "admin"`.

Decision options:

1. Recommended: expose a read-only `is_staff` or narrower `can_review_verifications` capability in the current-user response.
2. Define and enforce that every `admin` role is staff, then align backend permissions and provisioning.
3. Probe an admin endpoint and treat `403` as no capability; workable but poor navigation UX.

Do not render or guard `/admin` using `role === "admin"` alone while the backend distinguishes the two.

### JWT storage

No storage is currently used. The app is SSR-capable, so direct browser-only localStorage access also creates hydration/session limitations.

Decision options:

- Best security requires a backend/BFF cookie design that does not currently exist.
- With the current Django Bearer contract, a pragmatic first integration can keep the access token in memory and persist the refresh token in browser storage, accepting XSS exposure and documenting it.
- Persisting both tokens in localStorage is simplest but has the largest XSS blast radius.
- sessionStorage limits persistence to the tab but does not solve XSS.

Whichever approach is chosen, implement single-flight refresh, one retry only, logout as local token clearing, and never access browser storage during SSR without a client guard. No claim of server-side revocation should be made because blacklist/logout endpoints do not exist.

## Data contract mismatches

### Nanny

| Frontend `Nanny` | Backend public nanny | Result |
|---|---|---|
| `id: string` with IDs like `n1` | `id: integer` | Change route/component types to numeric/stringified numeric IDs; remove prefixed mock assumption. |
| `name` | `first_name`, `last_name` | Adapter may derive display name. |
| `age` | absent | Planned: store private `date_of_birth`, calculate age server-side, and expose only an approved age or age range publicly. Never store a manually maintained age. |
| `photo` | `profile_photo` | Rename/map; handle null and relative/absolute media URL. |
| `location`, `lat`, `lng` | public response omits all three | Map/search-by-area cannot work. Decide privacy-safe location contract; exact coordinates should not be public by default. |
| `experienceYears` | `experience_years` | Straight mapping. |
| `hourlyRate: number` | `hourly_rate: decimal string` | Parse only for calculation/display or keep money as decimal string; avoid floating-point payment calculations. |
| `skills: string[]` | objects `{id,name,created_at}` | Components should use names; filters must send IDs. |
| `languages: string[]` | objects | Adapter/component change. |
| `rating` | `average_rating` decimal string | Map/parse for display. |
| `reviewCount` | `total_reviews` | Map, but backend values are placeholders. |
| `verification: verified/pending/unverified` | public endpoint only includes verified users and exposes no verification field | Public cards can safely show verified because inclusion is gated, but should not expect pending/unverified public records. |
| `availability: available/busy/offline` | `availability_status: available/limited/unavailable` | Enum translation or UI labels must align. |
| `bio` | `bio` | Compatible. |
| `certificates` | absent | Planned separate qualification contract; keep the UI as mock/coming-soon until implemented. Identity verification documents must never be repurposed as certificates. |

The sample discovery list includes a pending nanny, but the backend intentionally returns verified nannies only.

### Public availability

The booking UI needs valid day/time slots, but `/api/profiles/nannies/{id}/` does not return weekly availability. `availability_status` alone is insufficient to prevent invalid booking choices.

Decision:

- Recommended: expose a privacy-safe read-only weekly availability array on public nanny detail, matching `day_of_week`, `start_time`, `end_time`, `is_available`.
- Alternative: add a dedicated public availability endpoint.
- Do not expose the nanny’s private coordinates with this change.

Until this exists, the frontend can submit arbitrary date/time and must rely on a backend `400`, which is a poor booking experience.

### Skills and languages

`ALL_SKILLS` is a hardcoded title-cased string list. Backend filters/writes require database IDs and there are no catalog endpoints.

Decision:

- Recommended: add public read-only `/api/profiles/skills/` and `/api/profiles/languages/` endpoints.
- Alternatively, maintain an explicitly seeded, versioned catalog with stable IDs shared by both repositories.
- Do not match records by display text/capitalization.

Discovery currently implements all-selected-skills (AND); repeated backend `skill` parameters are not supported by the current view and a single filter represents one skill ID. Decide whether multi-skill filtering is AND or OR and make the backend contract explicit.

### Booking

Frontend draft:

```text
nannyId, date, start time, duration, address, notes,
locally calculated subtotal, 10% service fee, grand total
```

Backend create request:

```json
{
  "nanny": 123,
  "booking_date": "2026-07-25",
  "start_time": "09:00",
  "end_time": "13:00",
  "parent_notes": "..."
}
```

Mismatches:

- Frontend must derive and send `end_time`; duration itself is not accepted.
- Frontend address is not accepted or stored on Booking. The backend owns a parent profile address, but booking history needs an immutable service-address decision.
- Backend calculates `hourly_rate`, `estimated_hours`, and `estimated_total`; frontend must use the `201` response as authoritative.
- Backend has no 10% service fee. The UI must remove it or a pricing/payment contract must be designed.
- Current UI simulates tracking before a booking has been created.
- Current flow creates no booking, then routes by nanny ID to payment/tracking. Those routes should use the created booking ID if they remain.
- Backend only checks accepted/in-progress overlap; pending requests can overlap until acceptance.
- Frontend `Booking` omits `end_time`, transition timestamps, parent/nanny nested summaries, notes separation, and `rejected` status.
- Frontend `Booking` contains `address`, `nannyPhoto`, and scalar price that are absent or differently shaped.

Recommended non-payment flow now: collect valid date/start/end/notes, submit booking, show pending booking confirmation/detail, and expose parent cancel. Payment/tracking CTAs should remain disabled or clearly marked unavailable until their backends exist.

### Verification

There is no nanny verification screen or upload component, even though this is one of the strongest backend-ready features.

Needed UI:

- status summary from `/api/verification/me/`;
- three document slots;
- JPEG/PNG and 5 MB client-side guidance;
- multipart upload/replace, delete, submit;
- draft/pending/approved/rejected state behavior;
- rejection notes and resubmission;
- authenticated Blob display for protected files.

Protected image decision: fetch `file_url` with the Bearer token, convert the response to a Blob, create an object URL, revoke it on cleanup, and never put access tokens in query strings. For staff detail, use the same mechanism. A direct `<img src={file_url}>` will not carry the Authorization header.

### Other sample models

- `Review`: no backend model/API. `average_rating` and `total_reviews` are placeholders, not evidence for review cards.
- `Transaction`: no backend payment model/API.
- Messages: local thread model has no backend contract.
- Favourites and reports: no backend contracts.
- Earnings, response rate, spend totals and admin counts: no aggregate endpoints.
- Tracking: no event/location API. Public nanny coordinates are intentionally absent.

These intentional screens should remain in the architecture and may stay as mock, disabled, or clearly labeled coming-soon experiences until their backend phases land. They must not present mock actions or values as durable production data once real authentication is enabled.

## Planned product capability architecture

| Capability | Frontend currently expects | Likely backend models and APIs | Dependencies | Security/privacy | Recommended phase | Interim frontend |
|---|---|---|---|---|---|---|
| Location and maps | Area labels, nanny map pins, nearby search, booking address, route map | Structured/private profile location; geocoded service location snapshot on Booking; privacy-safe search index/geohash; nearby/search APIs; later active-location events | Profiles, bookings; geocoding/maps provider; tracking phase | Never expose exact nanny home/current location publicly. Public search should return coarse area or distance. Protect parent service address to participants/staff. Consent, retention and audit rules required. | **Phase 6A: location foundation**; active events in tracking phase | Keep map design with mock markers or “map preview”; do not mix private backend coordinates into public responses. |
| Age | Exact displayed age | Private `date_of_birth` on nanny/profile or protected personal-data model; calculated `age`/`age_range` read-only public output | Profile/privacy policy | DOB is private personal data; restrict writes/reads, validate minimum working age, avoid exposing birth date. | **Phase 6A: profile expansion** | Keep mock age in design previews; real mode should omit or mark coming soon until approved derived output exists. |
| Certificates | Qualification list with titles | `NannyCertificate`/`Qualification`: nanny, title, issuer, issue date, expiry date, private document, verification status, reviewer metadata; nanny CRUD/upload, public verified metadata, staff review APIs | Private media/storage and staff review patterns from identity verification | Separate from identity documents; private document access; file validation; issuer/expiry checks; audit reviewer actions. | **Phase 6B: qualifications** | Existing section can remain mock/coming soon; later show only approved certificate metadata publicly. |
| Reviews | Rating summaries and review cards; post-job review action | `Review` one-to-one/unique per completed Booking and parent (or one permitted review per booking), rating, comment, moderation/status/timestamps; create/list/report/moderate APIs; transactional aggregation | Completed booking lifecycle | Only the booking parent can review the booked nanny after completion; prevent duplicates/fraud; moderation, abuse reporting and privacy rules. | **Phase 7: reviews and trust** | Keep sample review design or a coming-soon empty state; do not label mock reviews as real customer evidence. |
| Payments | EcoCash/mobile/bank checkout, transaction history, parent spend, nanny earnings | `Payment`, `PaymentAttempt`, refund records, provider event/webhook log, platform fee/commission snapshot, nanny payout/ledger models; intent/status/refund/webhook/history APIs | Stable booking pricing, cancellation/refund policy, commission, currency/tax, provider and payout design | Never trust URL/client totals; verify signed webhooks; idempotency; minimize PCI scope; protect payment identifiers; reconciliation/audit access. | **Phase 8: payments and payouts** | Retain screen as disabled sandbox/coming soon; never simulate successful payment in production mode. |
| Chat | Contact list and realtime booking conversation | `Conversation` tied to a Booking or explicitly approved relationship; `ConversationParticipant`, `Message`, read receipts; list/send/history APIs plus WebSocket/realtime channel | Auth, bookings, notification/realtime infrastructure | Only approved participants; authorization on every message/channel; retention, blocking/reporting, moderation, attachments and rate limits. | **Phase 9: messaging** | Keep local demo only in explicit preview mode; authenticated product should show coming soon until durable chat exists. |
| Live tracking | Nanny en-route position, ETA, route and active map | Booking-scoped `TrackingSession`/consent and short-lived `LocationEvent`; start/stop/update/latest APIs or realtime channel; optional route/ETA provider | Accepted/in-progress booking, maps/location foundation, realtime infrastructure | Only booking participants/authorized support; active service window only; explicit consent; coarse/limited updates; short retention; no continuous off-duty tracking or public coordinates. | **Phase 10: active-booking tracking** | Keep simulation only as labeled demo; real navigation should be disabled until an eligible active booking exists. |
| Favourites | Save nanny and favourites dashboard tab | `ParentFavourite` with parent/nanny FKs, unique constraint, timestamps; list/create/delete/check endpoints | Auth, parent/nanny profiles | Authenticated parent ownership; do not reveal who favourited a nanny; handle hidden/deactivated nannies. | **Phase 6C: marketplace preferences** | Keep Save button disabled/local-preview and favourites tab coming soon until persistence exists. |
| User reporting | Nanny earnings, parent spending, booking history and status summaries | Aggregation/query services and read-only endpoints derived from Bookings, Reviews and Payments; possibly materialized summaries later | Bookings now; accurate earnings/spending depend on payments/refunds | Owner-only data, consistent time zone/currency, clear definitions, exclude failed/refunded amounts appropriately. | Booking history in **Phase 6 integration**; financial reports after **Phase 8** | Booking history can integrate now; earnings/spending remain mock/coming soon with clear labels. |
| Admin analytics | Growth, pending verification, active bookings, revenue, cancellations, ratings | Staff-only metrics endpoints/query service; optional snapshots/materialized views; filters/date ranges and export later | Accounts, verification, bookings; revenue needs payments; ratings need reviews | Staff permission beyond role, least privilege, aggregate privacy, audit/export controls, stable metric definitions. | Operational verification/booking counts in **Phase 6**; full analytics **Phase 11** | Preserve dashboard layout; connect ready cards incrementally and mark unavailable metrics coming soon. |

## Route and screen mismatch report

### Landing (`src/routes/index.tsx`)

- Replace featured `nannies.slice(0, 3)` with public list query and a deterministic selection rule.
- Adapt backend nanny shape for `NannyCard`.
- Treat marketplace counts and aggregate ratings as mock/static until reporting and reviews exist; label preview content appropriately in integrated environments.
- Preserve live tracking, secure payment, reviews, background-check messaging and chat as product roadmap concepts. Avoid claiming they are operational before their phases ship.
- “Become a nanny” must include `mode=register` and ideally a role hint so nanny is preselected.

### Auth (`src/routes/auth.tsx`)

- Implement exact registration/login DTOs and errors.
- Split full name, add password confirmation, map phone field.
- Redirect using authenticated backend role, never local default state.
- Forgot-password UI has no backend.
- Add already-authenticated redirect policy.

### Discover (`src/routes/discover.tsx`)

- Replace local filtering with query parameters where supported.
- Supported: maximum rate, minimum rating, one skill ID, one language ID, exact backend availability enum.
- Unsupported: name/area search, minimum experience, multiple skills, distance/map.
- Backend uses `limited/unavailable`; frontend uses `busy/offline`.
- Public API does not return coordinates; map view cannot be powered safely.
- No pagination exists, although a pagination component is present in the UI library.

### Nanny detail (`src/routes/nanny.$id.tsx`)

- Loader must call public detail and handle API `404`.
- Preserve age/location/certificates/review sections. Back them with mock/coming-soon states until their planned privacy-safe contracts exist.
- Verification badge can be implicit for all public results.
- Message/save/report actions are planned capabilities; disable or label them until chat, favourites and reporting APIs exist.
- Booking requires authentication/parent role and public availability.

### Booking (`src/routes/book.$id.tsx`)

- Guard for authenticated parent.
- Use public availability and capture end time.
- Decide booking service address storage.
- Submit before navigating; use returned booking ID.
- Treat backend estimate as authoritative now. Preserve the fee row for the payment roadmap, but show it only after commission/pricing rules are implemented.
- Preserve the tracker design, but keep it explicitly simulated/disabled until a booking-scoped active tracking phase exists.
- Map backend field and validation errors to the relevant step.

### Parent dashboard (`src/routes/dashboard.tsx`)

- Guard parent role.
- Name comes from current user.
- Upcoming/past rules should use complete backend statuses and date/status semantics.
- Map booking nested nanny and price fields; nanny photo is not in booking response.
- Add cancel action where status permits.
- Track/message/review/favourites/payments/counters are planned product capabilities. Connect bookings now and retain the remaining areas as honest coming-soon/mock states.

### Nanny dashboard (`src/routes/nanny-dashboard.tsx`)

- Guard nanny role.
- Load current profile, availability, verification status and booking list.
- Accept/reject via action endpoints; rejection UI should optionally collect `nanny_response_notes`.
- Add start/complete actions for accepted/in-progress bookings.
- Replace one availability switch with profile `availability_status` update plus weekly availability CRUD; these are separate backend concepts.
- Earnings, response rate and review feed are planned reporting/review capabilities. Preserve their layout and connect incrementally when source metrics exist.

### Admin (`src/routes/admin.tsx`)

- Guard explicit staff capability.
- Verification queue must use verification IDs, document counts and workflow statuses, not public nanny records.
- Add detail/rejection-notes dialog and protected document Blob previews.
- Reject requires nonblank notes.
- Backend supports booking list for staff now; user management, payments, reports and aggregate cards remain planned admin capabilities.
- Admin role registration must never be the route to staff access.

### Messages, payment and tracking

- No matching APIs exist yet, but all three are intended product scope. Keep them in the route architecture as permission-aware disabled, mock-preview, or coming-soon experiences until their backend phases ship.
- Payment amount in URL query is tamperable and must never be trusted.
- Tracking route uses nanny ID rather than booking ID and exposes a fake movement model.
- Messages are in-memory and disappear on reload.

### Navigation and route protection

`Navbar`, `Footer`, and all routes are role-agnostic. Anonymous users can open parent, nanny and admin dashboards. Navigation always shows both login and signup and has no logout/current-user state.

Add route-level guards, not only hidden links:

- public: `/`, `/discover`, `/nanny/$id`, `/auth`;
- parent: `/dashboard`, `/book/$id`;
- nanny: `/nanny-dashboard`;
- staff: `/admin`;
- future/disabled: `/messages`, `/payment/$id`, `/track/$id`.

## Required decisions

| Topic | Decision required | Recommended direction |
|---|---|---|
| Admin registration | Can a public request create `role=admin`? | No. Restrict server registration to parent/nanny; provision staff separately. |
| Staff capability | How can UI know `is_staff`? | Add safe `is_staff`/capability to current-user response. |
| Skill/language lookup | Where do stable IDs/options come from? | Add read-only catalog endpoints. |
| Public nanny availability | How does booking UI obtain valid slots? | Add nested public availability or dedicated public endpoint. |
| JWT storage | Browser persistence vs SSR/security | Choose explicitly; with current API use documented client storage plus in-memory access and single-flight refresh. |
| Protected images | How are verification files rendered? | Authenticated fetch → Blob URL; never tokenized URLs. |
| Vite CORS | What origin does this TanStack Start dev server actually use? | Confirm actual origin. README says `http://localhost:8080`; whitelist localhost and 127.0.0.1 for the actual port. Do not blindly assume 5173. |
| Service address | Is booking address a profile reference or immutable booking snapshot? | Add a booking service-address contract before integration. |
| Planned features | How should pre-backend screens behave? | Preserve the design; use explicit preview, disabled, or coming-soon states and implement their backend phases incrementally. |

## File-by-file integration plan

This is a plan only; no changes have been made.

### New files recommended

| Proposed file | Responsibility |
|---|---|
| `src/config/env.ts` | Validate/read the public Django API base URL without leaking secrets. |
| `src/api/http.ts` | Central fetch client, JSON/multipart handling, Bearer attachment, normalized DRF errors and one-retry refresh orchestration. |
| `src/api/auth.ts` | Register, login, refresh and current-user functions. |
| `src/api/profiles.ts` | Own profile, public nannies, availability, and future catalog functions. |
| `src/api/verification.ts` | Own verification, multipart documents, submit, staff review and protected Blob fetch. |
| `src/api/bookings.ts` | List/detail/create and lifecycle action functions. |
| `src/api/types.ts` or domain-specific type files | Backend DTOs using snake_case and decimal strings exactly as received. |
| `src/api/errors.ts` | Typed normalization for DRF detail, field and non-field errors. |
| `src/auth/AuthProvider.tsx` | Session bootstrap, user, token lifecycle, login/logout and auth loading state. |
| `src/auth/storage.ts` | Chosen guarded browser persistence policy. |
| `src/routes/_authenticated.tsx` or equivalent guards | Authenticated shell/redirect. |
| `src/hooks/useProtectedImage.ts` | Bearer-authenticated Blob URL lifecycle. |
| `src/components/ApiError.tsx` | Reusable form/general API error presentation. |
| `src/components/PlannedFeature.tsx` | Honest disabled/mock/coming-soon state for intentional roadmap capabilities until their APIs exist. |

Do not add Axios solely by habit; the project has native fetch/TanStack Query and no Axios dependency. If Axios is chosen, document the reason and SSR implications.

### Existing files

| File | Planned integration work |
|---|---|
| `package.json` | Add test scripts/dependencies if selected; add Axios only if deliberately chosen. Remove neither npm nor Bun lockfile without deciding the canonical package manager. |
| `vite.config.ts` | Usually leave Lovable wrapper intact. Add only supported configuration; do not duplicate bundled plugins. Confirm actual dev host/port. |
| `.env.example` (new) | Document `VITE_API_BASE_URL`; no secrets. |
| `README.md` | Replace Lovable Cloud backend roadmap with Django contract, environment, auth limitations, supported/deferred features and actual port. |
| `src/router.tsx` | Supply auth/session context alongside QueryClient if route guards need it; choose stable QueryClient defaults. |
| `src/routes/__root.tsx` | Mount AuthProvider; retain QueryClient and error boundaries. Add session-aware global navigation only after bootstrap. |
| `src/routes/index.tsx` | Query featured public nannies; revise unsupported marketing claims/counts. |
| `src/routes/auth.tsx` | Implement exact register/login forms, server errors, loading, token/session handling and role-based redirect. |
| `src/routes/discover.tsx` | Query ready backend filters, map DTOs and load catalogs. Preserve text/map/experience/multi-skill UX as planned filters with preview/disabled states until their contracts exist. |
| `src/routes/nanny.$id.tsx` | Fetch detail, map null photo/decimals, show only supported fields; add availability when backend exposes it. |
| `src/routes/book.$id.tsx` | Parent guard, date/start/end DTO, server validation, authoritative estimate, created booking ID and pending confirmation. |
| `src/routes/dashboard.tsx` | Parent guard; current user and booking queries; map full statuses and supported actions. Preserve favourites/payments/reports cards as coming-soon or mock-preview areas pending their phases. |
| `src/routes/nanny-dashboard.tsx` | Nanny guard; profile/verification/bookings/availability queries; supported accept/reject/start/complete and weekly CRUD. |
| `src/routes/admin.tsx` | Staff guard; integrate verification and bookings now. Preserve users/payments/reports/analytics tabs and connect them incrementally as staff APIs and metrics arrive. |
| `src/routes/messages.tsx` | Feature-flag or unavailable state until chat API design. Do not preserve local messages as if durable. |
| `src/routes/payment.$id.tsx` | Preserve as planned checkout; feature-flag or coming-soon until payment APIs exist, and never trust query-string totals. |
| `src/routes/track.$id.tsx` | Feature-flag until booking-scoped tracking exists; future route should likely use booking ID. |
| `src/routes/sitemap[.]xml.ts` | Set deployment base URL from environment and retain only public routes. |
| `src/data/sample.ts` | Keep only for Storybook/demo fixtures or retire route imports incrementally; do not use as the API DTO definition. |
| `src/components/NannyCard.tsx` | Accept a view model derived from backend DTO; retain age/location presentation using only approved derived age/age range and privacy-safe location when those contracts exist. |
| `src/components/Badges.tsx` | Align availability enums with `available/limited/unavailable`; separate verification workflow badge types from public verified status. |
| `src/components/Navbar.tsx` | Session-aware role links, loading state and logout; no admin link without staff capability. |
| `src/components/Footer.tsx` | Make Support/Admin links capability-aware or coming-soon and fix nanny registration role hint; preserve long-term navigation intent. |
| `src/components/LeafletMap.tsx` | Keep presentation-only; do not feed it private coordinates without an approved privacy contract. |
| `src/components/statusColor.tsx` | Add rejected booking/verification states and domain-specific mappings rather than one generic ambiguous switch. |
| `src/routeTree.gen.ts` | Regenerate through TanStack tooling after route changes; never edit manually. |

## Recommended integration order

1. Resolve the eight decisions above, especially registration, staff capability, catalogs, public availability, token storage, booking address and actual CORS origin.
2. Establish frontend types, environment validation, central HTTP/error layer and AuthProvider.
3. Integrate login, explicit post-registration login, current-user boot and role/staff route guards.
4. Integrate public nanny list/detail after catalog/location/availability contracts are agreed.
5. Integrate own profiles and add missing profile/verification UI.
6. Integrate nanny weekly availability.
7. Integrate staff verification review with protected Blob images.
8. Integrate booking create/list/detail/actions without payment/tracking.
9. Preserve planned screens behind explicit mock-preview, disabled, or coming-soon states and keep marketing clear about what is live.
10. Implement the future backend phases in dependency order: profile/location/age, qualifications/favourites, reviews, payments/reporting, chat, active-booking tracking, then complete admin analytics.

## Inspection evidence and boundaries

- Source, route definitions, package/configuration, sample data, forms, imports, environment access and storage/network usage were inspected.
- No `fetch` business call, Axios use, API environment variable, local/session token storage, auth provider, route guard, or upload input was found.
- Frontend working tree already contained `M src/routeTree.gen.ts` and untracked `package-lock.json`; these were not changed.
- No build, formatter, lint fixer, dependency installation, server start or code generation was run, preserving read-only scope.
