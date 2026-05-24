# Briefings

Brief delivery and review tool for tech, pharmaceutical, and adtech teams.

## Local development

```bash
cp .env.example .env.local
# Fill in DATABASE_* and BR_ADMIN_AUTH_SECRET in .env.local

npm install
npm run dev        # http://localhost:3000
```

## Commands

```bash
npm run dev          # development server
npm run build        # production build
npm run start        # serve production build
npm run lint         # ESLint
npm run type-check   # TypeScript (no emit)
```

## Database

Apply `db/schema.sql` to a new, empty database before running the app.

```bash
# PlanetScale
pscale shell <database> <branch> < db/schema.sql

# Postgres / psql
psql $DATABASE_URL < db/schema.sql
```

Future schema changes go in `db/migrations/` as numbered SQL files.

## Environment variables

Copy `.env.example` → `.env.local` and fill in:

| Variable | Required | Notes |
|----------|----------|-------|
| `DATABASE_URL` | Yes (or split vars) | Full connection string |
| `DATABASE_HOST` / `DATABASE_USERNAME` / `DATABASE_PASSWORD` | Alt | PlanetScale split credentials |
| `BR_ADMIN_AUTH_SECRET` | Yes | Admin password + HMAC key (≥32 chars) |
| `NEXT_PUBLIC_SITE_URL` | Yes | No trailing slash |
| `NEXT_PUBLIC_APP_SLUG` | Recommended | Analytics context segment |
| `BR_DEV_ADMIN_BYPASS` | Dev only | Never set in production |

## Stack

- Next.js 16 App Router + TypeScript
- Tailwind CSS v4
- Geist font
- PlanetScale / MySQL (adapter in `lib/db.ts`)
- Framer Motion, @dnd-kit, bcryptjs, Sharp

## Deployment (Netlify)

Set the above env vars in the Netlify UI, then deploy. `netlify.toml` is pre-configured.
