# Uber Nanny local installation guide

This guide installs the Uber Nanny Django API, PostgreSQL database, and React frontend on a developer's local computer.

## 1. Install the required software

Install these programs before cloning the project:

1. **Git**
   - Download: <https://git-scm.com/downloads>
   - Confirm:

     ```powershell
     git --version
     ```

2. **PostgreSQL**
   - PostgreSQL 16 or newer is recommended.
   - Download: <https://www.postgresql.org/download/>
   - During installation, remember the password created for the `postgres` administrator.
   - Make sure the PostgreSQL service is running.

3. **Python 3.14 or newer**
   - Download: <https://www.python.org/downloads/>
   - On Windows, select **Add Python to PATH** during installation.
   - Confirm:

     ```powershell
     python --version
     ```

4. **uv**
   - This project uses `uv.lock` to install the exact Python dependencies.
   - Install:

     ```powershell
     powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
     ```

   - Close and reopen the terminal, then confirm:

     ```powershell
     uv --version
     ```

5. **Node.js 22 LTS**
   - Download: <https://nodejs.org/>
   - Confirm:

     ```powershell
     node --version
     npm --version
     ```

## 2. Clone the Django repository

Open PowerShell or a terminal in the folder where the project should be stored:

```powershell
git clone https://github.com/lil176/lizzy-nanny.git
cd lizzy-nanny
```

## 3. Confirm that the React frontend was included

The Django backend and React frontend are both included in the same repository. No second repository or submodule command is required.

From the repository root, confirm that the frontend directory is present:

```powershell
Test-Path frontend\package.json
```

The result should be `True`.

On macOS or Linux:

```bash
test -f frontend/package.json && echo "Frontend found"
```

If the folder is missing, confirm that the clone completed successfully before continuing.

## 4. Create the PostgreSQL database

### Option A: pgAdmin

1. Open **pgAdmin**.
2. Connect to the local PostgreSQL server.
3. Open **Query Tool** for the default `postgres` database.
4. Run:

   ```sql
   CREATE USER uber_nanny_user WITH PASSWORD 'choose-a-strong-local-password';
   CREATE DATABASE uber_nanny OWNER uber_nanny_user;
   ```

5. Replace `choose-a-strong-local-password` with a password that will be used only on the local computer.

### Option B: psql

Open a terminal and connect as the PostgreSQL administrator:

```powershell
psql -U postgres
```

Run:

```sql
CREATE USER uber_nanny_user WITH PASSWORD 'choose-a-strong-local-password';
CREATE DATABASE uber_nanny OWNER uber_nanny_user;
\q
```

If `psql` is not recognized on Windows, use pgAdmin or add PostgreSQL's `bin` directory to `PATH`.

## 5. Configure the Django environment

The Django settings read values from `backend/.env`. Run the backend commands below from the `backend` folder.

Copy the example:

```powershell
Copy-Item .env.example .env
```

On macOS or Linux:

```bash
cp .env.example .env
```

Open `.env` and use:

```dotenv
SECRET_KEY=replace-this-with-a-long-random-local-secret
DEBUG=True
ALLOWED_HOSTS=127.0.0.1,localhost

DB_NAME=uber_nanny
DB_USER=uber_nanny_user
DB_PASSWORD=choose-a-strong-local-password
DB_HOST=127.0.0.1
DB_PORT=5432

CORS_ALLOWED_ORIGINS=http://127.0.0.1:8080,http://localhost:8080
```

The database password must match the password used in step 4. Never commit the completed `.env` file or share its secret values.

For a quick local authentication/UI check without PostgreSQL, set `DB_ENGINE=sqlite` in `.env` and remove the `DB_USER`, `DB_PASSWORD`, `DB_HOST`, and `DB_PORT` entries. Django creates `db.sqlite3` automatically. PostgreSQL remains the default and is recommended for the full backend.

Optional: to enable the "Draft with AI" bio writer, add `ANTHROPIC_API_KEY=<your key>` to `.env` (and optionally `AI_MODEL`). Without a key the rest of the app works and the button shows a friendly error.

## 6. Install the Django dependencies

From the `backend` folder:

```powershell
uv sync
```

This creates a local virtual environment and installs Django, Django REST Framework, PostgreSQL support, JWT authentication, Pillow, and the other locked dependencies.

## 7. Create the database tables

Run all Django migrations:

```powershell
uv run python manage.py migrate
```

Confirm that the project configuration is valid:

```powershell
uv run python manage.py check
```

## 8. Add demonstration data

For a populated marketplace with nannies, parents, reviews, payments, messages, and a main administrator:

```powershell
uv run python manage.py seed_demo_ecosystem
```

The command is idempotent, so it can be run again without creating duplicate demo accounts.

Demo sign-ins:

| User | Email | Password |
|---|---|---|
| Main administrator | `admin@ubernanny.local` | `UberAdmin123!` |
| Demo parent | `tendai.parent@ubernanny.local` | `DemoParent123!` |
| Demo parent | `rudo.parent@ubernanny.local` | `DemoParent123!` |
| Demo parent | `simba.parent@ubernanny.local` | `DemoParent123!` |
| Demo nanny | `demo.nanny@ubernanny.local` | `DemoNanny123!` |
| Demo nanny | `chipo.nanny@ubernanny.local` | `DemoNanny123!` |
| Demo nanny | `rutendo.nanny@ubernanny.local` | `DemoNanny123!` |
| Demo nanny | `nyasha.nanny@ubernanny.local` | `DemoNanny123!` |

These accounts are for local development only.

## 9. Start the Django API

In the first terminal, from the `backend` folder:

```powershell
uv run python manage.py runserver 127.0.0.1:8000
```

Leave this terminal running. The API is now available at:

```text
http://127.0.0.1:8000/
```

If port `8000` is already in use, run:

```powershell
uv run python manage.py runserver 127.0.0.1:8001
```

When using port `8001`, also use port `8001` in the frontend environment file in the next step.

## 10. Configure and install the React frontend

Open a second terminal:

```powershell
cd path\to\lizzy-nanny\frontend
Copy-Item .env.example .env.local
```

On macOS or Linux:

```bash
cd /path/to/lizzy-nanny/frontend
cp .env.example .env.local
```

Open `.env.local`. If Django is on port `8000`, use:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000
```

If Django was started on port `8001`, use:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8001
```

Install the frontend packages:

```powershell
npm install
```

## 11. Start the React frontend

In the frontend terminal:

```powershell
npm run dev -- --host 127.0.0.1 --port 8080
```

Open:

```text
http://127.0.0.1:8080/
```

Both terminals must remain running:

- Django API: `http://127.0.0.1:8000`
- React frontend: `http://127.0.0.1:8080`

## 12. Run the automated checks

Backend:

```powershell
cd path\to\lizzy-nanny\backend
uv run python manage.py test
```

Frontend:

```powershell
cd path\to\lizzy-nanny\frontend
npm test -- --run
npm run build
```

## Common problems

### `connection refused` or PostgreSQL database errors

- Confirm the PostgreSQL service is running.
- Confirm `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, and `DB_PORT` in `.env`.
- Confirm the `uber_nanny` database and `uber_nanny_user` role were created.

### `password authentication failed`

The password in `.env` does not match the PostgreSQL user's password. Reset the database user's password or correct `.env`.

### `uv` is not recognized

Close and reopen the terminal after installing `uv`. If necessary, follow the PATH instructions printed by the uv installer.

### The frontend reports network or CORS errors

- Confirm Django is running.
- Confirm `VITE_API_BASE_URL` uses the actual Django port.
- Restart `npm run dev` after changing `.env.local`.
- Confirm the frontend origin is listed in `CORS_ALLOWED_ORIGINS`.

### Port `8000` or `8080` is already in use

Choose an unused port. If the Django port changes, update `VITE_API_BASE_URL`. If the frontend port changes, update `CORS_ALLOWED_ORIGINS` and restart Django.

### Images or verification documents do not appear

Local uploads are stored under `backend/media/`. Ensure that the project folder is writable and that Django is running with `DEBUG=True`.

## Production warning

This procedure is for local development only. Before production deployment, use production secrets, `DEBUG=False`, restricted hosts and CORS origins, managed media/object storage, HTTPS, a production application server, database backups, and live-provider implementations for payments, notifications, and tracking.
