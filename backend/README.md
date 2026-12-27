# TendaLista Backend

Express, TypeScript, Prisma 7, and PostgreSQL/Neon API for TendaLista. For full-stack setup and hosting instructions, see the root [README](../README.md).

## Local setup

Requires npm and Node.js `22.12+` within the 22.x line, 24.x, or 26.x.

```powershell
npm ci
Copy-Item .env.example .env
```

Set the environment values in `.env`. Use Neon’s pooled URL for `DATABASE_URL` and its direct/unpooled URL for `DIRECT_URL`. Set a random `JWT_SECRET` with at least 32 characters. `ADMIN_EMAIL` is the fixed administrator login identity; the login request requires only a password.

```powershell
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed
npm run dev
```

The Prisma CLI config is in `prisma.config.ts`; it uses `DIRECT_URL` for migration operations. Runtime queries use `DATABASE_URL`.

## Admin seed safety

`npm run prisma:seed` creates the administrator only when `ADMIN_EMAIL` does not already exist. Re-running it for an existing account makes no changes.

For an intentional credential/name update only, set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`, then explicitly run:

```powershell
npm run prisma:seed:update
```

Do not configure the seed command as an automatic deployment step. Remove temporary `ADMIN_PASSWORD` values from production service settings after one-time provisioning or credential updates.

## Production

Use the pooled URL for `DATABASE_URL`, the direct URL for `DIRECT_URL`, and set `FRONTEND_ORIGIN` to the exact HTTPS frontend origin. For local frontend testing only, production configuration also permits exact HTTP loopback origins such as `http://localhost:9000`; do not leave these in place for a public frontend. Production startup still rejects other insecure origins and missing direct database URLs. The Render blueprint installs dev dependencies for the TypeScript/Prisma build, then configures `prisma migrate deploy` as its pre-deploy command; do not use `prisma migrate dev` or reset on production. Render pre-deploy commands require a paid web service; on a free plan, arrange a separate, verified migration step before starting the API.

`GET /api/health` checks the database connection. The API binds to `0.0.0.0` and the host-provided `PORT`, supports graceful shutdown, returns generic server errors, and rate-limits unsuccessful login attempts.

The login limiter allows 10 unsuccessful attempts per IP per 15-minute window. Its in-memory counters reset on restart and are not shared across multiple API instances.

Product changes increment the singleton `ProductListVersion` record in the same database transaction as product create, update, price, availability, delete, and category-detail updates. `GET /api/products/version` exposes the current version and update timestamp. The committed migration creates the initial record; deploy it before serving the new endpoint. Render's configured pre-deploy step applies it with `npm run prisma:deploy`.

## Scripts

- `npm run dev` - development server
- `npm run build` - generate Prisma client and compile TypeScript
- `npm start` - run the built server
- `npm test` - run automated tests (use a non-production database)
- `npm run prisma:generate` - generate Prisma client
- `npm run prisma:migrate -- --name describe_change` - create/apply a development migration
- `npm run prisma:deploy` - apply committed migrations
- `npm run prisma:status` - check migration state
- `npm run prisma:seed` - safe initial admin creation
- `npm run prisma:seed:update` - intentionally update an existing admin

## Authentication and API

Login with `POST /api/auth/login` using JSON `{ "password": "..." }`. The administrator email is fixed by `ADMIN_EMAIL`. Send the returned token as `Authorization: Bearer <token>`. Logout revokes the token in PostgreSQL.

Routes include `/api/health`, `/api/auth`, `/api/products`, `/api/categories`, `/api/settings`, and `/api/dashboard`. Public product listing behavior and query parameters are implemented by the product routes.
