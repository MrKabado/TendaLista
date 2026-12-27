# TendaLista Frontend

Quasar, Vue 3, TypeScript, Pinia, and Axios frontend for the TendaLista product and price management system.

See the root [README](../README.md) for full-stack setup and deployment.

## Local development

```powershell
npm ci
Copy-Item .env.example .env
npm run dev
```

Configure `VITE_API_BASE_URL` with the backend API URL, for example:

```text
VITE_API_BASE_URL=http://localhost:8080/api
VITE_API_TIMEOUT=10000
```

For production, set `VITE_API_BASE_URL` in the Vercel project before building. It must be an absolute HTTPS API URL ending in `/api`, such as `https://your-api-service.onrender.com/api`. The API’s `FRONTEND_ORIGIN` must allow the exact deployed frontend origin. Production builds fail when this value is missing, malformed, or local; production runtime does not use a localhost fallback.

For a production Capacitor/Android build, set the same value in `frontend/.env.production` or in the build environment. Copy `.env.production.example` and replace the example with the deployed API URL. Do not use `localhost`: on Android it refers to the device, not the development computer. The Quasar config check runs during Vite builds, not during setup commands such as `quasar mode add`.

To test the local web frontend against a deployed Render API, keep `frontend/.env` pointed at `http://localhost:9000` only as the browser origin, set its `VITE_API_BASE_URL` to `https://your-api-service.onrender.com/api`, and set the Render API's `FRONTEND_ORIGIN` to exactly `http://localhost:9000`. This loopback CORS allowance is for local development; replace it with the deployed HTTPS frontend origin before public launch.

`vercel.json` configures the SPA build output, history-mode route fallback, and `npm run build:vercel`. The build installs the Capacitor project's separate dependencies from `src-capacitor/package-lock.json` before compiling, so Capacitor plugins resolve in Vercel's clean build environment. It then copies `downloads/tendalista.apk` into the static output at `/downloads/tendalista.apk`. The current APK is a debug/testing build, not a production-signed release. Set the Vercel project root directory to `frontend`.

## Cached data and product updates

TanStack Vue Query caches product, category, store-settings, and dashboard responses. The cache is persisted in IndexedDB for up to seven days, shared by the web and Capacitor code, and uses per-data stale times (products 5 minutes, categories/settings 30 minutes, dashboard 2 minutes). Authentication responses are not placed in the query cache.

The public catalog checks the API's product-list version every 45 seconds while active, when the browser returns to the foreground, and on Capacitor app resume. It keeps showing the saved catalog until the customer selects **Refresh Prices**. A failed refresh leaves the existing catalog and update notice intact. IndexedDB is scoped to the website origin on web and to the Android app's WebView storage on device.

Render applies the committed product-version migration with its configured `npm run prisma:deploy` pre-deploy step. For a local Android build after the API migration is available, run `npx quasar build -m capacitor -T android`; use a production signing key for public releases.

## Commands

- `npm run dev` - start the Quasar development server
- `npm run typecheck` - run strict Vue and TypeScript checks
- `npm run lint:check` - check formatting and ESLint
- `npm run lint` - format and automatically fix lint issues
- `npm run build` - create a production SPA build
- `npm run build:vercel` - build the SPA and include the Android APK download

## Routes

- `/` - public product catalog
- `/admin/login` - administrator login
- `/admin/dashboard` - dashboard
- `/admin/products` - product management
- `/admin/categories` - category management
- `/admin/settings` - store settings

Administrator login requires only the password. The administrator email is fixed by the backend environment.

## Backend Integration

The frontend uses the real Express API through the centralized Axios client. No mock product, category, settings, or dashboard data is used in production UI flows.
