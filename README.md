# SafeNest (Nanny Go)

A childcare marketplace that helps parents find verified nannies and request care, and gives nannies a way to build a trusted profile and manage bookings. Staff review identity and qualification submissions before a nanny appears in the marketplace.

SafeNest is a capstone project with a Django REST API, a React (TanStack Start) frontend, and one AI-assisted feature: a **nanny bio writer** powered by the Claude API.

![Nanny Go home page](docs/screenshots/01-home.png)

## Contents

- [Overview](#overview)
- [Technology stack](#technology-stack)
- [Installation and local setup](#installation-and-local-setup)
- [Configuration](#configuration)
- [Run tests and build](#run-tests-and-build)
- [Demo walkthrough](#demo-walkthrough)
- [Screenshots](#screenshots)
- [AI integration](#ai-integration)
- [Ethical and responsible AI](#ethical-and-responsible-ai)
- [Project layout](#project-layout)
- [Known limitations](#known-limitations)
- [Further documentation](#further-documentation)

## Overview

**The problem:** families struggle to judge whether a caregiver is trustworthy, and good nannies struggle to prove it. SafeNest makes verification a visible part of the product.

**Who uses it**

| Role | What they can do |
|---|---|
| Parent | Browse verified nannies with filters, request care on a map with a proposed hourly price, track booking status, save favourites, message nannies once a booking is confirmed |
| Nanny | Build a public profile (bio, skills, languages, service area, availability, qualifications), submit identity verification, accept or counter care requests, manage bookings |
| Staff | Review identity and qualification submissions and approve or reject them |

**Key features**

- Parent and nanny registration with JWT sign-in; admin accounts cannot be self-registered.
- Verified-only public marketplace: only nannies approved by staff are listed.
- Search and filters by skill, language, rate, experience, rating and availability, with a map view.
- Care requests with a parent-proposed price, nanny accept or counter-offer, and a booking lifecycle (request, accept, start, complete, cancel).
- Identity-document and qualification review workflow for staff.
- Privacy by design: coordinates and dates of birth are private; parents see only an age range and a coarse service area.
- **AI bio writer** for nannies (see [AI integration](#ai-integration)).

Payments are sandbox-only, and live tracking and push notifications are not connected to production services. See [Known limitations](#known-limitations).

## Technology stack

| Layer | Technology |
|---|---|
| Backend | Python 3.14, Django 6, Django REST Framework, SimpleJWT, django-cors-headers |
| Database | PostgreSQL 16+ (recommended); SQLite for quick local runs |
| File storage | Local disk, or any private S3-compatible bucket via django-storages |
| Frontend | React 19, TypeScript, TanStack Start / Router / Query, Vite, Tailwind CSS 4, shadcn/ui |
| Maps | Leaflet with OpenStreetMap tiles |
| AI | Claude API (Anthropic Messages API) over HTTPS |
| Tooling | uv (Python packages), npm, Vitest, Django test runner |
| Hosting | Vercel (see the [deployment guide](docs/DEPLOYMENT.md)) |

## Installation and local setup

**Requirements:** Python 3.14+, [uv](https://docs.astral.sh/uv/), Node.js 22+ with npm. PostgreSQL 16+ is optional; these steps use SQLite. For PostgreSQL, see [docs/LOCAL_INSTALLATION.md](docs/LOCAL_INSTALLATION.md).

### 1. Get the project

```powershell
git clone https://github.com/lil176/lizzy-nanny.git
cd lizzy-nanny
```

### 2. Start the backend

```powershell
cd backend
Copy-Item .env.example .env
```

Edit `backend/.env` (see [Configuration](#configuration)):

```dotenv
SECRET_KEY=replace-with-a-long-random-local-secret
DEBUG=True
ALLOWED_HOSTS=127.0.0.1,localhost
DB_ENGINE=sqlite
CORS_ALLOWED_ORIGINS=http://127.0.0.1:8080,http://localhost:8080
```

Then install, migrate, load demo data and run:

```powershell
uv sync
uv run python manage.py migrate
uv run python manage.py seed_demo_ecosystem
uv run python manage.py runserver 127.0.0.1:8000
```

Keep this terminal running.

### 3. Start the frontend

In a second terminal from the repository root:

```powershell
cd frontend
Copy-Item .env.example .env.local
npm install
npm run dev -- --host 127.0.0.1 --port 8080
```

Open <http://127.0.0.1:8080/>.

## Configuration

Never commit `.env` or `.env.local`; both are git-ignored. Use strong secrets, `DEBUG=False`, restricted hosts and CORS origins, and HTTPS in production.

| Variable | Where | Purpose |
|---|---|---|
| `SECRET_KEY` | backend | Django secret key (required) |
| `DEBUG`, `ALLOWED_HOSTS` | backend | Standard Django settings |
| `DB_ENGINE` | backend | `sqlite` for local, otherwise PostgreSQL with `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` |
| `CORS_ALLOWED_ORIGINS` | backend | Frontend origins allowed to call the API |
| `FRONTEND_URL` | backend | Base URL used in password-reset links |
| `ANTHROPIC_API_KEY` | backend | **Optional.** Enables the AI bio writer. Leave blank to disable |
| `AI_MODEL` | backend | Optional model override (default `claude-haiku-5-5`) |
| `VITE_API_BASE_URL` | frontend | URL of the Django API (default `http://127.0.0.1:8000`) |

## Run tests and build

```powershell
# Backend, from backend/
uv run python manage.py test

# Frontend, from frontend/
npm test -- --run
npm run build
```

The backend suite covers authentication, profile ownership, bookings, verification, and the AI endpoint. The AI tests mock the provider, so they need no API key or network access.

## Demo walkthrough

After starting both services with demo data loaded (credentials below are for **local development only**):

| Role | Email | Password |
|---|---|---|
| Parent | `tendai.parent@ubernanny.local` | `DemoParent123!` |
| Nanny | `chipo.nanny@ubernanny.local` | `DemoNanny123!` |
| Staff | `admin@ubernanny.local` | `UberAdmin123!` |

1. **Browse:** open `/discover` and filter nannies by skill, rate or availability.
2. **View a profile:** select a nanny to see skills, languages and availability.
3. **Request care:** sign in as the parent, open `/request` (or press **Book now**), choose a spot on the map, set date, time and price, and send the request.
4. **Track it:** open `/dashboard` to see the parent's bookings and their status.
5. **Respond as a nanny:** sign out, sign in as the nanny, and use `/nanny-dashboard` to accept, start and complete the booking.
6. **Use the AI feature:** as the nanny, open `/nanny-profile`, click **Draft with AI** beside "About you", edit the draft, and press Save. This needs `ANTHROPIC_API_KEY`.
7. **Verify as staff:** sign in as the staff user and open `/admin` to review verification submissions.

## Screenshots

| | |
|---|---|
| ![Home page](docs/screenshots/01-home.png)<br>Home page | ![Log in](docs/screenshots/02-login.png)<br>Log in |
| ![Sign up](docs/screenshots/03-sign-up.png)<br>Sign up as a parent or nanny | ![Parent dashboard](docs/screenshots/04-parent-dashboard.png)<br>Parent dashboard |
| ![Find a nanny](docs/screenshots/05-find-a-nanny.png)<br>Verified nannies with filters | ![Request care](docs/screenshots/06-request-care.png)<br>Request care with a map and proposed price |
| ![Messages](docs/screenshots/07-messages.png)<br>Messages for confirmed bookings | ![Nanny dashboard](docs/screenshots/08-nanny-dashboard.png)<br>Nanny dashboard |
| ![Care requests](docs/screenshots/09-nanny-care-requests.png)<br>Nanny care requests map | |

## AI integration

SafeNest includes one AI feature: a **nanny bio writer**.

- **What it does:** on `/nanny-profile`, a nanny clicks **Draft with AI** next to "About you". The backend asks the Claude API (Anthropic Messages API, default model `claude-haiku-5-5`, configurable with `AI_MODEL`) to write a short first-person bio. The draft appears in the text box for the nanny to edit; **nothing is saved until the nanny presses Save**.
- **Endpoint:** `POST /api/profiles/me/bio-draft/` (nanny only, limited to 10 requests per hour). Code: [backend/profiles/ai.py](backend/profiles/ai.py).
- **Data sent to the provider:** years of experience, skill names, language names, coarse service area, and the nanny's existing bio text if present. **Never sent:** name, email, phone, date of birth, coordinates, addresses, identity documents, or anything about children or parents.
- **Setup:** set `ANTHROPIC_API_KEY` in `backend/.env`. With no key, the app works normally and the button reports that AI drafting is unavailable.
- **Limitations:** drafts can be generic, repetitive or factually wrong, so the nanny must verify every statement. Output is English only, depends on a third-party service being reachable, and is rate limited. The UI labels text as an AI-generated draft until it is edited.
- **Not used for:** ranking nannies, assessing suitability, reviewing identity documents, approving users, booking decisions, or childcare advice.

### With more time, SafeNest could add

- **Parent match explainer:** parents describe their needs in plain language and receive a summary of which listed nannies fit and why, without ranking for safety.
- **Booking message assistant:** suggested replies in booking chat that the user reviews and sends manually.
- **Staff verification assistant:** flag unreadable or mismatched ID photos for a human reviewer. It would only prioritise or annotate, never approve or reject.
- **Content moderation:** screen bios and messages for contact-detail sharing or unsafe content, with human appeal.
- **Evaluation and safeguards:** bias testing across languages and backgrounds, privacy-preserving usage logs, translation into local languages, and caching to reduce cost.

## Ethical and responsible AI

AI in SafeNest is limited to drafting assistance. The application handles sensitive information, including household contact details and identity-verification documents:

- **Human in control:** AI never publishes, approves or decides anything. The nanny reviews, edits and saves the text, and staff alone verify identity.
- **Data minimisation:** only the non-sensitive public profile fields listed above are sent to the AI provider. Identity documents, private details and personal identifiers are never included in prompts, logs, demos or screenshots.
- **Transparency:** the UI states that a draft is AI-generated and not yet saved, and explains what data the AI sees. A profile or verification status is a limited platform signal, not a guarantee of safety or quality; parents should make their own decisions and follow appropriate safeguarding practices.
- **Honesty:** the prompt forbids invented qualifications and safety guarantees, but models can still err, which is why review is mandatory.
- **Fairness and future AI:** before adding any further AI, disclose its purpose and limitations, minimise input data, evaluate for bias and unequal outcomes, and provide human review and a way to challenge consequential decisions. AI must never be the sole basis for caregiver approval, rejection or ranking.

## Project layout

| Path | Contents |
|---|---|
| `backend/` | Django project (`SafeNest/`) and apps: `accounts`, `profiles`, `bookings`, `care`, `verification`, `safety` |
| `backend/profiles/ai.py` | AI bio drafting |
| `frontend/` | React app: `src/routes` (pages), `src/components`, `src/lib` (API client and data hooks) |
| `docs/` | Installation guide, API reference, deployment, project status, screenshots |

## Known limitations

- Payments are sandbox-only; no real money moves.
- Live location tracking and push notifications are not connected to production services.
- Marketing figures on the landing page (family and nanny counts, rating) are placeholders, not live statistics.
- Verification is a staff review of submitted documents, not a formal background check.

Check [Project Status](docs/PROJECT_STATUS.md) and the [API reference](docs/BACKEND_API_REFERENCE.md) for implementation detail.

## Further documentation

- [Local installation and demo accounts](docs/LOCAL_INSTALLATION.md)
- [Backend API reference](docs/BACKEND_API_REFERENCE.md)
- [Deployment guide](docs/DEPLOYMENT.md)
- [Frontend integration plan](docs/FRONTEND_INTEGRATION_PLAN.md)
- [Project status](docs/PROJECT_STATUS.md)
