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
# Optional: enables the "Draft with AI" bio writer (see AI integration)
ANTHROPIC_API_KEY=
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
6. As a nanny on `/nanny-profile`, click **Draft with AI** to generate a bio draft (requires `ANTHROPIC_API_KEY`), edit it, and save.
7. Sign in with a local staff demo account and visit `/admin` to review verification submissions.

Demo account credentials are listed in [docs/LOCAL_INSTALLATION.md](docs/LOCAL_INSTALLATION.md) and should only be used for local development. Screenshots: add images to `docs/screenshots/` and link them here before submission.

## AI integration

SafeNest includes one AI feature: a **nanny bio writer**.

- **What it does:** on `/nanny-profile`, a nanny clicks **Draft with AI** next to "About you". The backend asks the Claude API (Anthropic Messages API, default model `claude-haiku-5-5`, configurable with `AI_MODEL`) to write a short first-person bio. The draft appears in the text box for the nanny to edit; **nothing is saved until the nanny presses Save**.
- **Endpoint:** `POST /api/profiles/me/bio-draft/` (nanny only, rate limited to 10 requests per hour). Code: [backend/profiles/ai.py](backend/profiles/ai.py).
- **Data sent to the provider:** years of experience, skill names, language names, coarse service area, and the nanny's existing bio text if present. **Never sent:** name, email, phone, date of birth, coordinates, addresses, identity documents, or anything about children or parents.
- **Setup:** set `ANTHROPIC_API_KEY` in `backend/.env` (never commit it). With no key, the app works normally and the button reports that AI drafting is unavailable.
- **Limitations:** drafts can be generic, repetitive or factually wrong; the nanny must verify every statement. Output is English only, depends on a third-party service being reachable, and is capped by a per-user rate limit. AI text is labelled "AI-generated draft" in the UI until edited.
- **Not used for:** ranking nannies, assessing suitability, reviewing identity documents, approving users, booking decisions, or childcare advice.

### With more time, SafeNest could add

- **Parent match explainer:** parents describe their needs in plain language and receive a summary of which listed nannies fit and why, without ranking for safety.
- **Booking message assistant:** suggested replies in booking chat that the user reviews and sends manually.
- **Staff verification assistant:** flag unreadable or mismatched ID photos for a human reviewer. It would only prioritise or annotate, never approve or reject.
- **Content moderation:** screen bios and messages for contact-detail sharing or unsafe content, with human appeal.
- **Evaluation and safeguards:** bias testing across languages and backgrounds, logging of AI usage without personal data, translation to local languages, and caching to reduce cost.

## Ethical and responsible AI

AI in SafeNest is limited to drafting assistance. The application handles sensitive information, including household contact details and identity-verification documents:

- **Human in control:** AI never publishes, approves or decides anything. The nanny reviews, edits and saves the text, and staff alone verify identity.
- **Data minimisation:** only the non-sensitive public profile fields listed above are sent to the AI provider. Identity documents, private details and personal identifiers are never included in prompts, logs, demos or screenshots.
- **Transparency:** the UI states that a draft is AI-generated and not yet saved, and explains what data the AI sees. A profile or verification status is a limited platform signal, not a guarantee of safety or quality; parents should make their own decisions and follow appropriate safeguarding practices.
- **Honesty:** the prompt forbids invented qualifications and safety guarantees, but models can still err, which is why review is mandatory.
- **Fairness and future AI:** before adding any further AI, disclose its purpose and limitations, minimise input data, evaluate for bias and unequal outcomes, and provide human review and a way to challenge consequential decisions. AI must never be the sole basis for caregiver approval, rejection or ranking.

## Further documentation

- [Local installation and demo accounts](docs/LOCAL_INSTALLATION.md)
- [Backend API reference](docs/BACKEND_API_REFERENCE.md)
- [Deployment guide](docs/DEPLOYMENT.md)
- [Frontend integration plan](docs/FRONTEND_INTEGRATION_PLAN.md)
- [Project status](docs/PROJECT_STATUS.md)