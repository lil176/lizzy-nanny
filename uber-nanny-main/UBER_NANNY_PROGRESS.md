# Uber Nanny

## Frontend Integration Preparation

### Audit date and scope

On 2026-07-24 the repository was audited for documentation and React integration preparation only. Existing backend behavior, URL paths, migrations and tests were preserved; no frontend implementation or backend redesign was performed.

The detailed, source-verified outputs are:

- `BACKEND_API_REFERENCE.md`: endpoint contracts, authentication behavior, model/ERD summary, permissions, errors and test coverage.
- `FRONTEND_INTEGRATION_PLAN.md`: screen readiness, Lovable inspection requirements, integration structure/sequence, CORS/environment guidance and risks.
- `PROJECT_STATUS.md`: concise current status and verification results.

### Evidence-based phase status

| Phase / capability | Status at audit |
|---|---|
| Phase 1 foundation | Implemented but not fully tested in this audit |
| Phase 2 authentication | Implemented but not fully tested; no dedicated accounts tests |
| Phase 3 profiles | Implemented but not fully tested; 13 tests discovered |
| Phase 4 verification | Implemented but not fully tested; 21 tests discovered |
| Phase 5 bookings | Implemented but not fully tested; 26 tests discovered |
| React frontend integration | Not started in this repository |
| Notifications / chat / live tracking / payments | Planned future backend capabilities; not implemented |
| Maps | Partial data fields only; no map API/service |
| Reviews | Partial rating summary fields only; no Review model/API |

This classification supersedes assumptions based only on older progress entries. The current audit subsequently completed the non-destructive `--keepdb` run: all 60 tests passed in 96.647 seconds.

### Integration readiness findings

- JWT access lifetime is 30 minutes; refresh lifetime is 7 days. Rotation, blacklisting and server-side logout are absent.
- Vite development origins should be explicit (`http://localhost:5173` and `http://127.0.0.1:5173`). Current `CORS_ALLOW_ALL_ORIGINS = DEBUG` is development-only, and `.env.example` still names port 3000.
- Skills/languages have nested serializers and admin management but no lookup endpoints.
- Public nanny detail does not expose weekly availability.
- Public registration currently permits role `admin`.
- Verification review authorization is based on `is_staff`, but the current-user response does not expose that capability.
- Protected verification files require authenticated blob fetching in React; a direct image URL cannot attach a Bearer token.
- Phase 5 is genuinely present in source: Booking model/migration, services, permissions, seven URL patterns and 26 discovered tests.
- The Lovable location, derived-age display, certificates, reviews, payments, chat, active-booking tracking, favourites, and reporting experiences are intentional product scope. Preserve them as mock/disabled/coming-soon experiences and deliver supporting backend models/APIs in later phases.

### Commands executed during this audit

```powershell
uv run python manage.py check
uv run python manage.py showmigrations
uv run python manage.py test
uv run python manage.py test --keepdb
```

Because the host environment set invalid `DEBUG=release` and uv’s normal cache path was unusable, verification used a repository-local uv cache and a temporary `DEBUG=True` process override. `check` passed with zero issues. All checked-in migrations were shown as applied. The retained PostgreSQL test database was then used successfully: `--keepdb` passed all 60 tests in 96.647 seconds. The Lovable frontend production build also passed; its lint command currently fails on existing Prettier/CRLF formatting findings, which were not bulk-rewritten during this documentation-only audit.

## Scope
Phase 1 Backend Foundation, Phase 2 Authentication API, Phase 3 Parent and Nanny Profiles, and Phase 4 Nanny Identity Verification

## Updated
2026-07-21 Africa/Harare

## Phase 5 Booking Foundation and Booking Workflow

### Objective
- Add the core parent-to-nanny booking workflow.
- Allow parents to request active verified nannies.
- Allow assigned nannies to accept, reject, start, and complete bookings.
- Allow parents to cancel their own pending or accepted bookings.
- Validate nanny weekly availability before booking creation and acceptance.
- Prevent overlapping accepted or in-progress bookings for the same nanny.
- Capture hourly rate and estimated totals at booking time.

### Implementation Plan
1. Create a dedicated `bookings` app and add it to `INSTALLED_APPS`.
2. Add a normalized `Booking` model linked to `ParentProfile` and `NannyProfile`.
3. Keep workflow transitions and pricing calculations in `bookings/services.py`.
4. Add DRF serializers that prevent client-controlled parent, status, and calculated total fields.
5. Add parent, nanny, participant, and staff-aware permissions.
6. Add booking list/detail/create endpoints and explicit action endpoints.
7. Register bookings in Django admin with calculated and workflow fields read-only.
8. Add automated tests for booking creation, visibility, workflow actions, pricing, availability, and overlap behavior.

### Files Created
- `bookings/__init__.py`
- `bookings/admin.py`
- `bookings/apps.py`
- `bookings/models.py`
- `bookings/permissions.py`
- `bookings/serializers.py`
- `bookings/services.py`
- `bookings/tests.py`
- `bookings/urls.py`
- `bookings/views.py`
- `bookings/migrations/__init__.py`
- `bookings/migrations/0001_initial.py`

### Files Updated
- `uber_nanny/settings.py`
- `uber_nanny/urls.py`
- `UBER_NANNY_PROGRESS.md`

### Models and Relationships

#### Booking
- `parent` references `profiles.ParentProfile`.
- `nanny` references `profiles.NannyProfile`.
- Stores:
  - `booking_date`
  - `start_time`
  - `end_time`
  - `status`
  - `hourly_rate`
  - `estimated_hours`
  - `estimated_total`
  - `parent_notes`
  - `nanny_response_notes`
  - workflow timestamps
  - create/update timestamps
- Validates parent and nanny do not point to the same user.
- Validates new bookings start as `pending`.
- Validates booking date is not in the past on creation.
- Validates `end_time` is later than `start_time`.
- Validates only active verified nannies can receive new bookings.

### Booking Statuses
- `pending`
- `accepted`
- `rejected`
- `cancelled`
- `in_progress`
- `completed`

### Allowed Transitions
- `pending` to `accepted`
- `pending` to `rejected`
- `pending` to `cancelled`
- `accepted` to `cancelled`
- `accepted` to `in_progress`
- `in_progress` to `completed`

Disallowed examples:
- `rejected` to `accepted`
- `completed` to `cancelled`
- `pending` to `completed`
- parent-controlled acceptance or rejection
- nanny-controlled parent cancellation

Direct status editing through API serializers is not allowed. Model validation also rejects invalid status transitions.

### Pricing Calculation Decisions
- The client cannot provide `hourly_rate`, `estimated_hours`, or `estimated_total`.
- `hourly_rate` is copied from the nanny profile at booking creation as a snapshot.
- `estimated_hours` is calculated from `start_time` and `end_time`.
- `estimated_total` is calculated as `hourly_rate * estimated_hours`.
- Decimal calculations are quantized to two decimal places.
- Payment status is intentionally not implemented in this phase.

### Availability Rules
- Booking creation checks the nanny's `NannyAvailability` for the requested weekday.
- The availability record must exist.
- `is_available` must be `True`.
- Requested start and end times must fit inside the stored weekly availability range.
- The same availability checks run again when a nanny accepts a booking.
- Timezone assumption: booking dates use `timezone.localdate()` and weekly availability uses the project timezone consistently. Temporary exceptions and holiday rules are not implemented yet.

### Overlap Rules
- Pending requests may coexist.
- Accepted and in-progress bookings block overlapping creation and acceptance for the same nanny.
- Overlap condition:
  - `existing_start < requested_end`
  - `existing_end > requested_start`
- Conflicting pending requests are left pending. They become unacceptably conflicting if another overlapping request is accepted first.

### Endpoints
- `POST /api/bookings/`
- `GET /api/bookings/`
- `GET /api/bookings/{id}/`
- `POST /api/bookings/{id}/cancel/`
- `POST /api/bookings/{id}/accept/`
- `POST /api/bookings/{id}/reject/`
- `POST /api/bookings/{id}/start/`
- `POST /api/bookings/{id}/complete/`

### Permissions
- `IsParent`: only parent users can create bookings.
- `IsAssignedNanny`: reusable object permission for assigned nanny actions.
- `IsBookingParticipant`: reusable object permission for booking participants.
- `IsStaffOrBookingParticipant`: allows staff or booking participants to retrieve/action where appropriate.
- Parent users can only list their own bookings.
- Nanny users can only list bookings assigned to them.
- Staff users can list all bookings.
- Only the assigned nanny can accept or reject.
- Only the creating parent can cancel.
- Only the assigned nanny or staff can start and complete.
- Anonymous users cannot access booking endpoints.

### Migrations
- `bookings/migrations/0001_initial.py`

### Tests
- Parent can create a booking for a verified nanny.
- Unverified nanny cannot be booked.
- Nanny outside availability cannot be booked.
- Booking with invalid times is rejected.
- Booking in the past is rejected.
- Estimated hours and total are calculated correctly.
- Hourly rate is captured as a snapshot.
- Parent cannot create a booking for another parent.
- Nanny cannot create bookings.
- Parent sees only own bookings.
- Nanny sees only assigned bookings.
- Assigned nanny can accept pending booking.
- Another nanny cannot accept it.
- Assigned nanny can reject pending booking.
- Parent cannot accept or reject.
- Parent can cancel pending booking.
- Parent can cancel accepted booking.
- Cancelled booking cannot be accepted.
- Accepted booking can move to in-progress.
- In-progress booking can move to completed.
- Invalid status transitions are rejected.
- Overlapping accepted bookings are rejected.
- Overlap is rechecked during acceptance.
- Booking participants can retrieve detail.
- Unrelated users cannot retrieve detail.
- Completed records are retained and not deleted.

### Commands Executed
```powershell
uv run python manage.py makemigrations bookings
uv run python manage.py migrate
uv run python manage.py check
uv run python manage.py test bookings verification profiles
```

### Actual Results
- `uv run python manage.py makemigrations bookings`: succeeded and generated `bookings/migrations/0001_initial.py`.
- `uv run python manage.py migrate`: succeeded and applied `bookings.0001_initial`.
- `uv run python manage.py check`: `System check identified no issues (0 silenced).`
- `uv run python manage.py test bookings verification profiles`: passed with `Ran 60 tests ... OK`.

### Sample API Requests and Responses

#### Create booking request
```http
POST /api/bookings/
Authorization: Bearer <parent_access_token>
Content-Type: application/json
```

```json
{
  "nanny": 2,
  "booking_date": "2026-07-27",
  "start_time": "09:00:00",
  "end_time": "13:00:00",
  "parent_notes": "Please bring activities."
}
```

#### Create booking response
```json
{
  "id": 1,
  "parent": {
    "id": 1,
    "first_name": "Parent",
    "last_name": "User"
  },
  "nanny": {
    "id": 2,
    "first_name": "Nanny",
    "last_name": "User",
    "average_rating": "0.00"
  },
  "booking_date": "2026-07-27",
  "start_time": "09:00:00",
  "end_time": "13:00:00",
  "status": "pending",
  "hourly_rate": "25.50",
  "estimated_hours": "4.00",
  "estimated_total": "102.00",
  "parent_notes": "Please bring activities.",
  "nanny_response_notes": "",
  "accepted_at": null,
  "rejected_at": null,
  "cancelled_at": null,
  "started_at": null,
  "completed_at": null,
  "created_at": "2026-07-21T14:30:00Z",
  "updated_at": "2026-07-21T14:30:00Z"
}
```

#### Nanny reject request
```http
POST /api/bookings/1/reject/
Authorization: Bearer <nanny_access_token>
Content-Type: application/json
```

```json
{
  "nanny_response_notes": "Unavailable that morning."
}
```

#### Accept booking
```http
POST /api/bookings/1/accept/
Authorization: Bearer <assigned_nanny_access_token>
```

#### Cancel booking
```http
POST /api/bookings/1/cancel/
Authorization: Bearer <parent_access_token>
```

#### Start and complete booking
```http
POST /api/bookings/1/start/
Authorization: Bearer <assigned_nanny_or_staff_access_token>
```

```http
POST /api/bookings/1/complete/
Authorization: Bearer <assigned_nanny_or_staff_access_token>
```

### Assumptions
- Booking dates are interpreted using the project timezone.
- Bookings do not span midnight in this phase because `end_time` must be later than `start_time`.
- Starting a booking is a manual action allowed after acceptance; no booking-date or clock-window enforcement is implemented yet.
- Cancellation does not require a dedicated cancellation reason field in this phase.
- Pending requests do not block each other.

### Concurrency Limitations
- Acceptance and overlap-sensitive creation run inside `transaction.atomic()`.
- Existing overlapping active bookings are selected with `select_for_update()` before accepting or creating a booking.
- This reduces concurrent acceptance conflicts when overlapping active rows already exist.
- It does not fully guarantee serializable behavior when two transactions create or accept conflicting bookings at the exact same time and neither sees an already-active overlapping row. A future hardening pass can add database exclusion constraints or stricter transaction isolation.

### What Remains for Phase 6
- Payment intent/payment status workflow.
- Booking notification hooks.
- Booking reminders.
- Booking cancellation policy details.
- Parent/nanny messaging or chat.
- Review creation after completed bookings.

### Decisions Requiring Human Review
- Whether pending booking requests should automatically reject when a conflicting booking is accepted.
- Whether start should require the booking date and a specific allowed time window.
- Whether staff should be allowed to cancel bookings on behalf of participants.
- Whether booking price should include platform fees, minimum hours, or currency fields.

## Phase 4 Nanny Identity Verification

### Objective
- Add a dedicated nanny identity verification workflow.
- Support secure JPEG and PNG document upload for national ID front, national ID back, and selfie.
- Allow nannies to create, view, edit, submit, and manage their own draft or rejected verification documents.
- Allow staff reviewers to list, inspect, approve, and reject submissions.
- Synchronize approved/rejected verification decisions with `User.is_verified`.
- Keep verification documents out of public nanny APIs.

### Implementation Plan
1. Create a dedicated `verification` app and add it to `INSTALLED_APPS`.
2. Add `NannyVerification` for workflow state and review metadata.
3. Add `VerificationDocument` for sensitive uploaded documents with one document per required type.
4. Use `ImageField` with Pillow, extension checks, content-type checks, file-signature fallback, and a 5 MB upload size limit.
5. Add explicit service functions for submit, approve, and reject transitions using database transactions.
6. Add nanny-facing endpoints, staff-only review endpoints, and protected document file access.
7. Register models in Django admin with protected document links rather than raw file paths.
8. Add tests for permissions, upload validation, transitions, review actions, and public nanny visibility.

### Files Created
- `verification/__init__.py`
- `verification/admin.py`
- `verification/apps.py`
- `verification/models.py`
- `verification/permissions.py`
- `verification/serializers.py`
- `verification/services.py`
- `verification/tests.py`
- `verification/urls.py`
- `verification/views.py`
- `verification/migrations/__init__.py`
- `verification/migrations/0001_initial.py`

### Files Updated
- `pyproject.toml`
- `uv.lock`
- `uber_nanny/settings.py`
- `uber_nanny/urls.py`
- `UBER_NANNY_PROGRESS.md`

### Dependencies Added
- `pillow`

Reason: Phase 4 uses `ImageField` for verification documents so Django can validate uploaded image content. `uv sync` installed `pillow==12.3.0`.

### Models and Relationships

#### NannyVerification
- One-to-one relationship with `profiles.NannyProfile`.
- Stores workflow fields:
  - `status`
  - `submitted_at`
  - `reviewed_at`
  - `reviewed_by`
  - `rejection_notes`
  - `created_at`
  - `updated_at`
- Status choices:
  - `draft`
  - `pending`
  - `approved`
  - `rejected`
- Validates that verification belongs to a nanny profile.
- Validates that `reviewed_by` is staff.
- Requires `rejection_notes` when rejected.
- Clears rejection notes during approval through the approval service.
- Populates `reviewed_at` when approved or rejected.
- Enforces explicit status transitions at model level.

#### VerificationDocument
- Foreign key relationship with `NannyVerification`.
- Stores:
  - `document_type`
  - `file`
  - `uploaded_at`
  - `updated_at`
- Document type choices:
  - `national_id_front`
  - `national_id_back`
  - `selfie`
- Enforces one document per verification and document type with a database uniqueness constraint.
- Uses private, non-guessable upload names under `verification/{verification_id}/{uuid}.{ext}`.
- Accepts only JPEG and PNG files.
- Rejects unsupported content types and oversized files.

### Workflow States and Transitions

Allowed transitions:
- `draft` to `pending`
- `rejected` to `pending`
- `pending` to `approved`
- `pending` to `rejected`

Disallowed transitions include:
- `draft` to `approved`
- `draft` to `rejected`
- `approved` to `pending`
- `approved` to `rejected`
- nanny-controlled approval or rejection

Workflow actions that update both verification and user state run inside `transaction.atomic()`.

### Endpoints

#### Nanny endpoints
- `GET /api/verification/me/`
- `POST /api/verification/me/`
- `PATCH /api/verification/me/`
- `POST /api/verification/me/documents/`
- `DELETE /api/verification/me/documents/{id}/`
- `POST /api/verification/me/submit/`

#### Protected document endpoint
- `GET /api/verification/documents/{id}/file/`

#### Staff review endpoints
- `GET /api/verification/admin/submissions/`
- `GET /api/verification/admin/submissions/{id}/`
- `POST /api/verification/admin/submissions/{id}/approve/`
- `POST /api/verification/admin/submissions/{id}/reject/`

### Permissions
- `IsNanny`: restricts nanny-facing verification endpoints to authenticated nanny users.
- `IsStaffReviewer`: restricts review endpoints to authenticated users with `is_staff=True`.
- `CanAccessVerificationDocument`: allows only the submitting nanny or staff users to retrieve protected document files.
- Parents cannot create verification submissions.
- Admin-role users without `is_staff=True` cannot review submissions.
- Anonymous users cannot access verification endpoints or documents.

### Security Decisions
- Verification documents are not included in public nanny list or detail serializers.
- API serializers expose protected retrieval URLs, not raw storage paths.
- Document file retrieval is routed through authenticated object-level permission checks and `FileResponse`.
- Files are stored with UUID-based non-guessable names.
- Local media serving remains suitable only for development; it is not claimed as production-grade private storage.
- Production should use private object storage with protected signed URLs or an authenticated file proxy.

### Migrations
- `verification/migrations/0001_initial.py`

### Tests
- Parent cannot create verification.
- Nanny can create only one verification record.
- Nanny can upload all three document types.
- Duplicate document type replaces the existing document consistently.
- Unsupported file type is rejected.
- Oversized file is rejected.
- Nanny cannot access another nanny's documents.
- Anonymous users cannot access documents.
- Staff can access protected documents.
- Submission fails when required documents are missing.
- Draft submission moves to pending when complete.
- Rejected submission may be resubmitted.
- Nanny cannot approve their own submission.
- Non-staff user cannot review submissions.
- Admin approval sets status to approved.
- Admin approval sets `User.is_verified=True`.
- Rejection requires notes.
- Admin rejection sets `User.is_verified=False`.
- Invalid workflow transitions are rejected.
- Unverified nanny remains hidden from public nanny listing.
- Approved nanny appears in public nanny listing.

### Commands Executed
```powershell
uv sync
uv run python manage.py makemigrations verification
uv run python manage.py migrate
uv run python manage.py check
uv run python manage.py test verification profiles
```

### Actual Results
- `uv sync`: succeeded and installed `pillow==12.3.0`.
- `uv run python manage.py makemigrations verification`: succeeded and generated `verification/migrations/0001_initial.py`.
- `uv run python manage.py migrate`: succeeded with no remaining migrations to apply after `verification.0001_initial`.
- `uv run python manage.py check`: `System check identified no issues (0 silenced).`
- `uv run python manage.py test verification profiles`: passed with `Ran 34 tests ... OK`.

### Sample Request and Response Payloads

#### Create or retrieve own verification draft
```http
POST /api/verification/me/
Authorization: Bearer <access_token>
```

```json
{
  "id": 1,
  "status": "draft",
  "submitted_at": null,
  "reviewed_at": null,
  "rejection_notes": "",
  "documents": [],
  "created_at": "2026-07-21T11:00:00Z",
  "updated_at": "2026-07-21T11:00:00Z"
}
```

#### Upload or replace a document
```http
POST /api/verification/me/documents/
Authorization: Bearer <access_token>
Content-Type: multipart/form-data
```

Fields:
- `document_type`: `national_id_front`
- `file`: JPEG or PNG image

```json
{
  "id": 10,
  "document_type": "national_id_front",
  "uploaded_at": "2026-07-21T11:05:00Z",
  "updated_at": "2026-07-21T11:05:00Z",
  "file_url": "http://testserver/api/verification/documents/10/file/"
}
```

#### Submit verification
```http
POST /api/verification/me/submit/
Authorization: Bearer <access_token>
```

```json
{
  "id": 1,
  "status": "pending",
  "submitted_at": "2026-07-21T11:10:00Z",
  "reviewed_at": null,
  "rejection_notes": "",
  "documents": [
    {
      "id": 10,
      "document_type": "national_id_front",
      "uploaded_at": "2026-07-21T11:05:00Z",
      "updated_at": "2026-07-21T11:05:00Z",
      "file_url": "http://testserver/api/verification/documents/10/file/"
    }
  ],
  "created_at": "2026-07-21T11:00:00Z",
  "updated_at": "2026-07-21T11:10:00Z"
}
```

#### Approve submission
```http
POST /api/verification/admin/submissions/1/approve/
Authorization: Bearer <staff_access_token>
```

```json
{
  "id": 1,
  "status": "approved",
  "reviewed_at": "2026-07-21T11:20:00Z",
  "reviewed_by_email": "staff@example.com",
  "rejection_notes": "",
  "documents": [
    {
      "id": 10,
      "document_type": "national_id_front",
      "uploaded_at": "2026-07-21T11:05:00Z",
      "updated_at": "2026-07-21T11:05:00Z",
      "file_url": "http://testserver/api/verification/documents/10/file/"
    }
  ]
}
```

#### Reject submission
```http
POST /api/verification/admin/submissions/1/reject/
Authorization: Bearer <staff_access_token>
Content-Type: application/json
```

```json
{
  "rejection_notes": "The selfie does not clearly match the submitted ID."
}
```

### Assumptions and Limitations
- Verification currently supports only one active verification record per nanny.
- Approved resubmission is not implemented; it should be designed later as a deliberate re-verification workflow.
- PDF files are intentionally rejected in this phase.
- No notification delivery is triggered when a submission is approved or rejected.
- No frontend was added.

### Production Storage Notes
- Development uses Django local file storage and an authenticated file endpoint.
- Production should move verification files to private object storage.
- Production access should use short-lived signed URLs or an authenticated streaming endpoint.
- Public `MEDIA_URL` serving should not expose the verification directory in production.

### What Remains for Phase 5
- Booking request models and APIs.
- Booking conflict checks using nanny availability.
- Parent-to-nanny booking workflow states.
- Any later notification hooks for booking and verification events.

### Decisions Requiring Human Review
- Whether staff review should require a specific Django permission in addition to `is_staff=True`.
- Whether verified nannies should be allowed to start a formal re-verification flow after approval.
- Whether production storage should use signed URLs directly or stream files through Django.
- Whether document retention/deletion rules are needed after rejection or account deletion.

## Phase 3 Parent and Nanny Profiles

### Phase Objective
- Add role-specific parent and nanny profile models.
- Add reusable skills and languages for nannies.
- Add nanny availability management.
- Add authenticated profile endpoints and public read-only nanny endpoints.
- Enforce ownership and role-based access rules without changing unrelated auth behavior.

### Implementation Plan
1. Create a dedicated `profiles` app and add it to `INSTALLED_APPS`.
2. Model `ParentProfile`, `NannyProfile`, `Skill`, `Language`, and `NannyAvailability` with validation and relationship constraints.
3. Use explicit profile creation during registration so role profiles are created in one clear path without signals.
4. Add serializers, permissions, and DRF views for `/api/profiles/me/`, nanny availability, and public nanny browsing.
5. Add admin registration and focused API tests for role ownership, availability validation, and verified-only public visibility.
6. Record commands executed and results in this file.

### Files Created
- `profiles/__init__.py`
- `profiles/admin.py`
- `profiles/apps.py`
- `profiles/models.py`
- `profiles/permissions.py`
- `profiles/serializers.py`
- `profiles/tests.py`
- `profiles/urls.py`
- `profiles/views.py`
- `profiles/migrations/__init__.py`
- `profiles/migrations/0001_initial.py`

### Files Updated
- `accounts/serializers.py`
- `uber_nanny/settings.py`
- `uber_nanny/urls.py`
- `UBER_NANNY_PROGRESS.md`

### Models and Relationships Added

#### ParentProfile
- One-to-one with `accounts.User` via `user`.
- Optional `profile_photo`.
- Optional `latitude` and `longitude`.
- Address and emergency contact fields.
- Validation prevents attaching a parent profile to a non-parent user.

#### NannyProfile
- One-to-one with `accounts.User` via `user`.
- Optional `profile_photo`.
- Optional `latitude` and `longitude`.
- `bio`, `experience_years`, `hourly_rate`, and `availability_status`.
- System-managed `average_rating` and `total_reviews`.
- Many-to-many relationships to `Skill` and `Language`.
- Validation prevents attaching a nanny profile to a non-nanny user.
- Verification continues to use `User.is_verified`; no duplicate verification field was added to the profile.

#### Skill
- Reusable lookup model with unique `name`.
- Linked to `NannyProfile` through a many-to-many relationship.

#### Language
- Reusable lookup model with unique `name`.
- Linked to `NannyProfile` through a many-to-many relationship.

#### NannyAvailability
- Foreign key to `NannyProfile`.
- Controlled day-of-week choices.
- Unique constraint on `nanny` and `day_of_week`.
- Validation requires `end_time > start_time` when `is_available=True`.
- Validation requires null times when `is_available=False`.

### Profile Creation Strategy
- Chosen approach: explicit profile creation during registration.
- Implementation: `accounts.RegisterSerializer.create()` now calls `create_role_profile_for_user(user)`.
- Reason: it keeps role-profile creation in the same transaction path as user registration, avoids implicit signal side effects, and is easier to test.
- Parent registrations create `ParentProfile`.
- Nanny registrations create `NannyProfile`.
- Admin users do not receive a role-specific profile.

### Migrations Created
- `profiles/migrations/0001_initial.py`

### Endpoints Added
- `GET /api/profiles/me/`
- `PATCH /api/profiles/me/`
- `GET /api/profiles/me/availability/`
- `POST /api/profiles/me/availability/`
- `PATCH /api/profiles/me/availability/{id}/`
- `DELETE /api/profiles/me/availability/{id}/`
- `GET /api/profiles/nannies/`
- `GET /api/profiles/nannies/{id}/`

### Permissions Added
- Authenticated access is required for `/api/profiles/me/`.
- Only nanny users may access availability endpoints.
- Availability records are queryset-scoped to the authenticated nanny's own profile.
- Public nanny endpoints are read-only.
- Parent and nanny profile updates are restricted by role-aware serializer validation and the `/me/` endpoint structure, which only exposes the authenticated user's own role profile.

### Public Nanny Listing Decision
- Public nanny list and detail endpoints return only verified nannies where `User.is_verified=True`.
- Reason: the product is trust-focused, and unverified nanny profiles should not appear publicly before the dedicated verification phase is implemented.

### Basic Public Filters Added
- `skill`
- `language`
- `availability_status`
- `minimum_rating`
- `maximum_hourly_rate`

### Tests Added
- Parent profile is created when a parent registers.
- Nanny profile is created when a nanny registers.
- Admin user does not receive a role profile.
- Parent can retrieve and update own profile.
- Nanny can retrieve and update own profile.
- Parent cannot use availability endpoints.
- Nanny can manage only own availability records.
- Duplicate availability for the same day is rejected.
- Invalid start and end times are rejected.
- Unverified nannies do not appear publicly.
- Verified nannies appear publicly.
- Users cannot update another user's public profile.
- Admin users receive a clear message that no role-specific profile exists.

### Commands Executed
```powershell
uv run python manage.py makemigrations profiles
uv run python manage.py migrate
uv run python manage.py check
uv run python manage.py test profiles
```

### Test Results
- `uv run python manage.py makemigrations profiles`: succeeded and generated `profiles/migrations/0001_initial.py`.
- `uv run python manage.py migrate`: succeeded.
- `uv run python manage.py check`: `System check identified no issues (0 silenced).`
- `uv run python manage.py test profiles`: passed with `Ran 13 tests ... OK`.

### Assumptions and Warnings
- `profile_photo` uses a validated `FileField` in this phase. This avoids introducing a Pillow dependency just to unblock profile APIs and tests in the current environment.
- No booking conflict logic was added to availability; this model is only prepared for later booking work.
- No review aggregation logic was added; `average_rating` and `total_reviews` remain system-managed placeholders.
- Exact nanny latitude and longitude are stored privately on the profile and are not exposed publicly in this phase.
- No skill or language seed command was added because the project does not yet have an established seeding workflow.

### Sample API Request and Response Payloads

#### Parent profile update request
```json
{
  "address": "12 Parent Street",
  "emergency_contact_name": "Alice Smith",
  "emergency_contact_phone": "+15550001111",
  "latitude": "-17.825200",
  "longitude": "31.033500"
}
```

#### Parent profile response
```json
{
  "id": 1,
  "user": 1,
  "profile_photo": null,
  "address": "12 Parent Street",
  "emergency_contact_name": "Alice Smith",
  "emergency_contact_phone": "+15550001111",
  "latitude": "-17.825200",
  "longitude": "31.033500",
  "created_at": "2026-07-21T10:00:00Z",
  "updated_at": "2026-07-21T10:05:00Z"
}
```

#### Nanny profile update request
```json
{
  "bio": "Experienced caregiver with newborn care training.",
  "experience_years": 5,
  "hourly_rate": "25.50",
  "availability_status": "available",
  "skill_ids": [1, 2],
  "language_ids": [1]
}
```

#### Nanny profile response
```json
{
  "id": 2,
  "user": 2,
  "profile_photo": null,
  "bio": "Experienced caregiver with newborn care training.",
  "experience_years": 5,
  "hourly_rate": "25.50",
  "latitude": null,
  "longitude": null,
  "availability_status": "available",
  "average_rating": "0.00",
  "total_reviews": 0,
  "skills": [
    {
      "id": 1,
      "name": "First Aid",
      "created_at": "2026-07-21T10:00:00Z"
    },
    {
      "id": 2,
      "name": "Newborn Care",
      "created_at": "2026-07-21T10:00:00Z"
    }
  ],
  "languages": [
    {
      "id": 1,
      "name": "English",
      "created_at": "2026-07-21T10:00:00Z"
    }
  ],
  "availability": [],
  "created_at": "2026-07-21T10:00:00Z",
  "updated_at": "2026-07-21T10:05:00Z"
}
```

#### Availability create request
```json
{
  "day_of_week": "monday",
  "start_time": "09:00:00",
  "end_time": "17:00:00",
  "is_available": true
}
```

#### Public nanny list item
```json
{
  "id": 2,
  "first_name": "Ada",
  "last_name": "Nanny",
  "profile_photo": null,
  "bio": "Experienced caregiver with newborn care training.",
  "experience_years": 5,
  "hourly_rate": "25.50",
  "availability_status": "available",
  "average_rating": "0.00",
  "total_reviews": 0,
  "skills": [
    {
      "id": 1,
      "name": "First Aid",
      "created_at": "2026-07-21T10:00:00Z"
    }
  ],
  "languages": [
    {
      "id": 1,
      "name": "English",
      "created_at": "2026-07-21T10:00:00Z"
    }
  ]
}
```

### What Remains for the Verification Phase
- Dedicated nanny verification document models and upload endpoints.
- Admin review and approval workflow for verification.
- Verified-state transitions beyond the existing `User.is_verified` flag.
- Any public-facing verification badges or richer trust indicators.

### Decisions That Need Human Review
- Whether `profile_photo` should remain a validated `FileField` or move to `ImageField` once Pillow is added intentionally.
- Whether public nanny detail should expose schedule blocks directly or keep availability limited to summary status until booking rules are defined.
- Whether parent address should eventually be normalized into separate structured location fields.

## Login Bug Fix

- Bug: `POST /api/auth/login/` was failing with `AttributeError: 'EmailTokenObtainPairSerializer' object has no attribute '_meta'`.
- Cause: `EmailTokenObtainPairSerializer.username_field` was set to `User.email`, which is a Django field descriptor. Simple JWT expects the authentication field name as a string.
- Fix applied: changed `username_field` from `User.email` to `User.USERNAME_FIELD` in `accounts/serializers.py`.
- Confirmed custom user model setting in `accounts/models.py`: `USERNAME_FIELD = "email"`.
- Retest in Postman: `POST http://127.0.0.1:8000/api/auth/login/`
- Migration impact: none. This change only updates serializer code and does not modify models or schema.

## Phase 2 Authentication API Update

### Current Project State Before Phase 2
- The project already had a custom `accounts.User` model.
- PostgreSQL settings, DRF, Simple JWT, and environment variable support were already configured.
- No registration, login, token refresh, or authenticated user endpoints existed yet.

### Phase 2 Implementation Plan
1. Add serializers for registration, current user output, and JWT login.
2. Add account API views with explicit permissions.
3. Wire auth endpoints under `/api/auth/`.
4. Keep the code modular so role-based permissions can be added later.
5. Update this progress file with endpoints, payload examples, and next commands.

### Phase 2 Files Created
- `accounts/serializers.py`
- `accounts/views.py`
- `accounts/urls.py`

### Phase 2 Files Updated
- `uber_nanny/urls.py`
- `UBER_NANNY_PROGRESS.md`

### Endpoints Added
- `POST /api/auth/register/`
- `POST /api/auth/login/`
- `POST /api/auth/refresh/`
- `GET /api/auth/me/`

### Important Phase 2 Code Changes

#### Registration
- Added `RegisterSerializer` for user creation with:
  - unique email validation
  - password confirmation validation
  - Django password validation via `validate_password`
  - role validation against `accounts.User.Role`
- Added `RegisterView` as an open endpoint for unauthenticated users.
- Passwords are never returned in responses.

#### Login
- Added `EmailTokenObtainPairSerializer` extending Simple JWT.
- Login uses the custom user model's email-based authentication.
- JWT responses now include:
  - `access`
  - `refresh`
  - `user`

#### Current User
- Added `UserDetailSerializer` for returning basic authenticated user details.
- Added protected `CurrentUserView` requiring JWT authentication.

### Sample Request and Response Payloads

#### Register request
```json
{
  "email": "parent@example.com",
  "password": "StrongPass123!",
  "password_confirmation": "StrongPass123!",
  "first_name": "Ada",
  "last_name": "Smith",
  "phone_number": "+15551234567",
  "role": "parent"
}
```

#### Register response
```json
{
  "id": 1,
  "email": "parent@example.com",
  "first_name": "Ada",
  "last_name": "Smith",
  "phone_number": "+15551234567",
  "role": "parent",
  "is_verified": false,
  "is_active": true,
  "created_at": "2026-07-02T12:00:00Z",
  "updated_at": "2026-07-02T12:00:00Z"
}
```

#### Login request
```json
{
  "email": "parent@example.com",
  "password": "StrongPass123!"
}
```

#### Login response
```json
{
  "refresh": "<refresh_token>",
  "access": "<access_token>",
  "user": {
    "id": 1,
    "email": "parent@example.com",
    "first_name": "Ada",
    "last_name": "Smith",
    "phone_number": "+15551234567",
    "role": "parent",
    "is_verified": false,
    "is_active": true,
    "created_at": "2026-07-02T12:00:00Z",
    "updated_at": "2026-07-02T12:00:00Z"
  }
}
```

#### Token refresh request
```json
{
  "refresh": "<refresh_token>"
}
```

#### Me response
```json
{
  "id": 1,
  "email": "parent@example.com",
  "first_name": "Ada",
  "last_name": "Smith",
  "phone_number": "+15551234567",
  "role": "parent",
  "is_verified": false,
  "is_active": true,
  "created_at": "2026-07-02T12:00:00Z",
  "updated_at": "2026-07-02T12:00:00Z"
}
```

### Commands and Tests To Run Next
```powershell
uv sync
uv run python manage.py makemigrations
uv run python manage.py migrate
uv run python manage.py runserver
```

#### Manual API checks
```powershell
curl -X POST http://127.0.0.1:8000/api/auth/register/ `
  -H "Content-Type: application/json" `
  -d "{\"email\":\"parent@example.com\",\"password\":\"StrongPass123!\",\"password_confirmation\":\"StrongPass123!\",\"first_name\":\"Ada\",\"last_name\":\"Smith\",\"phone_number\":\"+15551234567\",\"role\":\"parent\"}"
```

```powershell
curl -X POST http://127.0.0.1:8000/api/auth/login/ `
  -H "Content-Type: application/json" `
  -d "{\"email\":\"parent@example.com\",\"password\":\"StrongPass123!\"}"
```

```powershell
curl http://127.0.0.1:8000/api/auth/me/ `
  -H "Authorization: Bearer <access_token>"
```

## Current Project State Before Changes
- The repository contained the base Django scaffold only.
- Settings were stored in a single file: `uber_nanny/settings.py`.
- Django was still using the default `auth.User`.
- The database configuration pointed to SQLite with `db.sqlite3`.
- Django REST Framework, Simple JWT, PostgreSQL driver support, and CORS middleware were not configured.
- No business apps or authentication APIs existed yet.

## Implementation Plan
1. Create an `accounts` app and define a custom `User` model before project migrations are finalized.
2. Add a custom user manager that supports email-based authentication and superuser creation.
3. Replace hardcoded settings with environment-variable configuration.
4. Reconfigure the database for PostgreSQL.
5. Add Django REST Framework, Simple JWT, and CORS support to the project settings.
6. Add a `.env.example` file to document the required environment variables.
7. Record progress, assumptions, and next steps in this file.

## Files Created
- `accounts/__init__.py`
- `accounts/admin.py`
- `accounts/apps.py`
- `accounts/managers.py`
- `accounts/models.py`
- `accounts/migrations/__init__.py`
- `accounts/migrations/0001_initial.py`
- `.env.example`
- `UBER_NANNY_PROGRESS.md`
- `static/.gitkeep`
- `media/.gitkeep`

## Files Updated
- `pyproject.toml`
- `uber_nanny/settings.py`
- `uber_nanny/urls.py`

## Packages Added
- `django-cors-headers`
- `djangorestframework`
- `djangorestframework-simplejwt`
- `psycopg2-binary`
- `python-decouple`

## Important Code Changes Made

### Custom User Model
- Added `accounts.User` based on `AbstractBaseUser` and `PermissionsMixin`.
- Configured `email` as the login identifier with `USERNAME_FIELD = "email"`.
- Removed dependency on `username` by not defining a username field at all.
- Added fields required for Phase 1:
  - `email`
  - `first_name`
  - `last_name`
  - `phone_number`
  - `role`
  - `is_verified`
  - `is_active`
  - `is_staff`
  - `created_at`
  - `updated_at`

### Custom User Manager
- Added `UserManager` with:
  - `create_user()`
  - `create_superuser()`
- Superuser creation enforces `is_staff=True` and `is_superuser=True`.

### Authentication Settings
- Set `AUTH_USER_MODEL = "accounts.User"` in settings.
- Added DRF authentication defaults using JWT and session authentication.
- Added baseline `SIMPLE_JWT` configuration.

### Environment Variable Support
- Replaced hardcoded secret/debug/host values with `python-decouple`.
- Added support for:
  - `SECRET_KEY`
  - `DEBUG`
  - `ALLOWED_HOSTS`
  - `DB_NAME`
  - `DB_USER`
  - `DB_PASSWORD`
  - `DB_HOST`
  - `DB_PORT`
  - `CORS_ALLOWED_ORIGINS`

### PostgreSQL Configuration
- Switched `DATABASES["default"]` from SQLite to PostgreSQL.
- Configured the connection using environment variables.

### Project Settings and Middleware
- Added `accounts`, `rest_framework`, and `corsheaders` to `INSTALLED_APPS`.
- Added `corsheaders.middleware.CorsMiddleware` near the top of `MIDDLEWARE`.
- Added static and media basics:
  - `STATIC_URL`
  - `STATIC_ROOT`
  - `STATICFILES_DIRS`
  - `MEDIA_URL`
  - `MEDIA_ROOT`

### URL Configuration
- Kept the project limited to the Django admin.
- Added development media serving in `DEBUG` mode.

## Migration Notes
- The safest time to switch to a custom user model is before creating real app migrations that depend on `auth.User`.
- This repository is still early enough that the switch is low risk.
- If you have not created meaningful project data yet, the safest path is:
  1. Remove the old SQLite file if it only contains scaffold data.
  2. Generate fresh migrations after dependencies are installed.
  3. Run migrations against PostgreSQL from a clean state.
- If any migrations already reference `auth.User`, do not keep layering changes on top of them. Reset the initial migration state first if no real data must be preserved.

## Commands You Should Run Next

### 1. Install packages
```powershell
uv sync
```

### 2. Create a local environment file
```powershell
Copy-Item .env.example .env
```

### 3. Update `.env` with your real PostgreSQL credentials
- Set `SECRET_KEY`
- Set `DEBUG`
- Set `ALLOWED_HOSTS`
- Set `DB_NAME`
- Set `DB_USER`
- Set `DB_PASSWORD`
- Set `DB_HOST`
- Set `DB_PORT`
- Set `CORS_ALLOWED_ORIGINS`

### 4. If the existing SQLite scaffold data is disposable, remove the old local database file
```powershell
Remove-Item db.sqlite3
```

### 5. Confirm the checked-in migration state
```powershell
uv run python manage.py makemigrations
```

### 6. Apply migrations to PostgreSQL
```powershell
uv run python manage.py migrate
```

### 7. Create a superuser
```powershell
uv run python manage.py createsuperuser
```

### 8. Test the PostgreSQL connection
```powershell
uv run python manage.py shell -c "from django.db import connection; connection.ensure_connection(); print(connection.settings_dict['ENGINE'], connection.settings_dict['NAME'])"
```

### 9. Run the development server
```powershell
uv run python manage.py runserver
```

## Warnings and Assumptions
- This update assumes no production data exists yet.
- The old `db.sqlite3` file is now obsolete because settings point to PostgreSQL.
- `python-decouple` and the new packages must be installed before Django management commands will work.
- `static/` and `media/` placeholders were added for predictable static/media paths.
- JWT is configured at the settings layer only. No token endpoints were added in this phase.

## What Remains for the Next Phase
- Password reset flow
- Email verification flow
- Role-specific profile models
- Permission classes and protected API routes
- Serializer and view structure for authentication
