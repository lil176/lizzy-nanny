# SafeNest

Childcare marketplace: a Django REST API with a React (TanStack Start) frontend.

## Layout

| Folder | Contents |
|---|---|
| `backend/` | Django project (`SafeNest/`) and the `accounts`, `profiles`, `verification`, `bookings` apps |
| `frontend/` | React app, connected to Lovable (see `frontend/AGENTS.md`) |
| `docs/` | Installation guide, API reference, plans and status notes |

## Quick start (SQLite)

Needs Python 3.14+, [uv](https://docs.astral.sh/uv/) and Node.js 22+.

Backend, from `backend/`:

1. Copy `.env.example` to `.env`, set `SECRET_KEY`, and add `DB_ENGINE=sqlite`. Remove the other `DB_*` lines.
2. Run:

```sh
uv sync
uv run python manage.py migrate
uv run python manage.py seed_demo_ecosystem
uv run python manage.py runserver 127.0.0.1:8000
```

Frontend, from `frontend/`, after copying `.env.example` to `.env.local`:

```sh
npm install
npm run dev -- --host 127.0.0.1 --port 8080
```

Open <http://127.0.0.1:8080/>. For PostgreSQL setup and demo sign-ins, see
[docs/LOCAL_INSTALLATION.md](docs/LOCAL_INSTALLATION.md).

## Deployment

Both parts deploy as one Vercel project from the repository root, configured in
`vercel.json`. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
