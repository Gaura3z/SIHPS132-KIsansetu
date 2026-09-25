# KisanSetu

KisanSetu runs locally without Firebase, Google Cloud SQL, or any cloud API key.

## Local setup

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env`.
3. Leave `SQL_HOST` blank for local mode.
4. Run `npm install`, then `npm run dev`.
5. Open `http://localhost:3000`.

In local mode, users, produce lots, offers, deals, grievances, storage requests,
and transaction records are saved to `.data/kisansetu.local.json`. The file is
ignored by Git and is created automatically on first startup. Delete that file
only when you intentionally want to reset the local demo database.

## Optional PostgreSQL mode

For a hosted or team deployment, set `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, and
`SQL_DB_NAME`. The existing Drizzle PostgreSQL schema and seed path are used when
those variables are present. Firebase remains optional; local registration and
login use the KisanSetu API directly.

## Data provenance

Warehouse availability is presented as an MSWC public-directory snapshot with
its source URL, source timestamp, and sync timestamp. It is not represented as
real-time IoT telemetry.

