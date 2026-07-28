# Uber Nanny Project Status

Updated from a source audit on 2026-07-24.

## Integration block 1 completed

The first frontend/backend merge block is implemented:

- Public registration now accepts only `parent` and `nanny`; attempted `admin` registration is rejected by Django.
- Current-user, registration and login responses expose read-only `is_staff` so the frontend can distinguish real reviewer access from the `admin` role label.
- `safe-nanny-go` has a typed Django API client configured by `VITE_API_BASE_URL`.
- Login and registration now use the real API. Registration collects the backend-required first name, last name and password confirmation, then logs the new account in.
- Access/refresh tokens are held in tab-scoped `sessionStorage`; the client performs a single queued refresh and one retry after an authenticated `401`.
- Current-user state is restored on reload, the navbar shows the signed-in user and logout, and parent/nanny/staff dashboards have role-aware guards.
- The parent dashboard greeting now uses the real current user; bookings, favourites, payments and counters remain sample-backed for later blocks.

Validation: all 62 Django tests passed in 94.943 seconds, the frontend production build passed, and browser testing confirmed parent registration, automatic login, session-aware navigation, real-user greeting, and rejection of parent access to the nanny dashboard.

## Integration block 2 completed

- Added public read-only skills and languages catalogs.
- Added weekly availability to verified public nanny responses without exposing coordinates.
- Added typed marketplace DTOs and an explicit Django-to-UI adapter.
- Landing, discovery and nanny-detail routes now load real verified-nanny data.
- Existing cards and filters were preserved; search now covers real names, skills and languages.
- Map discovery remains visible as a privacy-safe planned state until structured service areas exist.
- Certificates, reviews, messaging, favourites and reporting remain visible but are labeled as future capabilities rather than populated with fake records.
- Real nanny booking buttons no longer enter the old sample-ID flow; booking integration is the next block.

Validation: all 64 Django tests passed in 139.190 seconds and the frontend production build passed. Browser testing confirmed the real API loading and correct empty-marketplace state because the current development nanny has not yet been approved.

## Integration block 3 completed

- Added an idempotent `seed_demo_marketplace` command and created `Tariro Demo`, a clearly labeled verified development nanny with skills, languages, weekday availability and an $8 hourly rate.
- Connected real nanny cards and profiles to the booking route.
- Replaced the sample multi-step booking simulation with an authenticated parent request form matching the Django contract.
- Removed client-authoritative fees and payment/tracking simulation from booking confirmation; Django remains authoritative for hours and total.
- Replaced parent dashboard booking data with the role-scoped booking API and parent cancellation.
- Replaced nanny dashboard requests with real booking data and accept/reject/start/complete actions.
- Preserved payments, earnings, reviews, favourites, chat and tracking as future capabilities rather than inventing backend state.

Validation: all 64 Django tests passed in 149.440 seconds, the final frontend production build passed, the browser displayed the verified demo nanny and real booking form, and live API submission created pending booking `#1` for $32.00. The browser parent dashboard displays that persisted booking.

## Integration block 4 completed

- Connected nanny-owned profile editing to the real profile API.
- Added weekly availability creation and a live availability list.
- Connected the private identity-verification workflow: status, ID-front/ID-back/selfie uploads and submission for staff review.
- Added a staff-only dashboard backed by the real verification queue, booking count and approval/rejection actions.
- Kept protected documents private and preserved payments, reporting and analytics as explicitly labeled future blocks.
- Extended the idempotent demo command with a staff reviewer account for local visual testing.

Validation: all 64 Django tests passed in 141.671 seconds, the frontend production build passed, and browser testing confirmed the nanny profile/verification workspace and the staff dashboard. The staff queue displays the real demo nanny draft and the persisted booking count.

## Integration block 5 completed

- Added a protected parent profile screen for address and emergency-contact editing.
- Connected nanny skill and language choices to the live Django catalogs and profile update contract.
- Added expandable verification details to the staff dashboard.
- Protected identity files are fetched with the reviewer JWT and rendered from short-lived browser object URLs; private storage URLs are not exposed as public media.
- Empty draft submissions show an honest no-documents state instead of placeholders.
- Precise map positioning remains deferred as a location/privacy product decision.

Validation: all 64 Django tests passed in 151.181 seconds and the frontend production build passed. Browser testing persisted a parent profile update, saved the demo nanny's catalog-backed profile, and confirmed the staff protected-document review panel.

## Integration block 6 completed

- Added inline weekly-availability editing and owner-scoped removal controls.
- Added secure verification-document removal while a submission is in an editable draft/rejected state; pending and approved documents remain locked.
- Added server-backed staff queue filtering for draft, pending, approved and rejected submissions.
- Rejection now requires reviewer-written correction notes instead of silently sending a generic reason.
- The staff detail panel displays previous rejection notes for review continuity.

Validation: all 64 Django tests passed in 149.188 seconds and the frontend production build passed. Browser testing confirmed live status filtering and persisted an availability update without changing the seeded schedule. The current demo verification has no uploaded identity files, so destructive document removal and pending rejection were not performed against live demo data.

## Integration block 7 completed

- Integrated forms now surface normalized Django/DRF validation messages instead of replacing useful backend feedback with generic errors.
- Added confirmation dialogs before permanent availability or verification-document removal.
- Added explicit weekly-slot enable/disable controls that follow the backend invariant: disabled entries have null times and re-enable with an editable 08:00–18:00 window.
- Extracted role-home routing into a pure helper so staff capability remains distinct from the account role label.
- Added Vitest and six focused frontend tests covering DRF error normalization, safe error fallbacks, JWT cleanup, and parent/nanny/staff dashboard routing.

Validation: six frontend tests passed, the frontend production build passed, and all 64 Django tests passed in 142.331 seconds. Browser testing exposed and then verified the disabled-slot null-time contract, restored the demo Friday schedule to 08:00–18:00, and confirmed that cancelling a removal dialog preserves the slot.

## Integration block 8 completed

- Centralized the booking action state machine so parent/nanny buttons and automated tests use the same transition rules.
- Added a compact four-step booking lifecycle display and reader-facing status explanations to both dashboards.
- Parent booking cancellation now requires explicit confirmation identifying the booking and nanny.
- Booking creation and every lifecycle action now preserve useful Django/DRF validation messages.
- Nanny booking cards now show the parent's real care notes.
- Added booking request mapping and action-permission tests.

Validation: ten frontend tests passed, the frontend production build passed, and all 64 Django tests passed in 113.568 seconds. Browser testing confirmed the live pending booking on both dashboards, displayed its care notes and progress, and cancelled the cancellation dialog so booking `#1` remains pending.

## Integration block 9 completed

- Added reusable parent and nanny profile-photo upload with immediate local preview.
- Added JPEG/PNG/WebP client validation and a 5 MB limit.
- Hardened Django profile-photo validation to inspect file signatures and size instead of trusting filename extensions.
- Added and applied `profiles.0002_profile_photo_validation`.
- Nanny photo uploads invalidate private-profile and public-marketplace caches so the new image appears immediately in discovery/detail views.
- Added frontend photo-validation tests and a backend invalid-image-content test.
- Isolated this project's local Django API on `127.0.0.1:8001` through `safe-nanny-go/.env.local` after an unrelated local Laravel service occupied port 8000.

Validation: twelve frontend tests passed, the production frontend build passed, migration drift check reported no changes, and all 65 Django tests passed in 121.186 seconds. Browser testing uploaded the existing project hero image as Tariro Demo's profile photo and confirmed it on the real discovery card.

## Integration block 10 completed

- Added a role-aware private identity-profile query for signed-in parents and nannies; staff/admin sessions do not make an irrelevant profile request.
- Added profile photos to authenticated navigation and both dashboards, with initials as the safe fallback when no photo exists.
- Added ready-now profile completeness guidance based only on fields already supported by Django.
- Parent completion covers profile photo, address, emergency-contact name and emergency-contact phone.
- Nanny completion covers profile photo, bio, experience, hourly rate, skills, languages and at least one enabled availability slot.
- Photo uploads now refresh every authenticated identity surface as well as the public marketplace.
- Added focused completeness tests.

Validation: fourteen frontend tests passed, the production frontend build passed, and all 65 Django tests passed in 160.084 seconds. Browser testing confirmed Tariro's uploaded image and 100% completion on the nanny dashboard. It also confirmed the parent initials fallback and accurate 75% guidance identifying the missing profile photo.

## Integration block 11 completed

- Added nanny-owned private `date_of_birth` and coarse public `service_area` fields.
- Added server-derived five-year `age_range`; raw birth dates are never returned by public nanny endpoints.
- Exact latitude/longitude remain excluded from the public contract.
- Added future-date validation and privacy-focused API tests.
- Connected the existing nanny profile form, public discovery cards, area-aware search and public nanny detail screen.
- Updated the demo nanny to show `Avondale, Harare` and the derived `30-34` age range.
- Kept the map as a future privacy/product decision; the list now supports service-area discovery without pretending precise-distance search exists.

Validation: fourteen frontend tests passed, the production build passed, and all 67 Django tests passed in 120.503 seconds. Browser testing confirmed the private birth-date guidance in the nanny-owned form and verified that parents see only the age range and coarse service area on discovery and public detail screens.

## Integration block 12 completed

- Added structured nanny qualifications with title, issuer, issue/expiry dates and separate pending/verified/rejected review states.
- Nannies can create and remove editable qualification claims from the preserved profile workspace.
- Staff have a dedicated pending-qualification panel with verify/reject actions and required rejection notes.
- Only staff-verified qualifications are returned on public nanny endpoints.
- Qualification claims remain separate from identity-verification documents; protected certificate evidence upload is intentionally a later hardening slice.
- Added private, unique parent-to-nanny favourites with owner-scoped list/create/delete APIs.
- Connected the existing Save/Saved control and replaced the parent dashboard's placeholder with a real favourites count and nanny cards.
- Added a verified `Paediatric First Aid` demo qualification for visual review.

Validation: fourteen frontend tests and the production build passed. Twenty-one focused profile tests and all 70 Django tests passed; the full suite caught and verified a clean duplicate-favourite validation response. Browser testing confirmed the public verified certificate, persistent Save/Saved behavior, the real favourites dashboard and the staff qualification-review panel.

## Integration block 13 completed

- Added one review per completed booking, creatable only by that booking's parent.
- Added 1–5 rating and required written comment contracts.
- Django recalculates each nanny's average rating and review count from published reviews.
- Added public nanny review lists containing only published completed-booking reviews.
- Added staff review moderation with hide/publish actions; hidden reviews are removed from public lists and rating aggregates.
- Connected the parent completed-booking review form, live nanny review cards, nanny dashboard rating summary and admin moderation panel.
- Added and applied `bookings.0002_review`.
- Added idempotent `seed_demo_ecosystem` data: four verified nannies, three demo parents, three completed bookings/reviews, qualifications, favourites and a primary admin.

Validation: fourteen frontend tests and the production build passed. Twenty-nine focused booking tests and all 73 Django tests passed in 160.502 seconds. Browser testing confirmed the four-nanny marketplace, public completed-booking review, parent review form and three-review admin moderation panel.

## Integration block 14 completed

- Added a deliberately non-production sandbox payment record linked one-to-one with a booking.
- Parents can enter a dummy amount and dummy card/mobile details, follow the complete checkout flow and receive a realistic receipt. The server requires the entered amount to match the booking's snapshotted total.
- Successful simulations calculate a 15% platform commission and nanny net amount. Dummy numbers ending in `0002` or `0000` exercise the declined-payment path.
- Only a payment label and last four digits are retained; full card/mobile details and CVV values are never stored. No real money moves and there is no external provider integration.
- Added role-scoped payment history, parent payment status/actions, nanny sandbox earnings and staff refund/payout controls.
- Added and applied `bookings.0003_payment`.
- Expanded the demo ecosystem with succeeded/pending-payout, paid-payout and refunded examples.

Validation: fourteen frontend tests and the production build passed. Thirty-two focused booking tests and all 76 Django tests passed in 173.731 seconds. Browser testing completed booking `#1` with a $32.00 dummy Visa payment, displayed its receipt, and confirmed the matching commission, nanny net, refund and payout state in the admin dashboard.

## Integration block 15 completed

- Replaced the mock/local messages dataset and automatic fake replies with persisted booking messages.
- Conversation visibility is derived from accepted, in-progress or completed bookings and limited strictly to that booking's parent and nanny. Pending/rejected/cancelled bookings and unrelated users cannot access a thread.
- Added message trimming, nonblank validation and a 2,000-character server limit.
- Opening a thread marks incoming messages read; conversation summaries and the navigation badge expose unread counts.
- Preserved the Lovable two-column chat design, contact search, message bubbles and responsive layout.
- Added lightweight polling for new-message badges and thread updates. WebSockets, email/SMS/mobile push and delivery guarantees remain future production capabilities.
- Added and applied `bookings.0004_bookingmessage`, plus idempotent demo conversations.

Validation: fourteen frontend tests and the production build passed. Thirty-five focused booking tests and all 79 Django tests passed in 187.437 seconds. Browser testing confirmed a persisted Tendai-to-Chipo message, Chipo's reply and Tendai's `Messages 1` unread badge.

Demo access:

- Primary admin: `admin@ubernanny.local` / `UberAdmin123!`
- Demo parents (`tendai.parent@...`, `rudo.parent@...`, `simba.parent@...`): `DemoParent123!`
- Demo nannies (`demo.nanny@...`, `chipo.nanny@...`, `rutendo.nanny@...`, `nyasha.nanny@...`): `DemoNanny123!`

## High-level status

| Area | Evidence-based status |
|---|---|
| Phase 1: Django foundation | implemented but not fully tested in this audit |
| Phase 2: JWT authentication | implemented; covered indirectly, but no dedicated auth test module |
| Phase 3: profiles/availability/public nannies | implemented; 13 tests passing |
| Phase 4: verification | implemented; 21 tests passing |
| Phase 5: bookings | implemented; 26 tests passing |
| Lovable React frontend | blocks 1–15 complete: booking-scoped chat and unread message badges are integrated |
| External notifications, realtime sockets, live tracking | planned future backend capabilities |
| Maps | partially represented by private profile coordinates; no map service/API |
| Reviews | completed-booking reviews, public aggregates and staff moderation implemented |
| Payments | realistic local sandbox implemented; no live provider, webhooks or real fund movement |

The complete Django suite passed during this audit: 60 tests in 96.647 seconds.

## Completed/implemented work

- Django 6/DRF project, PostgreSQL, environment-driven settings, custom email User and admin.
- SimpleJWT register/login/refresh/current-user contracts.
- Parent/nanny role profiles, skills, languages, weekly availability and verified-only public nanny APIs.
- Private nanny identity document workflow with staff review and `User.is_verified` synchronization.
- Booking requests, participant/staff visibility, price snapshots, availability/overlap validation and lifecycle actions.
- Initial migrations for all four domain apps are applied in the configured database.

Detailed contracts are in [BACKEND_API_REFERENCE.md](BACKEND_API_REFERENCE.md). The inspected frontend contract is in [LOVABLE_FRONTEND_CONTRACT_AUDIT.md](LOVABLE_FRONTEND_CONTRACT_AUDIT.md), with the incremental sequence in [FRONTEND_INTEGRATION_PLAN.md](FRONTEND_INTEGRATION_PLAN.md).

## Incomplete and risky areas

- `safe-nanny-go` is an inspected React 19/TanStack Start frontend, but it has no API client, auth/session layer, route guards, or live Django queries yet.
- Every business screen still uses `src/data/sample.ts` and/or local component state. This is prototype data, not a reason to remove future-facing screens.
- Frontend lint currently fails on existing Prettier/line-ending formatting findings; the production build succeeds.
- No standalone skills/languages lookup endpoints.
- Public nanny detail omits weekly availability.
- Public registration accepts the `admin` role.
- Staff review uses `is_staff`, but `/api/auth/me/` does not return `is_staff`; frontend cannot safely infer review capability from `role`.
- No logout/revocation/blacklisting; refresh tokens remain valid until expiry.
- No pagination or explicit query-parameter validation on lists.
- Profile photo validation is extension-only; private verification storage is local filesystem and debug media serving is not production-ready.
- Precise maps, external/realtime notifications, active-booking tracking and expanded reporting remain intentional future product phases. Their backend contracts do not yet exist or are partial; the preserved Lovable previews should remain clearly labeled until each safe backend slice is ready.
- Booking overlap locking has a documented empty-range race limitation.

## Verification performed

- `uv run python manage.py check` (with temporary valid `DEBUG=True`): passed, 0 issues.
- `uv run python manage.py showmigrations`: all listed migrations applied, including `accounts`, `profiles`, `verification`, and `bookings` `0001_initial`.
- `uv run python manage.py test --keepdb`: passed all 60 tests in 96.647 seconds.
- `npm run build` in `safe-nanny-go`: passed.
- `npm run lint` in `safe-nanny-go`: failed on existing Prettier/CRLF formatting findings; no formatting rewrite was made during this documentation-only audit.

The first raw command attempts also exposed environment/tooling issues: uv’s default cache path is a file, the original virtualenv interpreter link was stale, and the host `DEBUG=release` override is not a valid `python-decouple` boolean. A repository-local uv cache and temporary `DEBUG=True` were used for successful checks. No actual secret values were recorded.

## Remaining incremental blocks

Block 10 completes the safe integration of the backend capabilities that already exist. The remaining blocks introduce new product/backend capability and should continue incrementally:

16. Active-booking live tracking with explicit consent and retention limits.
17. Parent/nanny reporting and staff analytics.

Live payment provider selection, production fees, chat eligibility and tracking consent/retention rules require product decisions before their respective production implementations.

## Immediate next action

Begin block 16 with consent-based active-booking tracking. Define who initiates and ends tracking, the active-service time boundary, coordinate precision, retention period and emergency-access rules before persisting any location events.

## Recommended development order

1. Resolve registration role, staff capability, lookup data and public nanny availability contracts.
2. Add the typed frontend API client, DTO adapters, environment configuration, token lifecycle, current-user state and route guards.
3. Integrate registration/login, profiles and verified-nanny browsing while preserving current components.
4. Integrate nanny availability and identity-verification upload/status flows.
5. Integrate staff verification review and the ready booking lifecycle.
6. Build the planned future phases incrementally: location/derived age, certificates/favourites, completed-booking reviews, payments/payouts/reporting, relationship-scoped chat, active-booking tracking, and admin analytics.
