# BrokerSuite

AI-powered **retail charter brokerage operating system** — not an operator/fleet dispatch platform.

> Reads every customer request and operator quote entering the company, creates and updates trips automatically, organizes aircraft options, builds retail proposals, collects payment, and manages every booking through completion.

## Core rule

Every email, text, website submission, app request, operator quote, attachment, and phone transcript must either create a new structured brokerage record or attach to an existing one.

## This repository (Phase 1 foundation)

Demo UI and domain scaffolding for:

- **Unified brokerage inbox** with classification filters and AI intelligence panel
- **Draft trip creation** from retail request detection
- **Customer CRM** with multi-role trip contacts
- **Sales pipeline** fed by a single intake model
- **Quote intelligence** with field confidence and version history
- Trip-centric communication timeline

See [docs/PRODUCT.md](docs/PRODUCT.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — redirects to the inbox.

## Demo tenant

**Skyway Charter** with sample Naples→White Plains retail request, MIA→ASE sourcing trip with revised CJ3+ quote, and VIP customer Harper Capital.
