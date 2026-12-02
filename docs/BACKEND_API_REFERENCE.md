# Uber Nanny Backend API Reference

Audited against source code on 2026-07-24. Base paths below are relative to the Django host. JSON is used unless an endpoint explicitly says `multipart/form-data`. Protected endpoints accept `Authorization: Bearer <access-token>`.

## Conventions

- Success bodies are JSON objects or arrays. No global pagination class is configured, so list endpoints currently return arrays.
- DRF validation errors are normally `400` objects keyed by field, or `{"non_field_errors": [...]}`. Authentication failures are normally `401 {"detail": "..."}`; permission failures are `403`; missing or ownership-filtered resources are `404`.
- Timestamps are ISO-8601 strings. Dates use `YYYY-MM-DD`; times use standard DRF time strings. Decimal amounts/ratings are serialized as strings.
- Default project permissions are `AllowAny`, but every non-public view declares its own authentication/role permissions.

## Authentication

| Method and URL | Purpose / access | Request | Success response | Important validation / tests | Code |
|---|---|---|---|---|---|
| `POST /api/auth/register/` | Register; public | JSON: `email`, `password`, `password_confirmation`, `first_name`, `last_name`; optional `phone_number`, `role` (`parent` or `nanny`; default `parent`) | `201` current-user object | Unique case-insensitive normalized email; matching passwords; minimum serializer length 8 plus Django validators. Creates the role profile. Public `admin` registration is rejected. Tested directly. | `RegisterView`, `RegisterSerializer` |
| `POST /api/auth/login/` | Obtain JWT pair; public | JSON: `email`, `password` | `200 {"refresh":"…","access":"…","user":<current-user>}` | Invalid/inactive credentials return `401`. No automated login test exists. Access claims also include `email` and `role`. | `LoginView`, `EmailTokenObtainPairSerializer` |
| `POST /api/auth/refresh/` | Refresh access token; public bearer not required | JSON: `refresh` | `200 {"access":"…"}` | Invalid/expired refresh returns `401`. Rotation is off, so normally no new refresh token. No automated test. | SimpleJWT `TokenRefreshView` |
| `GET /api/auth/me/` | Current account; authenticated | none | `200` object: `id`, `email`, `first_name`, `last_name`, `phone_number`, `role`, `is_verified`, `is_active`, `is_staff`, `created_at`, `updated_at` | `401` without valid auth. Staff capability is tested through registration/login/current-user coverage. | `CurrentUserView`, `UserDetailSerializer` |

Access tokens expire after 30 minutes and refresh tokens after 7 days. Send `Authorization: Bearer <token>`. On `401`, the frontend should attempt one refresh, replace the access token, retry the original request once, and clear auth/redirect to login if refresh fails. Refresh rotation and blacklisting are disabled; no logout/revoke endpoint exists. Session authentication is also enabled for browsable/admin use. Avoid exposing refresh tokens to injected scripts; the current API has no HttpOnly-cookie flow.

### Password reset

| Endpoint | Purpose | Rules |
|---|---|---|
| `POST /api/auth/password-reset/` | Email a reset link; body `email` | Always `200`, whether or not the account exists. 5 requests per hour per client. |
| `POST /api/auth/password-reset/confirm/` | Set a new password; body `uid`, `token`, `password`, `password_confirmation` | Link works once and expires after one hour. 10 requests per hour per client. |

## Profiles and public nanny browsing

Profile response shapes:

- Parent: `id`, `user` (ID), `profile_photo` (URL/null), `address`, `emergency_contact_name`, `emergency_contact_phone`, `latitude`, `longitude`, timestamps.
- Nanny: `id`, `user`, `profile_photo`, `bio`, private `date_of_birth`, coarse public `service_area`, `experience_years`, `hourly_rate`, private `latitude`/`longitude`, `availability_status`, system-managed `average_rating`/`total_reviews`, nested `skills`, `languages`, `availability`, timestamps. Writes use optional `skill_ids` and `language_ids`.
- Skill/language: `id`, `name`, `created_at`.
- Availability: `id`, `nanny`, `day_of_week`, `start_time`, `end_time`, `is_available`, timestamps.

| Method and URL | Purpose / access | Request | Success response | Important validation / errors / tests | Code |
|---|---|---|---|---|---|
| `GET /api/profiles/me/` | Own role profile; authenticated parent/nanny | none | `200` parent or nanny shape | Admin-role user gets `404` explanatory detail. Tested. | `CurrentProfileView`; role serializer |
| `PATCH /api/profiles/me/` | Update own profile; authenticated parent/nanny | JSON or multipart; writable parent fields above, or nanny fields plus `skill_ids`/`language_ids` | `200` updated profile | Role ownership enforced. Photo extension only (`jpg/jpeg/png/webp`); no content/size validation. Tested with JSON ownership and fields; upload itself untested. | `CurrentProfileView`; profile serializers |
| `POST /api/profiles/me/bio-draft/` | AI-drafted bio suggestion; nanny only | none (uses own experience, skills, languages, service area; no name, DOB, contact or documents) | `200` `{draft, ai_generated: true}`; nothing is saved | Parent `403`, anonymous `401`, key unset or provider failure `503`, throttled to 10/hour (`ai_bio`). Tested with the provider mocked. | `BioDraftView`; `profiles/ai.py` |
| `GET /api/profiles/me/availability/` | Own weekly entries; nanny only | none | `200` array | Parent gets `403`. Tested. | `MyAvailabilityListCreateView` |
| `POST /api/profiles/me/availability/` | Create own entry; nanny only | JSON: `day_of_week`, `start_time`, `end_time`, optional `is_available` | `201` availability | One row per nanny/day; available rows need increasing non-null times; unavailable rows require null times. Tested. | Same; `NannyAvailabilitySerializer` |
| `GET /api/profiles/me/availability/{id}/` | Own entry; nanny only | none | `200` availability | Other nanny’s ID is hidden by owner queryset (`404`). Tested through management coverage. | `MyAvailabilityDetailView` |
| `PUT/PATCH /api/profiles/me/availability/{id}/` | Replace/update own entry; nanny only | JSON availability fields | `200` availability | Same time/uniqueness rules. Tested. | Same |
| `DELETE /api/profiles/me/availability/{id}/` | Delete own entry; nanny only | none | `204` | Owner-scoped. Tested. | Same |
| `GET /api/profiles/nannies/` | Browse verified nannies; public | Query filters: `skill`, `language`, `availability_status`, `minimum_rating`, `maximum_hourly_rate` | `200` array of public nanny objects | Only `role=nanny` and `is_verified=true`. Filter input is not explicitly validated; malformed DB-cast values may produce `400` or server errors. Visibility/filter behavior partly tested; all filter variants are not. | `PublicNannyListView`, `NannyPublicSerializer` |
| `GET /api/profiles/nannies/{id}/` | Verified nanny detail; public | none | `200` public nanny object including weekly availability, coarse service area and derived five-year age range | Unverified/nonexistent nanny returns `404`. Birth date and coordinates remain private. Availability, privacy and age-band behavior are tested. | `PublicNannyDetailView` |
| `GET /api/profiles/skills/` | Public skill catalog | none | `200` array of `id`, `name`, `created_at` | Read-only and tested. | `SkillListView` |
| `GET /api/profiles/languages/` | Public language catalog | none | `200` array of `id`, `name`, `created_at` | Read-only and tested. | `LanguageListView` |

There are no standalone Skill or Language list endpoints. The frontend cannot discover valid IDs without an agreed seed/static contract or new lookup endpoints.

Public nanny object: `id`, `first_name`, `last_name`, `profile_photo`, `bio`, derived `age_range`, coarse `service_area`, `experience_years`, `hourly_rate`, `availability_status`, `average_rating`, `total_reviews`, nested `skills`, nested `languages`, and weekly `availability`. Exact birth dates and coordinates remain excluded.

### Qualifications and favourites

| Endpoint | Purpose and access | Notes |
|---|---|---|
| `GET/POST /api/profiles/me/qualifications/` | Nanny-owned qualification list/create | Structured claim metadata; new claims begin pending. |
| `GET/PATCH/DELETE /api/profiles/me/qualifications/{id}/` | Nanny manages an editable claim | Verified claims are immutable through owner endpoints. |
| `GET /api/profiles/admin/qualifications/` | Staff pending-review queue | Defaults to pending; accepts a `status` query value. |
| `POST /api/profiles/admin/qualifications/{id}/verify/` | Staff verifies a pending claim | Makes the qualification public. |
| `POST /api/profiles/admin/qualifications/{id}/reject/` | Staff rejects a pending claim | Requires `rejection_notes`. |
| `GET/POST /api/profiles/me/favourites/` | Parent-owned favourites list/create | POST body uses `nanny_id`; duplicates return `400`. |
| `DELETE /api/profiles/me/favourites/{id}/` | Parent removes their favourite | Owner-scoped queryset prevents cross-parent access. |

Public nanny objects now include `qualifications`, containing only staff-verified claims (`id`, `title`, `issuer`, `issued_on`, `expires_on`). Qualification evidence files are not yet part of this contract and must not reuse identity-verification uploads.

### Completed-booking reviews

| Endpoint | Purpose and access | Notes |
|---|---|---|
| `POST /api/bookings/{id}/review/` | Booking parent creates a review | Booking must be completed; exactly one review per booking; accepts `rating` 1–5 and `comment`. |
| `GET /api/bookings/reviews/?nanny={id}` | Public published reviews for one nanny | Excludes hidden reviews and does not expose parent contact details. |
| `GET /api/bookings/admin/reviews/` | Staff moderation list | Includes published and hidden reviews. |
| `POST /api/bookings/admin/reviews/{id}/hide/` | Staff hides a review | Review leaves public lists and rating aggregates. |
| `POST /api/bookings/admin/reviews/{id}/publish/` | Staff republishes a review | Review returns to public lists and aggregates. |

`NannyProfile.average_rating` and `total_reviews` are now server-maintained aggregates of published completed-booking reviews. Booking responses include a nested `review` when one exists, allowing the parent UI to prevent duplicate review actions.

## Identity verification

Status values are `draft`, `pending`, `approved`, `rejected`. Required document types are `national_id_front`, `national_id_back`, `selfie`. Editing/upload/deletion is allowed only in `draft` or `rejected`. Files are UUID-named under `verification/<verification-id>/` and are served only through the protected endpoint; production object storage is not configured.

| Method and URL | Purpose / access | Request | Success response | Important validation / errors / tests | Code |
|---|---|---|---|---|---|
| `GET/POST /api/verification/me/` | Get or idempotently create own record; nanny only | empty | `200` verification object | Parent/anonymous denied. Creation uniqueness tested. | `MyVerificationView`, `NannyVerificationSerializer` |
| `PATCH /api/verification/me/` | Present but has no writable fields | JSON | `200` unchanged object | Only draft/rejected allowed, but serializer fields are all read-only; effectively a no-op and not useful to frontend. | `MyVerificationView`, `NannyVerificationUpdateSerializer` |
| `POST /api/verification/me/documents/` | Upload/replace own document; nanny only | **multipart**: `document_type`, `file` | `201` new or `200` replacement; metadata with protected `file_url` | JPEG/PNG extension, content/header, Pillow image validation, max 5 MB; unique type replacement. Tested. | `MyVerificationDocumentCreateView`, upload serializer |
| `DELETE /api/verification/me/documents/{id}/` | Delete own editable document; nanny only | none | `204` | Owner-scoped; draft/rejected only. Core permissions/edit state covered; deletion lacks a named direct test. | `MyVerificationDocumentDeleteView` |
| `POST /api/verification/me/submit/` | Submit complete record; nanny only | empty JSON | `200` verification, now pending | All three types required; only draft/rejected. Sets user `is_verified=false`. Tested. | `SubmitMyVerificationView`, `submit_verification` |
| `GET /api/verification/documents/{id}/file/` | Stream protected file; owner nanny or staff | none | `200` binary `FileResponse` | Anonymous/unrelated users denied; owner/staff tested. Token must be sent by a fetch/blob-capable client; an `<img src>` cannot add Bearer auth directly. | `VerificationDocumentFileView`, `CanAccessVerificationDocument` |
| `GET /api/verification/admin/submissions/` | Review queue; staff only (`is_staff`) | Filters: `status`, `nanny_email`, `submitted_after`, `submitted_before` | `200` array: ID, nanny summary, status/times/reviewer, `document_count`, timestamps | Admin role alone is insufficient without `is_staff`. Filters are not explicitly validated/paginated. Permissions reviewed in tests; filters/list shape not exhaustively tested. | `AdminSubmissionListView`, list serializer |
| `GET /api/verification/admin/submissions/{id}/` | Review detail; staff only | none | list fields plus `rejection_notes`, `documents` | `404` missing. Permission tested indirectly. | `AdminSubmissionDetailView` |
| `POST /api/verification/admin/submissions/{id}/approve/` | Approve pending; staff only | empty JSON | `200` admin detail | Pending only; clears rejection notes and sets nanny user `is_verified=true`. Tested. | `AdminApproveSubmissionView`, `approve_verification` |
| `POST /api/verification/admin/submissions/{id}/reject/` | Reject pending; staff only | JSON: nonblank `rejection_notes` | `200` admin detail | Pending only; sets `is_verified=false`. Tested. | `AdminRejectSubmissionView`, `reject_verification` |

Verification object: `id`, `status`, `submitted_at`, `reviewed_at`, `rejection_notes`, `documents`, `created_at`, `updated_at`. Document metadata: `id`, `document_type`, `uploaded_at`, `updated_at`, `file_url`.

## Bookings

Times are local to `TIME_ZONE` (default `Africa/Harare`). An `end_time` earlier than `start_time` means the next day, for both bookings and availability; equal times are rejected. Booking responses include `cancelled_by_role` and `cancellation_reason`; payment responses include `booking_status`.

Status values: `pending`, `accepted`, `rejected`, `cancelled`, `in_progress`, `completed`. Allowed lifecycle: pending → accepted/rejected/cancelled; accepted → cancelled/in_progress; in_progress → completed. Rates and estimates are snapshots at creation.

Booking response fields: `id`, nested `parent` (`id`, names), nested `nanny` (`id`, names, `average_rating`), date/times/status, `hourly_rate`, `estimated_hours`, `estimated_total`, notes, all transition timestamps, timestamps.

| Method and URL | Purpose / access | Request | Success response | Important validation / errors / tests | Code |
|---|---|---|---|---|---|
| `GET /api/bookings/` | Role-scoped list; authenticated parent/nanny; staff sees all | Filters: `status`, `booking_date`, `date_from`, `date_to`, `nanny`; staff-only `parent` | `200` array | Filters are not explicitly validated; no pagination. Parent/nanny scoping tested. | `BookingListCreateView`, `BookingSerializer` |
| `POST /api/bookings/` | Request booking; parent only | JSON: nanny profile `nanny`, `booking_date`, `start_time`, `end_time`, optional `parent_notes` | `201` booking | Active verified nanny; non-past date; increasing times; request must fit weekly availability; accepted/in-progress overlaps prohibited; snapshot math. Tested. Pending overlaps are intentionally possible until acceptance. | `BookingListCreateView`, `BookingCreateSerializer`, `create_booking` |
| `GET /api/bookings/{id}/` | Detail; participant or staff | none | `200` booking | Unrelated authenticated user gets `403`; tested. | `BookingDetailView` |
| `POST /api/bookings/{id}/accept/` | Accept pending; assigned nanny only | empty JSON | `200` booking | Rechecks verification, availability and overlaps. Tested. Staff cannot accept unless also assigned nanny. | `AcceptBookingView`, `accept_booking` |
| `POST /api/bookings/{id}/reject/` | Reject pending; assigned nanny only | optional `nanny_response_notes` | `200` booking | Pending only. Tested. | `RejectBookingView`, `reject_booking` |
| `POST /api/bookings/{id}/cancel/` | Cancel; creating parent (pending/accepted) or assigned nanny (accepted only) | JSON: optional `cancellation_reason` (required for a nanny, max 500) | `200` booking | Refunds a succeeded payment. Refused once paid out. Tested. | `CancelBookingView`, `cancel_booking` |
| `POST /api/bookings/{id}/start/` | Start accepted; assigned nanny or staff | empty JSON | `200` booking | Accepted only, from 30 minutes before the start until the scheduled end. Tested. | `StartBookingView`, `start_booking` |
| `POST /api/bookings/{id}/complete/` | Complete in-progress; assigned nanny or staff | empty JSON | `200` booking | In-progress only. Tested for nanny; staff path not directly tested. | `CompleteBookingView`, `complete_booking` |

No update/delete booking endpoint exists. External notification delivery, realtime sockets, tracking and map APIs are not implemented yet; they remain intended future product capabilities rather than rejected scope.

### Sandbox payments

This contract is intentionally for local product demonstration only. It does not connect to a payment provider, move funds, accept webhooks or establish a production ledger. Full payment numbers and CVV values are never stored.

| Endpoint | Purpose and access | Notes |
|---|---|---|
| `POST /api/bookings/{id}/payments/simulate/` | Booking parent simulates checkout | Accepted/completed bookings only. `amount` must match the server booking total. Accepts `method` and dummy `payment_details`; endings `0002` and `0000` deliberately decline. |
| `GET /api/bookings/payments/` | Role-scoped payment history | Parent sees own payments, nanny sees payments for their bookings, staff sees all. |
| `POST /api/bookings/admin/payments/{id}/refund/` | Staff simulates refund | Only a succeeded payment that has not been paid out. |
| `POST /api/bookings/admin/payments/{id}/payout/` | Staff marks simulated nanny payout paid | Only a succeeded payment with a pending payout on a completed booking. |

Payment responses expose amount/currency, safe method label and last four digits, simulation reference, status/timestamps, a simulated 15% commission, nanny net amount and payout state. Booking responses include the nested payment when present.

### Booking messages and unread notifications

| Endpoint | Purpose and access | Notes |
|---|---|---|
| `GET /api/bookings/conversations/` | Parent/nanny conversation summaries | Includes only the authenticated participant's accepted, in-progress or completed bookings, with counterpart name, latest message and unread count. Staff are deliberately excluded from private threads. |
| `GET /api/bookings/{id}/messages/` | Read one eligible booking thread | Participant-only. Marks unread messages from the other participant as read. |
| `POST /api/bookings/{id}/messages/` | Send a booking message | Participant-only; trimmed, nonblank body up to 2,000 characters. Pending/rejected/cancelled bookings are not eligible. |

`BookingMessage` stores the booking, sender, body, creation time and recipient read time. The frontend polls conversation summaries every 15 seconds and active messages every 8 seconds. This provides an in-app unread-message notification, not realtime delivery or external email/SMS/mobile push.

## Care requests, offers and live location

All paths start with `/api/care/` and require authentication.

| Endpoint | Who | Behaviour |
|---|---|---|
| `GET/POST requests/` | Parent | List own requests with offers, or post one: `booking_date`, `start_time`, `end_time`, `area`, `latitude`, `longitude`, `children_count`, `notes`, `offered_rate`. At most 3 open. Open for 2 hours, closing sooner if the start time arrives first (never less than 15 minutes unless the job ends). |
| `POST requests/{id}/cancel/` | Owning parent | Cancels an open request and declines its offers. |
| `GET requests/open/` | Verified nanny | Open requests with first name, area and position rounded to about 1 km. Limited to 25 km and sorted by distance when the nanny is online. |
| `POST requests/{id}/offers/` | Verified nanny | Body `rate`, optional `message`. The parent's rate accepts; any other rate counters. At most 3 submissions per request. |
| `POST offers/{id}/withdraw/` | Offering nanny | Withdraws a pending offer. |
| `POST offers/{id}/accept/` | Owning parent | Creates an accepted booking at the offer's rate and declines the other offers. Weekly availability is not required; overlaps are rejected. |
| `POST offers/{id}/decline/` | Owning parent | Declines a pending offer. |
| `GET suggested-rate/` | Parent | Median hourly rate of verified nannies. |
| `GET nannies/nearby/?lat=&lng=` | Parent | Online verified nannies within 25 km, at rounded positions. |
| `GET/PUT presence/` | Nanny | Body `is_online`, `latitude`, `longitude`. Only the latest position is kept; going offline erases it; it is ignored after 5 minutes without an update. |
| `GET bookings/{id}/tracking/` | Booking parent or nanny | Exact nanny position and care address, only from one hour before an accepted booking until its end, or while in progress. |

## Model and relationship summary

```mermaid
erDiagram
    USER ||--o| PARENT_PROFILE : has
    USER ||--o| NANNY_PROFILE : has
    NANNY_PROFILE }o--o{ SKILL : has
    NANNY_PROFILE }o--o{ LANGUAGE : speaks
    NANNY_PROFILE ||--o{ NANNY_AVAILABILITY : schedules
    NANNY_PROFILE ||--o| NANNY_VERIFICATION : submits
    NANNY_VERIFICATION ||--o{ VERIFICATION_DOCUMENT : contains
    USER ||--o{ NANNY_VERIFICATION : reviews
    PARENT_PROFILE ||--o{ BOOKING : requests
    NANNY_PROFILE ||--o{ BOOKING : receives
```

- **User:** email-login identity; names, phone, role, active/staff/superuser and verification flags. Password hash and permission M2M fields are sensitive/system-managed. Public registration currently permits all role choices.
- **ParentProfile:** one-to-one parent user; photo, private address/emergency contact and coordinates. Owner-only API. Coordinates and emergency data must never enter public nanny contracts.
- **NannyProfile:** one-to-one nanny user; public professional fields, private/editable coordinates, skills/languages, availability status. Rating totals are read-only placeholders because Review does not exist. Public visibility is gated by `User.is_verified`, but public details intentionally omit coordinates.
- **Skill / Language:** unique controlled names; many-to-many with nannies. Admin-managed only; no lookup API.
- **NannyAvailability:** nanny-owned weekly row, unique per weekday, with availability/time consistency rules.
- **NannyVerification:** one-to-one workflow record; reviewer is an optional staff User; review fields and status are service-managed. Highly sensitive.
- **VerificationDocument:** one of three unique types per verification; private image with protected delivery. Local media storage and filesystem deletion/replacement need production hardening.
- **Booking:** protected parent/nanny relationships; price/time snapshots; lifecycle timestamps and notes. Foreign keys use `PROTECT` to preserve history.

## Automated test coverage status

Source contains 64 tests: accounts 2, profiles 15, verification 21 and bookings 26. On 2026-07-24, `python manage.py test --keepdb` passed all 64 tests in 139.190 seconds against the retained PostgreSQL test database. See `PROJECT_STATUS.md` for the verification summary.
