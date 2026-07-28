# Uber Nanny Frontend Integration Plan

## Implementation progress — 2026-07-24

Block 1 is complete:

- public role registration hardened;
- staff capability added to the user DTO;
- frontend API/environment layer added;
- JWT login, refresh, current-user restore and logout added;
- real registration form connected;
- role-aware dashboard redirects and guards added;
- browser-tested against the running Django and React development servers.

The next safe block is marketplace contract preparation and integration: public skills/languages catalogs, privacy-safe public nanny availability, typed nanny DTO adapters, then replacement of sample nanny data on the landing, discover and nanny-detail routes.

Block 2 is now complete. The next safe block is the real booking handoff: require a parent session, load the real nanny and published availability, submit the server contract, use the returned booking ID and authoritative totals, and replace parent/nanny dashboard booking lists and lifecycle actions incrementally.

Block 3 is now complete. The next safe block should integrate nanny-owned profile editing, weekly availability management and identity-verification uploads/status, followed by the staff verification-review queue. This provides the real operational path for new nannies to become marketplace-visible without relying on the development seed.

Block 4 is now complete. Nannies can edit their live profile, add weekly availability, upload the three private verification documents and submit for review. Staff can inspect the real queue and approve or reject submissions. The next safe block is profile completeness: parent profile editing, nanny skill/language selection using the existing catalogs, and a carefully authorized staff document-review experience. Future-facing chat, payments, tracking, favourites, reviews and reporting screens remain intact.

Block 5 is now complete. Parents can maintain private household and emergency details, nannies can save live skill/language selections, and staff can expand a submission to inspect documents through authenticated file requests. The next safe block is operational polish for already-supported contracts: availability update/delete, verification-document replacement/removal, rejection notes, and staff queue filtering.

Block 6 is now complete. Nannies can edit or remove their weekly slots and remove editable verification documents, while staff can filter the live queue and must provide actionable rejection notes. The next safe block is integration hardening: consistent form/API error messages, destructive-action confirmation, availability enable/disable controls, and focused frontend tests for hooks and role guards.

Block 7 is now complete. Integrated profile/verification forms preserve useful server validation messages, permanent removal requires confirmation, availability can be enabled or disabled according to the Django contract, and the frontend has its first six API/session/role-routing tests. The next safe block is booking-workflow hardening: cancellation confirmation, consistent action errors, clearer lifecycle status, and tests for request mapping and permitted actions.

Block 8 is now complete. Parent and nanny dashboards share a tested booking state machine, show real care notes and lifecycle progress, preserve server feedback, and confirm cancellation before changing the persisted booking. The next safe block is the remaining ready-now profile media contract: parent/nanny profile-photo upload, preview/error handling, and public marketplace refresh.

Block 9 is now complete. Parents and nannies can upload validated profile photos with immediate preview, Django now verifies actual image content and size, and nanny image changes refresh the public marketplace. The next safe block is account/profile usability completion: authenticated identity photos, profile-completeness guidance, and additional media/cache fallback tests.

## Current backend readiness

The backend has working source contracts for JWT authentication, role profiles, public verified-nanny browsing, nanny availability, identity verification/staff review, and a Phase 5 booking lifecycle. It is ready for contract mapping, but frontend integration should not begin until the Lovable repository is inspected and the 60-test suite is made reproducibly runnable.

The Lovable features for location/maps, derived age, certificates, reviews, payments, chat, active-booking tracking, favourites, and user/admin reporting are intentional final-product scope. They should be preserved and delivered through incremental backend phases, not removed because they are not ready today.

| Frontend screen | Status | Backend contract / gap |
|---|---|---|
| Home page | ready | Static content and public nanny list/detail are available. |
| Registration | partly ready | Endpoint exists; public clients can choose `admin`, which must be resolved before exposing the form. |
| Login | ready | JWT pair plus user object. |
| Parent dashboard | partly ready | Profile and booking list exist; no notifications/dashboard aggregate endpoint. |
| Nanny dashboard | partly ready | Profile, verification and booking list exist; no aggregate/notifications. |
| User profile | ready | `/auth/me/` plus role profile. Account identity itself has no update endpoint. |
| Nanny profile editing | partly ready | Edit endpoint exists, including photo and skill/language IDs; no lookup endpoints for valid skill/language choices and photo validation is weak. |
| Nanny search/listing | partly ready | Public list and filters exist; no pagination/search text/sort/location-distance and invalid query values are not explicitly validated. |
| Nanny detail | partly ready | Public detail exists but omits weekly availability, which booking UX likely needs. |
| Nanny availability management | ready | CRUD is present and owner-scoped. |
| Verification upload | ready | Multipart create/replace/delete and validation exist. |
| Verification status | ready | Own workflow endpoint returns status, rejection notes, document metadata. |
| Staff verification review | ready | Staff list/detail/approve/reject and protected files exist; list is unpaginated. |
| Booking request | ready | Parent request endpoint validates verification, weekly availability and price snapshot. |
| Booking listing | ready | Role-scoped list with filters; no pagination. |
| Booking detail | ready | Participant/staff detail. |
| Booking actions | ready | Accept, reject, cancel, start and complete with role/status rules. |
| Notifications | not ready | No model, endpoint or delivery service. |
| Chat | planned future backend capability; mock now | Preserve the screen; add booking/approved-relationship conversations, messages and realtime delivery later. |
| Maps | partly ready | Profiles store coordinates, but there is no distance/geocoding/directions API and public coordinates are omitted. |
| Live tracking | planned future backend capability; mock now | Preserve the screen; restrict future tracking to authorized active bookings and service periods. |
| Reviews | planned future backend capability; mock now | Preserve review UI; future reviews must be tied uniquely to completed bookings. |
| Payments | planned future backend capability; mock now | Preserve checkout UI; pricing, cancellation/refund, commission, provider and payout rules must be designed first. |

Readiness labels should be interpreted as: **backend ready now**, **immediate integration requirement**, **planned future backend capability**, **frontend currently backed by mock/static data**, or **product decision still required**. A screen may have more than one classification.

## Information Required From the Lovable React Frontend

Before integration, inspect and document:

- React version, TypeScript or JavaScript, package manager and complete package dependency list.
- Vite configuration and environment variable convention (normally a `VITE_…` API URL).
- Routing structure, page inventory, duplicated/unused routes, layouts and component hierarchy.
- Existing authentication implementation, token persistence in localStorage/sessionStorage/cookies, logout behavior and current-user bootstrapping.
- State management and data-fetching libraries.
- Axios/fetch clients, interceptors, generated backend services and error normalization.
- Mock data, hardcoded users/nannies/IDs, fake delays and expected response shapes.
- Form schemas/validation and whether they match backend field names, enum values, date/time and decimal formats.
- Image/document upload components, accepted MIME/size rules and protected-file display strategy.
- Parent/nanny/staff dashboard role handling and protected-route behavior.
- Tailwind version/configuration, UI/design dependencies and generated component libraries.
- Assumed nanny search, availability, booking, verification, notifications, chat, map, review and payment contracts.
- Build scripts, lint/test setup, aliases, dev-server host/port and production deployment target.

## Recommended structure (subject to frontend inspection)

Keep a reasonable Lovable structure; do not rewrite merely to match this example:

```text
src/
  api/          # central client, endpoint modules, DTO/types
  components/   # reusable presentation and form components
  contexts/     # auth/session context if context is the chosen state tool
  hooks/        # current user and resource hooks
  layouts/      # public, authenticated and staff shells
  pages/        # route-level screens
  routes/       # route definitions and guards
  services/     # domain orchestration, uploads
  utils/        # errors, dates, storage
```

Use one environment-based API base URL and one central Axios client (or retain an equivalent existing fetch abstraction). Attach the access token to authenticated calls. Use a single-flight refresh interceptor that retries once and prevents refresh loops. Centralize normalized DRF field/non-field errors. Add multipart support without forcing a global content type (the browser must set boundaries). Keep public nanny calls separate from authenticated calls at the endpoint-module level.

Use an authentication context/store that:

1. restores the saved session;
2. loads `/api/auth/me/`;
3. exposes `user`, loading and authenticated state;
4. clears state when refresh fails;
5. guards routes by backend role strings `parent`, `nanny`, `admin`;
6. separately checks staff capability where the UI needs review endpoints, because backend review authorization is `is_staff`, and `is_staff` is not currently returned by `/auth/me/`.

That last mismatch is an integration blocker for reliably showing staff review UI. The backend contract should either expose a safe staff-capability boolean or define a deliberate mapping; do not assume `role=admin` means `is_staff`.

## Authentication and file handling

- Login returns `{access, refresh, user}`. Access lifetime is 30 minutes; refresh lifetime is 7 days.
- Attach `Authorization: Bearer <access>`; on a 401, refresh once using `/api/auth/refresh/`.
- Rotation/blacklisting and logout endpoints do not exist. “Logout” can only clear client tokens and cannot revoke a stolen refresh token.
- Avoid concurrent refresh storms and infinite retry loops. Treat failed refresh as signed out.
- Verification uploads use multipart fields `document_type` and `file`; max 5 MB; JPEG/PNG only.
- Profile photos also use multipart, but current backend checks extensions only.
- Protected verification images need authenticated fetch to a Blob/object URL. Direct `<img src="protected-url">` cannot attach a Bearer header.

## CORS and environment

Current code sets `CORS_ALLOW_ALL_ORIGINS = DEBUG`, so every origin is allowed whenever debug mode is enabled. This is development-only behavior and should not remain the long-term policy. Before Vite integration:

- set `CORS_ALLOW_ALL_ORIGINS=False`;
- configure `CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173`;
- update `.env.example`, whose current origins still use port 3000;
- keep production origins explicit and HTTPS-only;
- keep secrets out of frontend variables.

Backend `.env.example` requires `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, and `CORS_ALLOWED_ORIGINS`. The actual `.env` was not copied into documentation.

The host environment currently overrides `DEBUG` with invalid value `release`; commands required a temporary `DEBUG=True` override. Deployment configuration should use a decouple-compatible boolean such as `True/False`.

## Missing backend work and risks

Prioritize contract/safety work, without redesigning working APIs:

1. Decide whether public registration may ever create `admin`; normally it should not.
2. Add/readily expose staff capability for route authorization, or define a separate staff session contract.
3. Add skills/languages lookup endpoints or freeze a documented seed catalog.
4. Decide whether public nanny detail must expose availability slots for booking selection.
5. Make tests reproducible: safely resolve the stale test DB and investigate the `--keepdb` hang.
6. Add dedicated authentication tests (login, refresh, me, invalid credentials, expiry contract) and targeted direct tests for currently indirect/untested endpoints.
7. Validate query parameters, define pagination and document ordering before data volume grows.
8. Harden profile photo content/size checks and production media/object-storage delivery.
9. Keep verification media private; `DEBUG` media serving is not production access control.
10. Preserve notifications, location/maps, age presentation, certificates, reviews, payments, chat, tracking, favourites and reporting in the architecture; implement them through explicit later backend phases.

Concurrency note: booking services use transactions and row locks over existing rows, but cannot fully prevent races where no overlapping row yet exists. Production scheduling may need stronger database-level/advisory locking.

## Recommended integration sequence

1. Inspect and clean the Lovable frontend without changing the design.
2. Agree DTOs and resolve registration/staff/lookup/availability contract gaps.
3. Fix test-database reproducibility and establish a green backend baseline.
4. Configure the frontend API base URL and explicit Vite CORS origins.
5. Connect registration and login.
6. Add token persistence, single-flight refresh and current-user loading.
7. Add role/staff-aware protected routes and logout-as-local-clear behavior.
8. Connect parent and nanny profiles, including multipart photos and lookup data.
9. Connect public nanny listing/detail and agreed filters/availability display.
10. Connect nanny availability management.
11. Connect verification upload/status and authenticated document display.
12. Connect staff review screens once staff capability is unambiguous.
13. Connect booking request, lists, detail and lifecycle actions.
14. Continue with future phases: location/derived age, certificates/favourites, reviews, payment/payout and financial reporting, chat, active-booking tracking, and complete admin analytics.

## Planned backend capability roadmap

| Phase | Capability | Core backend direction | Interim frontend state |
|---|---|---|---|
| 6A | Location and age/profile expansion | Private DOB with calculated public age/age range; structured/private locations, coarse area/distance search, immutable protected booking location | Keep existing fields/maps as mock or coming soon; never expose exact nanny location publicly. |
| 6B | Certificates/qualifications | Separate nanny qualification model with issuer/dates/expiry/document/verification state and staff workflow | Keep certificate section as mock/coming soon; never reuse identity documents. |
| 6C | Favourites and marketplace preferences | Unique authenticated parent-to-nanny favourite relationship and CRUD/list endpoints | Preserve Save and favourites UI as disabled/local preview. |
| 7 | Reviews and trust | Review tied to a completed booking, unique parent/booking rule, rating aggregation and moderation/reporting | Preserve review cards/actions as mock/coming soon. |
| 8 | Payments, refunds, commission and payouts | Provider-selected payment intent/attempt/webhook/refund/ledger/payout models and APIs; server-authoritative totals | Preserve checkout design as disabled sandbox/coming soon. |
| 9 | Chat | Booking or explicitly approved relationship conversations, participants, messages, read state and realtime delivery | Preserve messages screen as explicit demo/coming soon. |
| 10 | Active-booking tracking | Booking-scoped tracking session and short-lived location events/realtime updates, limited to active service period | Preserve tracker simulation only in labeled preview mode. |
| 11 | Reporting and admin analytics | Parent spending, nanny earnings, booking history; staff growth/verification/booking/revenue/cancellation/rating metrics | Connect booking history and ready operational counts first; retain other cards as coming soon. |

## Completed frontend integration blocks

Blocks 1–10 now cover authentication and role guards, public marketplace/catalogs, booking creation and lifecycle, parent/nanny profiles, availability, identity verification and staff review, error/confirmation safeguards, profile-photo upload/validation, authenticated identity photos and profile-completeness guidance.

Block 10 validation passed with fourteen frontend tests, a production build and all 65 Django tests. Browser verification showed the real nanny photo with 100% completion and the parent initials fallback with accurate 75% guidance.

## Remaining future-capability blocks

16. Consent-based active-booking tracking.
17. Owner reports and staff analytics.

Each block should start with its backend contract and product/privacy decisions, then expose a narrow API slice, connect the preserved Lovable screen, and finish with backend, frontend and browser tests before proceeding.

## Block 11 outcome

Block 11 is complete. Nannies privately maintain a date of birth and publish only a coarse service area. Django derives a five-year age band for public marketplace responses while withholding the raw birth date and exact coordinates. The preserved discovery and nanny-detail designs now display and search the live coarse area; precise map/distance behavior remains intentionally deferred.

## Block 12 outcome

Block 12 is complete. Qualification claims have their own ownership and staff-review lifecycle, only verified claims are public, and they remain separate from identity verification. Parent favourites are private, unique and owner-scoped. The existing certificate, Save/Saved and dashboard designs now use live Django data. Protected certificate evidence files remain a deliberate follow-up hardening slice.

## Block 13 outcome

Block 13 is complete. Reviews are uniquely tied to completed bookings and their owning parent. Only published reviews affect nanny averages and public review counts; staff can hide or republish reviews and Django recalculates aggregates. The parent dashboard, nanny public profile, nanny dashboard and primary admin moderation panel now use the live review contract. The expanded demo ecosystem provides four nannies, three parents and three completed reviews for visual testing.

## Block 14 outcome

Block 14 is complete as an explicitly labeled local sandbox. A parent can enter dummy payment details, confirm the server-authoritative booking total, exercise success or decline, and receive a realistic receipt. The API stores only safe display metadata, calculates a simulated 15% commission and nanny net amount, and exposes role-scoped payment history. The nanny dashboard shows sandbox earnings and staff can simulate payout or refund operations. No external provider is connected, no real funds move, and live-provider webhooks, reconciliation and production fee policy remain future decisions.

## Block 15 outcome

Block 15 is complete. The preserved Lovable chat screen now uses persisted booking messages instead of mock contacts and automatic fake replies. Threads exist only for accepted, in-progress or completed bookings and are visible only to their parent and nanny. Incoming messages are marked read when the thread opens, and unread totals appear in the navigation. Lightweight polling supports local demonstrations; WebSockets and external email, SMS or push delivery remain production follow-ups.

Security principles:

- Do not expose exact nanny location publicly or track outside an authorized active booking.
- Keep date of birth private and expose only derived age/age range.
- Keep qualifications separate from identity verification, with private documents.
- Permit genuine reviews only from the parent on a completed booking.
- Restrict chat to valid booking or explicitly approved relationships.
- Trust only server pricing/payment state and signed provider webhooks.
- Keep favourites private to the owning parent.
- Separate owner-facing reports from staff-only aggregate analytics.

## Integration testing plan

- Backend: `uv run python manage.py check`, `showmigrations`, then full tests on a clean disposable test database.
- Contract tests: capture success/error examples for every screen-critical endpoint and test role boundaries.
- Frontend unit tests: token storage, refresh queuing, route guards, error mapping and form-to-DTO mapping.
- Integration tests: registration/login/current-user, profile edit/upload, nanny browse, availability CRUD, verification lifecycle and each booking transition.
- Security tests: anonymous/other-user access, staff capability, protected files, invalid uploads, revoked/expired client session behavior.
- E2E smoke tests by role against a non-production backend and seeded records.
