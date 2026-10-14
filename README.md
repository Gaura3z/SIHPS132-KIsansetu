# KisanSetu

KisanSetu is a Maharashtra focused agricultural market linkage prototype. It brings together mandi price discovery, estimated selling options, buyer matching, produce lot management, storage guidance, transport planning, and deal tracking for farmers and related roles.

> **Project status:** Prototype/demo application. Seeded personas and activity are illustrative. A successful local build does not establish production readiness or validate every workflow.

## Product preview

Try the [live deployment](https://sihps-132-ki-sansetu.vercel.app/). These screenshots were captured from the deployed app using its seeded demo persona and current UI. Example lots and calculated payouts are demonstration data, not verified transactions or guaranteed market quotes.

### Farmer dashboard

The overview brings the journey together: market and weather context, produce lots, buyer matches, and estimated net realisation.

![KisanSetu deployed farmer dashboard](docs/screenshots/01-deployed-farmer-dashboard.png)

### Ranked selling options

The advisor compares sale channels after estimated freight and deductions, with payout and transit details for each option.

![KisanSetu deployed ranked selling options](docs/screenshots/02-deployed-selling-options.png)

## Features in the implementation

- Role-specific interfaces for farmers, FPOs, buyers, logistics providers, and administrators.
- Produce lot, buyer demand, deterministic matching, negotiation offer, deal lifecycle, grievance, and transaction record API routes.
- Market price and trend views, with a Maharashtra Agmarknet/data.gov.in integration and bundled data paths.
- Estimated net realisation comparisons, transport calculations, warehouse directory records, and weather views.
- Optional Gemini assistant, Firebase utilities, Google Maps routes, and PostgreSQL persistence.
- Local mode stores application records in `.data/kisansetu.local.json`; generated records stay out of Git.

## Technology

React 19, TypeScript, Vite, Tailwind CSS, Recharts, Express, Drizzle ORM, and PostgreSQL. In local mode the server uses a JSON file store; external services are conditional on their configuration and availability.

## Run locally

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Local mode does not require Firebase or PostgreSQL. The development server can fetch Agmarknet observations from data.gov.in when a resource ID and API key are available; otherwise it uses bundled/fallback data paths. The observed local startup fetched 479 Maharashtra records successfully.

The ignored `.env` file is loaded when present. Copy `.env.example` to `.env` only if configuring optional services. Keep credentials private.

## Optional configuration

| Variable | Purpose |
| --- | --- |
| `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME` | PostgreSQL connection for hosted/team persistence |
| `DATABASE_URL` or `POSTGRES_URL` | Alternative PostgreSQL connection strings |
| `LOCAL_DATA_FILE` | Override the local JSON store path |
| `LOCAL_PERSISTENCE=false` | Disable writes to the local JSON store |
| `GEMINI_API_KEY` | Enable Gemini-backed assistant features |
| `GOOGLE_MAPS_API_KEY` | Enable Google Maps API-backed routes/geocoding |
| `VITE_FIREBASE_API_KEY` and related `VITE_FIREBASE_*` values | Enable Firebase client integration |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Optional Firebase Admin configuration |
| `DATA_GOV_API_KEY`, `DATA_GOV_RESOURCE_ID` | Configure the Agmarknet/data.gov.in resource request |
| `SESSION_SECRET` | Set a long random value for Vercel deployments |

See `.env.example` for the variable names without credentials. Browser-exposed
Vite variables use the `VITE_` prefix and are included in the client bundle;
never put private server credentials in `VITE_` variables.

## Checks

```bash
npm run lint
npm run build
```

There is no test script configured in `package.json`.

## Data and limitations

- Demo accounts, seeded lots, buyers, deals, and recent activity are illustrative sample records, not verified real users or transactions. The current sign-in screen selects a local demo persona; it does not verify the entered phone/email or PIN.
- Market API status reports the source and last successful sync. Treat bundled or cached observations as snapshots, and check timestamps before relying on a price. Market records can be stale if the external source is unavailable.
- Warehouse availability is displayed from an MSWC public-directory snapshot with its source and sync timestamps. It is not real-time IoT telemetry.
- Weather, maps, and AI features depend on configured external services. Their availability was not established by the local build check.
- The implementation includes a local demo store, but that does not validate hosted deployment, production authentication, payment processing, regulatory approval, or operational security.

## Deployment

The repository contains Vercel configuration, but this audit did not verify a live deployment. No live demo URL is currently documented.
