# Deploying to Vercel

The whole repository is one Vercel project. `vercel.json` uses
[Vercel Services](https://vercel.com/docs/services) (beta) to build `frontend/`
and `backend/` and serve both from one domain.

| Path | Served by |
|---|---|
| `/api/…` | Django |
| `/django-admin/…` | Django admin |
| `/static/…` | Django static files |
| everything else, including `/admin` | React app |

## 1. Create the services you need

- A hosted PostgreSQL database (for example Neon).
- A **private** S3-compatible bucket for uploads. Vercel's disk is not persistent.
  Keep public access off: it holds identity verification documents, and the app
  hands out signed links.

## 2. Create the Vercel project

Import the repository and leave Root Directory at the repository root.

## 3. Set environment variables

| Variable | Value |
|---|---|
| `SECRET_KEY` | A long random string |
| `DEBUG` | `False` |
| `ALLOWED_HOSTS` | Your domain, e.g. `example.vercel.app`. Use `.vercel.app` to allow preview URLs |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` | From the database provider |
| `DB_SSLMODE` | `require` |
| `AWS_STORAGE_BUCKET_NAME`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | From the storage provider |
| `AWS_S3_REGION_NAME`, `AWS_S3_ENDPOINT_URL` | If the provider requires them |
| `ANTHROPIC_API_KEY` | Optional. Enables the "Draft with AI" nanny bio writer; keep it secret |
| `FRONTEND_URL` | Your site's URL; password reset links point here |
| `EMAIL_BACKEND` | `django.core.mail.backends.smtp.EmailBackend` |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `DEFAULT_FROM_EMAIL` | From the email provider |

Do not set `VITE_API_BASE_URL`. The frontend calls the API on its own domain.

Without the email settings, password reset emails are only printed to the logs.

## 4. Migrate the database

Vercel does not run migrations. From your machine, with the production `DB_*`
values in the environment, run in `backend/`:

```sh
uv run python manage.py migrate
uv run python manage.py createsuperuser
```

Do not run the demo seed commands against a real production database. For a
demo deployment, see below.

## Demo deployment

A demo needs only the database and the `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`,
`DB_*` and `FRONTEND_URL` variables. Without a storage bucket, photo and
identity document uploads will not work; without email settings, reset links
appear only in the server logs.

Load demo data from `backend/`, with the demo database's `DB_*` values in the
environment. Choose a private admin password first, because the default one is
written in this repository:

```sh
export DEMO_ADMIN_PASSWORD='choose-your-own'
uv run python manage.py migrate
uv run python manage.py seed_demo_ecosystem
```

In PowerShell, use `$env:DEMO_ADMIN_PASSWORD = 'choose-your-own'`. Always set it
when running the seed again, or the admin password returns to the default. The
demo parent and nanny passwords are public, so keep real personal data out.

Demo walkthrough, using two browsers or one normal and one private window:

1. Sign in as `chipo.nanny@ubernanny.local`, open **Find jobs** and go online.
2. Sign in as `simba.parent@ubernanny.local`, open **Request care**, set the
   location, keep the suggested start time and send the request.
3. The nanny accepts or counters; the parent accepts the offer.
4. The parent opens **Track** and reads the arrival PIN from the dashboard.
5. The nanny presses **Start**, enters the PIN, then **Complete**.
6. The parent confirms check-out, pays in the sandbox and leaves a review.
7. Try **SOS** or **Report**, then resolve it on the admin dashboard.

Location sharing needs HTTPS, which the Vercel address provides.

## 5. Deploy and check

Run migrations (step 4) after every deployment that adds them.

- `/` loads, and refreshing a deeper page still works.
- `/admin` shows the app's admin page; `/django-admin/` loads with styling.
- Registration, sign-in and nanny browsing work.
- An uploaded photo and verification document survive a redeploy, and the
  document cannot be opened without signing in.

## Limits

- Uploads are limited to 4 MB, because Vercel rejects requests over 4.5 MB.
- Password reset rate limits are counted per server instance, so they are looser
  than the configured rates. A shared cache would be needed to enforce them.
