# BrokerSuite

AI-powered **retail charter brokerage operating system** — not an operator/fleet dispatch platform.

> Reads every customer request and operator quote entering the company, creates and updates trips automatically, organizes aircraft options, builds retail proposals, collects payment, and manages every booking through completion.

## Core rule

Every email, text, website submission, app request, operator quote, attachment, and phone transcript must either create a new structured brokerage record or attach to an existing one.

## Implemented end-to-end MVP

- **AI command center** — classified inbox, SLA/urgency, draft trips, customer matching, duplicate checks, trip-centric threading
- **Retail sales** — CRM, pipeline, trips, branded proposals, contract/checkout workflow
- **Supplier procurement** — RFQs, operator response tracking, quote extraction confidence, revisions, comparison, negotiation draft
- **Booked-trip operations** — passengers, catering, transport, flight status, recovery, customer notifications
- **Finance** — customer receipts, operator payables, commissions, three-way reconciliation
- **Automation** — tenant rules and explicit human approval guardrails
- **Tenant administration** — mailbox/integration status, users, visibility controls, inbound addresses, audit events
- **Customer experience** — private portal, request form, and embeddable website widget
- **Backend boundary** — validated intake, email webhook, trips/messages/quotes APIs, idempotency, tenant-scoped repository interface
- **Canonical database** — PostgreSQL schema for the full system in `db/schema.sql`

See [docs/PRODUCT.md](docs/PRODUCT.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — redirects to the brokerage overview.

Useful routes:

- `/inbox`, `/pipeline`, `/sourcing`, `/quotes`
- `/proposals`, `/operations`, `/finance`, `/automation`
- `/customers`, `/settings`
- `/portal`, `/request`

## APIs

- `POST /api/intake` — normalized request intake from every channel
- `POST /api/webhooks/inbound-email` — provider-neutral email ingestion
- `GET /api/messages`, `GET /api/trips`
- `GET|POST /api/quotes` — quote reads and version-aware extraction writes
- `GET /api/health`

See [docs/API.md](docs/API.md) for payloads and adapter boundaries.

## Production adapters

The repo runs without third-party credentials using deterministic demo data and an in-memory repository adapter. Production deployment must bind the interfaces to:

- PostgreSQL (`db/schema.sql`) and object storage
- Microsoft Graph and Google Gmail OAuth/webhooks
- OCR/document extraction and the selected AI model
- Stripe/ACH/wire reconciliation, DocuSign, QuickBooks/NetSuite
- SMS/WhatsApp, flight tracking, and Avinode APIs

Those systems cannot be activated from source code alone; each brokerage must supply credentials, webhooks, commercial accounts, and compliance configuration.

## Demo tenant

**Skyway Charter** with sample Naples→White Plains retail request, MIA→ASE sourcing trip with revised CJ3+ quote, and VIP customer Harper Capital.
