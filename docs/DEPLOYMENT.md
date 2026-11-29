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

Do not run the demo seed commands against production.

## 5. Deploy and check

- `/` loads, and refreshing a deeper page still works.
- `/admin` shows the app's admin page; `/django-admin/` loads with styling.
- Registration, sign-in and nanny browsing work.
- An uploaded photo and verification document survive a redeploy, and the
  document cannot be opened without signing in.

## Limits

- Uploads are limited to 4 MB, because Vercel rejects requests over 4.5 MB.
- Password reset rate limits are counted per server instance, so they are looser
  than the configured rates. A shared cache would be needed to enforce them.
