# Deployment

Evergreen runs on three free services.

| Part | Service | Address |
|---|---|---|
| Database | Neon (PostgreSQL) | private |
| API | Render (Web Service) | https://evergreen-e5cx.onrender.com |
| Website | Vercel | https://evergreen-chi-lake.vercel.app |

## 1. Database (Neon)

1. Create a Neon project named `evergreen`.
2. Open **Connect**, switch **Connection pooling** off, and copy the connection string. This is `DATABASE_URL`.

## 2. API (Render)

Create a **Web Service** from the GitHub repo with these settings:

| Setting | Value |
|---|---|
| Root Directory | `api` |
| Language | Node |
| Build Command | `npm install --include=dev && npm run build` |
| Start Command | `npx prisma migrate deploy && node dist/main` |
| Instance type | Free |

Environment variables:

| Name | Value |
|---|---|
| `DATABASE_URL` | the Neon connection string |
| `JWT_SECRET` | a long random value, different from local |
| `CLIENT_URL` | the website address above |

The start command applies any new database migrations before the app starts. Check the deploy by opening the API address: it returns `{"status":"ok","app":"evergreen-api"}`.

## 3. Website (Vercel)

Import the repo with **Import single project** on the `client` folder (Vite). Add one environment variable:

| Name | Value |
|---|---|
| `VITE_API_URL` | the Render API address, with no slash at the end |

`client/vercel.json` rewrites every route to `index.html`, so reloading a page such as `/login` works.

## Updating

Pushing to the `main` branch redeploys both the API and the website automatically.

## Issues I ran into and how I fixed them

| Issue | Fix |
|---|---|
| Render rejected an environment variable: "keys must consist of alphabetic characters" | I had typed the value into the Key box. The Key holds only the name (for example `JWT_SECRET`) and the Value holds the secret. |
| Login from the website could fail because `CLIENT_URL` was never saved on Render | I added `CLIENT_URL` with the Vercel address (no slash at the end) under Environment and redeployed. |
| Reloading a page such as `/login` on Vercel could show "not found" | `client/vercel.json` rewrites every route to `index.html`. |
| The first request to the API takes about a minute | Render's free plan sleeps when idle. I open the site once before a demo to wake it. |
| Prisma printed a warning that `package.json#prisma` is deprecated | It is only a warning and does not affect the app, so I left it. |

## Notes

- Free services sleep when idle. The first request after a quiet period can take about a minute.
- Secrets live only in each service's environment settings. `api/.env` is never committed.
- Demo data comes from `npm run seed` (run once against the database).

