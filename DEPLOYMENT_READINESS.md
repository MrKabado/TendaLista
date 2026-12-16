# TendaLista deployment readiness report

**Assessment date:** 2026-12-12  
**Initial status:** Not ready for deployment  
**Current code status:** Production preparation implemented; hosting and live database remain unverified

This report records the initial inspection and subsequent code preparation. The actual backend `.env` was not opened, and no deployment or database migration was run.

## Current architecture

- Frontend: Vue 3, Quasar/Vite SPA, TypeScript, Pinia, Axios; history-mode routing.
- Backend: Express 5, TypeScript, Prisma 7.10, Neon serverless adapter, JWT bearer authentication.
- Database: PostgreSQL with three existing additive migrations for the application schema, revoked tokens, and item-number sequence.
- Independent package locks and build scripts exist for both frontend and backend.
- Initial inspection found no root README, root `.gitignore`, standard `prisma.config.ts`, Vercel config, or Render blueprint. A custom-named `prisma7.config.ts` existed; backend scripts now explicitly use the new standard config to avoid ambiguous CLI selection.
- The workspace does not contain Git metadata, so the Git status and historical secret exposure could not be reviewed.

## Blockers and risks found

### Production configuration

- Addressed: frontend API configuration has a development-only localhost default and requires `VITE_API_BASE_URL` in production.
- Addressed: production backend configuration requires `DIRECT_URL` and exact `FRONTEND_ORIGIN` values; CORS remains exact-match allow-listed. HTTP is allowed only for explicit loopback origins such as localhost to support local frontend testing.
- Addressed: added Vercel SPA routing/build configuration and a Render API blueprint.
- Addressed: the Render build explicitly includes development dependencies needed by Prisma generation and TypeScript compilation, even with `NODE_ENV=production`; the backend Node engine range is bounded to supported majors.

### Prisma and database operations

- Addressed: `backend/prisma.config.ts` wires Prisma CLI migrations to `DIRECT_URL`; backend Prisma scripts explicitly select this config because an older custom-named `prisma7.config.ts` is also present. Runtime Prisma continues to use `DATABASE_URL`.
- Existing migration SQL creates tables/indexes/sequence and does not drop tables or delete existing records. No live database migration status was checked, and no migration was applied.
- Addressed: the default seed creates only a missing admin and leaves an existing matching admin unchanged; an explicit update script is available.

### Backend runtime and security

- Addressed: `GET /api/health` probes the database; the server binds to `0.0.0.0`, handles HTTP errors, and attempts graceful shutdown with a timeout.
- Addressed: unknown errors are logged without raw messages/stacks or connection strings and return generic API responses.
- Bearer auth protects administrator operations and logout revokes tokens in PostgreSQL. The frontend stores the bearer token in `localStorage`, which carries an XSS exposure tradeoff; logout is server-revoked.
- Addressed: auth middleware rejects tokens without a valid admin role/claims; unsuccessful login attempts are rate-limited per client IP.
- Addressed: a patched Effect 3 release is pinned for Prisma CLI config to resolve the existing dependency advisory without downgrading Prisma; npm audit now reports no vulnerabilities.

### Documentation and repository hygiene

- Addressed: root and subproject READMEs now distinguish development migrations from production `migrate deploy` and describe safe admin setup.
- Addressed: root ignore rules and the frontend ignore exceptions retain committed `.env.example` templates while ignoring actual env files.
- Added non-secret production environment templates and hosting config.
- Addressed: setup docs specify a Node version accepted by the frontend and backend.

## Existing safeguards

- Backend startup validates `DATABASE_URL`, `JWT_SECRET` (minimum 32 characters), and `ADMIN_EMAIL`; production also requires `DIRECT_URL` and HTTPS frontend origins.
- Helmet, JSON body-size limits, Zod request validation, password hashing, and generic production error responses are present.
- CORS is not wildcarded; it compares request origins against the configured comma-separated allow-list.
- Write routes are authenticated, and the public catalog read routes are separate from administration operations.
- `/api/health`, production build scripts, and Prisma migration files already exist.
- After changes, backend build/schema validation and eight integration tests passed; frontend typecheck, lint, and production build passed; npm audit reported no vulnerabilities. These checks do not establish that a production host or production database is configured.

## Scope and verification limitations

- No production frontend/backend URLs or hosting environment were provided.
- No live production deployment was attempted.
- No actual `.env` values were inspected or included in this report.
- The database's current migration state and production credentials still require owner-side verification before release.
- Render pre-deploy migration support depends on the selected service plan. Confirm the plan supports the configured pre-deploy command or run the migration in an approved one-off job before routing production traffic.
- Rate limiting uses an in-memory store; counters reset on process restart and are not shared across multiple API instances.
- Frontend checks still emit non-blocking Vue Router `rootDir` and `caseSensitive` warnings; they do not fail typecheck or production build.
