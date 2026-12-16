# TendaLista

TendaLista is a product and price management system for a sari-sari store. It includes a public product catalog and a password-only administrator area for managing products, categories, availability, pricing, and store information.

## Architecture

- `frontend/`: Vue 3, Quasar, TypeScript, Pinia, and Axios single-page app.
- `backend/`: Express 5, TypeScript, Prisma 7, PostgreSQL, and JWT authentication.
- Database hosting: PostgreSQL (Neon is supported).
- Production hosting templates: Vercel for the SPA and Render for the API.

## Requirements

- Node.js 22.12+ within the 22.x line, 24.x, or 26.x (use a version supported by both package manifests)
- npm
- PostgreSQL/Neon database for backend development

## Local setup

Install dependencies and configure the backend:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Set `DATABASE_URL` to the Neon pooled connection string and `DIRECT_URL` to its direct connection string. Also set a random `JWT_SECRET` of at least 32 characters, `ADMIN_EMAIL`, and (for initial administrator setup) `ADMIN_NAME` and `ADMIN_PASSWORD`.

Create/update the local database schema and administrator, then start the API:

```powershell
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed
npm run dev
```

In another terminal:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

The Quasar app defaults to `http://localhost:9000`; the API listens on `http://localhost:8080`. Open the frontend root for the public catalog and `/admin/login` for the administrator login.

## Production deployment

Review [DEPLOYMENT_READINESS.md](./DEPLOYMENT_READINESS.md) and follow the checklist below. The repository contains deployment templates but has not been deployed or connected to a production database.

### Database and API (Render)

1. Create a Neon PostgreSQL database and retain a backup/recovery option before applying migrations.
2. Create a Render web service from `render.yaml` (or configure the same settings manually). The service root is `backend`; use the build, pre-deploy, start, and health-check commands from that file. The build explicitly installs development tools required for Prisma generation and TypeScript compilation. The automatic pre-deploy migration requires a paid Render web service; for a free service, arrange and verify a separate migration step before starting the API.
3. Configure `DATABASE_URL` with Neon’s pooled connection string, `DIRECT_URL` with its direct/unpooled connection string, `JWT_SECRET` with a unique random secret of at least 32 characters, `ADMIN_EMAIL`, and `FRONTEND_ORIGIN` with the exact deployed HTTPS frontend origin. Render assigns `PORT`.
4. Verify the migration status and review the pending migration SQL before production release. The configured pre-deploy step runs `npm run prisma:deploy` (`prisma migrate deploy`), never `migrate dev` or a database reset.
5. On first setup only, temporarily set `ADMIN_NAME` and `ADMIN_PASSWORD` on the API service and run `npm run prisma:seed` once after migrations. The seed creates the configured administrator if absent; if that email already exists it makes no changes. Remove the temporary password environment variable after setup.
6. Confirm `GET /api/health` returns success. It checks database connectivity as well as API availability.

For intentional password/name rotation on an existing admin account, update the temporary seed environment values and explicitly run `npm run prisma:seed:update`; remove `ADMIN_PASSWORD` afterward. Do not run that command as a routine deploy step.

### Frontend (Vercel)

1. Import the repository into Vercel and set the project root to `frontend`.
2. Configure `VITE_API_BASE_URL` as the deployed API URL ending in `/api`, e.g. `https://your-api-service.onrender.com/api`.
3. Deploy the SPA. `frontend/vercel.json` configures the build/output paths, history-mode rewrite, and APK copy. The public catalog download points to `/downloads/tendalista.apk`; replace `frontend/downloads/tendalista.apk` with a rebuilt APK before redeploying to publish an updated testing build.
4. Set the API’s `FRONTEND_ORIGIN` to the exact Vercel origin (no path or trailing slash), then redeploy/restart the API. For local web testing before the frontend is deployed, the API can temporarily allow `http://localhost:9000`; replace it with the HTTPS frontend origin before public launch.

The frontend embeds `VITE_API_BASE_URL` at build time; a production build does not fall back to localhost. Add any custom domain to both the Vercel project and the API origin allow-list.

### Secrets and migrations

- Do not commit `.env` files, production credentials, database URLs, or JWT secrets.
- Keep Neon’s pooled URL in `DATABASE_URL` for the application and the direct URL in `DIRECT_URL` for Prisma CLI operations.
- Back up production data and inspect pending migration SQL before deployment. `prisma migrate deploy` applies committed migrations; it does not create migrations.
- Never run `prisma migrate reset` against production.
- Rotating `JWT_SECRET` invalidates existing admin sessions.

## Checks

Backend, from `backend/`:

```powershell
npm run build
npm test
npm run prisma:status
```

Frontend, from `frontend/`:

```powershell
npm run typecheck
npm run lint:check
$env:VITE_API_BASE_URL = "https://your-api-service.onrender.com/api"
npm run build
```

The production frontend build requires an absolute HTTPS API URL ending in `/api`; use a placeholder URL only for a local build if no deployment exists yet. `npm run prisma:status` and backend builds use the Prisma CLI config and need `DIRECT_URL` configured. Integration tests connect to the configured test/development database and contain cleanup logic; use a non-production database only.
