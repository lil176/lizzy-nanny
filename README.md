# SafeNest

SafeNest (also called Nanny Go) is a childcare marketplace that helps parents discover verified nanny profiles and request bookings. Nannies can manage their profiles, availability, and verification submissions. Staff can review verification submissions and manage booking workflows.

The application has a Django REST API and a React frontend built with TanStack Start, TypeScript, and Vite. Django REST Framework and JWT authentication power the API. PostgreSQL is the recommended database; SQLite is available for local development.

## Project layout

| Directory | Contents |
|---|---|
| `backend/` | Django project, API apps, migrations, and backend configuration |
| `frontend/` | React web application |
| `docs/` | Installation guide, API reference, deployment instructions, and project notes |

## Features

- Parent and nanny registration and sign-in.
- Browse verified nanny profiles, skills, languages, and availability.
- Parent profiles and booking requests.
- Nanny profile, availability, and identity-verification workflows.
- Staff review of verification submissions.

Payments, chat, reviews, and live tracking are not all connected to production services. Check [Project Status](docs/PROJECT_STATUS.md) and the [API reference](docs/BACKEND_API_REFERENCE.md) for current implementation details.

## Requirements

- Python 3.14 or newer
- [uv](https://docs.astral.sh/uv/)
- Node.js 22 or newer and npm
- PostgreSQL 16 or newer for the recommended database setup

## Installation and local setup

The detailed setup guide, including PostgreSQL configuration and demo accounts, is in [docs/LOCAL_INSTALLATION.md](docs/LOCAL_INSTALLATION.md). These quick-start steps use SQLite.

### 1. Get the project

```powershell
git clone https://github.com/lil176/lizzy-nanny.git
cd lizzy-nanny
```

### 2. Configure and start the backend

In PowerShell, from the repository root:

```powershell
cd backend
Copy-Item .env.example .env
```

Edit `backend/.env` for SQLite local development:

```dotenv
SECRET_KEY=replace-with-a-long-random-local-secret
DEBUG=True
ALLOWED_HOSTS=127.0.0.1,localhost
DB_ENGINE=sqlite
CORS_ALLOWED_ORIGINS=http://127.0.0.1:8080,http://localhost:8080
```

Install dependencies, create the database tables, and optionally load demo data:

```powershell
uv sync
uv run python manage.py migrate
uv run python manage.py seed_demo_ecosystem
```

Start the API and keep this terminal running:

```powershell
uv run python manage.py runserver 127.0.0.1:8000
```

### 3. Configure and start the frontend

Open a second terminal at the repository root:

```powershell
cd frontend
Copy-Item .env.example .env.local
npm install
npm run dev -- --host 127.0.0.1 --port 8080
```

The example frontend environment points to the local API at `http://127.0.0.1:8000`. Open <http://127.0.0.1:8080/> in your browser. Keep both terminals running while using the app.

Never commit `.env` or `.env.local`, or use local development secrets in production. For production, use secure secrets, `DEBUG=False`, restricted hosts and CORS origins, HTTPS, and production-ready database and application services.

## Run tests and build

From `backend/`:

```powershell
uv run python manage.py test
```

From `frontend/`:

```powershell
npm test -- --run
npm run build
```

## Demo walkthrough

After starting both services and loading demo data:

1. Visit `/discover` and browse the available nanny profiles.
2. Select a nanny to view their profile and availability.
3. Register or sign in as a parent and submit a booking request.
4. Visit `/dashboard` to see the parent's bookings.
5. Sign in as a demo nanny and use `/nanny-dashboard` or `/nanny-profile` to manage bookings, profile, and verification.
6. Sign in with a local staff demo account and visit `/admin` to review verification submissions.

Demo account credentials are listed in [docs/LOCAL_INSTALLATION.md](docs/LOCAL_INSTALLATION.md) and should only be used for local development. Dedicated product screenshots are not currently included, so these steps serve as the short demo.

## AI integration

**This project does not currently integrate an AI model or AI API.** It does not send user data to OpenAI, Google, Anthropic, or another generative-AI provider. AI is not used to rank nannies, assess caregiver suitability, review identity documents, approve users, or make booking decisions. The application does not provide AI-generated childcare advice.

There are no AI API keys or AI-powered features to configure. The current nanny discovery and verification features use application data and staff review. Any future AI feature should be clearly identified and tested before it is introduced, and must not replace human verification or make safety-critical decisions on its own.

## Ethical and responsible AI

Since AI is not currently used, SafeNest does not make AI-based decisions or create AI-based user profiles. The application does handle sensitive information, including household contact details and identity-verification documents:

- Collect and access personal information only for the childcare and verification workflows for which it is needed.
- Keep identity documents and private profile details access-controlled. Do not include them in public demos, screenshots, logs, or prompts to external AI services.
- Be transparent that a profile or verification status is a limited platform signal, not a guarantee of safety or quality. Parents should make their own decisions and follow appropriate safeguarding practices.
- Before adding AI, disclose its purpose and limitations, minimize and protect input data, evaluate for bias and unequal outcomes, and provide human review and a way to challenge consequential decisions. AI must never be the sole basis for caregiver approval, rejection, or ranking.

## Further documentation

- [Local installation and demo accounts](docs/LOCAL_INSTALLATION.md)
- [Backend API reference](docs/BACKEND_API_REFERENCE.md)
- [Deployment guide](docs/DEPLOYMENT.md)
- [Frontend integration plan](docs/FRONTEND_INTEGRATION_PLAN.md)
- [Project status](docs/PROJECT_STATUS.md)