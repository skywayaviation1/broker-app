# BrokerSuite

AI-powered **retail charter brokerage operating system** — live Postgres-backed software, not a demo with dummy operational data.

> Reads every customer request and operator quote entering the company, creates and updates trips automatically, organizes aircraft options, builds retail proposals, collects payment, and manages every booking through completion.

## Live mode

- PostgreSQL persistence via Prisma
- Empty operational state on first boot (no seeded trips, messages, quotes, or bookings)
- Tenant bootstrap only: Skyway Charter users, automation rules, integration placeholders, inbound addresses
- All UI pages read from `/api/workspace`
- Create real customers, trips, and portal requests through the product

## Run locally

```bash
npm install
cp .env.example .env   # or set DATABASE_URL
npx prisma migrate deploy
npm run db:bootstrap
npm run dev
```

## Deploy

Requires `DATABASE_URL` on Vercel. Build runs `prisma generate && next build`.

```bash
npx vercel --prod --yes --token "$VERCEL_TOKEN"
```

## Claim the database

If you used Prisma `create-db`, claim the temporary database so it is not auto-deleted:

`CLAIM_URL` is written to `.env` during provisioning.

## Primary routes

- `/dashboard`, `/inbox`, `/pipeline`, `/trips`, `/sourcing`, `/quotes`
- `/proposals`, `/operations`, `/finance`, `/automation`, `/customers`, `/settings`
- `/portal`, `/request`

## APIs

- `GET /api/workspace` — full live tenant snapshot
- `POST /api/intake` — unified request intake
- `POST /api/webhooks/inbound-email` — email ingestion
- `GET|POST|PATCH /api/trips`, `/api/customers`, `/api/messages`, `/api/quotes`
