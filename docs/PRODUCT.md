# BrokerSuite — Retail Charter Brokerage Operating System

## Positioning

An AI-powered brokerage operating system that reads every customer request and operator quote entering the company, creates and updates trips automatically, organizes aircraft options, builds retail proposals, collects payment, and manages every booking through completion.

This is **not** an operator/fleet-management system. FL3XX, Leon, Schedaero, JetInsight, and most Portside functionality are primarily operator systems. They matter as integrations, but they do not define this product.

### Primary competitors and reference points

- Avinode TripManager
- Tuvoli
- eCharterConnect
- Generic CRMs (Salesforce, HubSpot)
- The broker’s current stack: Outlook/Gmail, spreadsheets, Avinode, DocuSign, accounting software

### Two connected sides

```text
RETAIL SALES SIDE
Customer request → New trip → Customer CRM → Sourcing → Retail proposal → Contract → Checkout → Booking

SUPPLIER PROCUREMENT SIDE
Operator outreach → Operator quote emails → Quote extraction → Cost comparison → Negotiation → Aircraft selection → Operator confirmation → Payable and reconciliation
```

## Core product rule

> Every email, text, website submission, app request, operator quote, attachment, and phone transcript must either create a new structured brokerage record or attach to an existing one. Nothing valuable should remain trapped in an inbox.

The platform manages the brokerage’s most valuable assets: **customers, requests, supplier options, communications, pricing knowledge, bookings, and gross margin.**

## Central feature

An **AI-controlled brokerage inbox** — a primary transaction-ingestion system, not merely CRM email sync.

## Development phases

### Phase 1 — Email ingestion, Brokerage CRM, Intelligent Inbox

- Multi-tenant user management
- Customer CRM
- Microsoft and Google email connections
- Shared mailbox support
- Email classification
- New retail-request detection
- Automatic draft-trip creation
- Duplicate-trip detection
- Customer matching
- Broker assignment
- Unified brokerage inbox
- AI summaries
- Draft responses
- Sales pipeline

### Phase 2 — Quote Intelligence

- Trip-specific inbound email addresses
- Operator RFQ management
- Quote-email detection
- PDF and attachment extraction
- Structured supplier quotes with versioning
- Side-by-side comparison, expiration alerts, cancellation-term analysis

### Phase 3 — Retail Proposal and Checkout

- Branded customer proposals
- Digital contracts and e-signature
- ACH, card, and wire checkout
- Passenger portal and booking conversion

### Phase 4 — Booked Trip Management

- Customer app, live itinerary, passenger records
- Catering/transportation, flight tracking
- Schedule-change detection and recovery
- Operator payment tracking

### Phase 5 — AI Brokerage Automation

- Sourcing recommendations, negotiation assistant
- Margin intelligence, follow-up automation
- Commission calculations, management intelligence
