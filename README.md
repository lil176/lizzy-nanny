# SafeNest (Nanny Go)

SafeNest is a childcare marketplace for parents and nannies. Parents can discover verified nanny profiles and request bookings; nannies can manage profiles, availability, and verification submissions; staff can review nanny verification and manage booking workflows.

The project contains a Django REST API and a React frontend. The frontend is built with React 19, TypeScript, TanStack Start, Vite, and Tailwind CSS. The backend uses Django 6, Django REST Framework, JWT authentication, and PostgreSQL (or SQLite for local development).

## Features

- Parent and nanny registration and login with role-aware pages.
- Public browsing of verified nanny profiles, skills, languages, and availability.
- Parent profile management and booking requests.
- Nanny profile, weekly availability, photo, and identity-verification management.
- Staff review of nanny verification submissions and booking lifecycle actions.
- JWT-protected frontend/API communication.

Some screens, including payments, messaging, reviews, and live tracking, are not fully backed by production services. See [Project Status](SafeNest/PROJECT_STATUS.md) and the [API reference](SafeNest/BACKEND_API_REFERENCE.md) for implementation details and current limitations.

## Requirements

- Python 3.14 or newer
- [uv](https://docs.astral.sh/uv/)
- Node.js 22 or newer and npm
- PostgreSQL 16 or newer for the recommended database setup

SQLite can be used to try the backend locally without installing PostgreSQL.

## Installation and setup

The complete guide, including PostgreSQL setup, demo accounts, and troubleshooting, is in [SafeNest/LOCAL_INSTALLATION.md](SafeNest/LOCAL_INSTALLATION.md). The quick start below uses SQLite.

### 1. Get the code

```powershell
git clone https://github.com/lil176/lizzy-nanny.git
cd lizzy-nanny\SafeNest
```

### 2. Configure and run the Django API

In PowerShell, create the backend environment file:

```powershell
Copy-Item .env.example .env
```

Edit `.env` for SQLite local development:

```dotenv
SECRET_KEY=replace-with-a-long-random-local-secret
DEBUG=True
ALLOWED_HOSTS=127.0.0.1,localhost
DB_ENGINE=sqlite
CORS_ALLOWED_ORIGINS=http://127.0.0.1:8080,http://localhost:8080
```

With SQLite selected, the PostgreSQL settings in `.env` are not used. Do not commit `.env` or use development secrets in production.

Install dependencies, create the database tables, and optionally load demo data:

```powershell
uv sync
uv run python manage.py migrate
uv run python manage.py seed_demo_ecosystem
```

Start the API and leave this terminal running:

```powershell
uv run python manage.py runserver 127.0.0.1:8000
```

### 3. Run the frontend

Open a second terminal in the `SafeNest` directory:

```powershell
cd safe-nanny-go
Copy-Item .env.example .env.local
npm install
npm run dev -- --host 127.0.0.1 --port 8080
```

The frontend reads `VITE_API_BASE_URL` from `.env.local`; the checked-in example points to `http://127.0.0.1:8000`. Open <http://127.0.0.1:8080/> in a browser. Keep both the API and frontend terminals running.

For production, configure PostgreSQL and use secure secrets, `DEBUG=False`, restricted hosts and CORS origins, HTTPS, and a production application server. The Django development server is for local use only.

## Running checks

Run the backend tests from `SafeNest`:

```powershell
uv run python manage.py test
```

Run the frontend tests and production build from `SafeNest\safe-nanny-go`:

```powershell
npm test -- --run
npm run build
```

## Short demo walkthrough

With the backend and frontend running, and demo data loaded:

1. Open `/discover` to browse verified nanny profiles.
2. Select a nanny to view their profile and availability.
3. Register or sign in as a parent, then submit a booking request.
4. Open `/dashboard` to review the parent's bookings and profile.
5. Sign in as a demo nanny and open `/nanny-dashboard` to manage booking requests, or `/nanny-profile` to manage profile and verification details.
6. A staff reviewer can open `/admin` to review verification submissions.

The local demo account credentials are listed in [SafeNest/LOCAL_INSTALLATION.md](SafeNest/LOCAL_INSTALLATION.md). These accounts are for local development only. This walkthrough is a text demo; the repository does not currently include dedicated product screenshots.

## AI integration

**No AI provider or AI API is currently integrated.** The application does not send user data to OpenAI, Google, Anthropic, or another generative-AI service. It does not use AI to select nannies, assess caregiver suitability, review identity documents, approve users, or make booking decisions. Matching and verification workflows use the application's existing data and human review; no AI-generated childcare advice is provided.

As a result, there are no AI API keys or AI-powered features to configure. Future AI functionality would need to be explicitly designed, disclosed, and tested before being enabled. It must not replace human verification or parental judgment, and must not make safety-critical decisions automatically.

## Ethical and responsible AI

Because AI is not currently used, the application avoids AI-specific profiling or automated decision-making at this time. The project still handles sensitive information, including household/contact details and identity-verification documents:

- Collect and access personal information only for the application's stated childcare and verification workflows.
- Keep identity documents and private profile details access-controlled; do not include sensitive information in public demos, screenshots, logs, or AI prompts.
- Treat nanny discovery and platform verification as limited signals, not guarantees of safety or quality. Parents should make their own decisions and follow appropriate safeguarding practices.
- Any future AI feature must be clearly disclosed, minimize and protect its input data, be evaluated for bias and unequal outcomes, provide a human review or appeal path, and never be the sole basis for caregiver approval, rejection, or ranking.

## Documentation

- [Local installation guide](SafeNest/LOCAL_INSTALLATION.md)
- [Backend API reference](SafeNest/BACKEND_API_REFERENCE.md)
- [Frontend integration plan](SafeNest/FRONTEND_INTEGRATION_PLAN.md)
- [Project status](SafeNest/PROJECT_STATUS.md)
