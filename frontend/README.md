# Nanny Go frontend

This directory contains the React 19, TypeScript, TanStack Start, and Vite frontend for SafeNest. It connects to the Django REST API; set `VITE_API_BASE_URL` in `.env.local` to the API host (for example, `http://127.0.0.1:8000`).

From this directory, install and start the frontend:

```powershell
npm install
npm run dev -- --host 127.0.0.1 --port 8080
```

Run frontend tests and create a production build with:

```powershell
npm test -- --run
npm run build
```

See the [repository README](../../README.md) for the full setup guide, demo walkthrough, AI status, and responsible-AI statement. For backend and frontend configuration details, see [the local installation guide](../LOCAL_INSTALLATION.md).
