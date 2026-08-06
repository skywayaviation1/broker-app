# Architecture — Phase 1 Foundation

## Domain model (core entities)

| Entity | Purpose |
| --- | --- |
| `Tenant` | Brokerage organization (multi-tenant) |
| `User` / `Broker` | Platform users with roles and mailbox connections |
| `CustomerAccount` | Retail customer / company account |
| `Contact` | People on an account (principal, EA, billing, etc.) |
| `Trip` / `TripRequest` | Structured charter opportunity from any intake source |
| `TripLeg` | Origin/destination/time for each segment |
| `Message` | Ingested email/SMS/chat/transcript classified and linked |
| `Supplier` | Operator / aircraft provider |
| `SupplierQuote` + `QuoteVersion` | Extracted operator offers with confidence scores |
| `PipelineStage` | Sales pipeline placement for a trip |

## Intake principle

All request sources (email, website widget, portal, SMS, WhatsApp, phone transcript, chat, referral, manual, API, spreadsheet, corporate desk) create the same `TripRequest` record.

## Email connection modes

1. **Shared mailbox** — AI monitors company inbox and assigns to trip/customer
2. **Individual mailbox** — Broker connects personal account; visibility controlled by permission
3. **Forwarding** — `tenant@inbound.brokersuite.com`
4. **BCC capture** — `trip-{id}@inbound.brokersuite.com`

## Message classification taxonomy

`new_retail_request` · `customer_revision` · `customer_question` · `operator_rfq` · `operator_quote` · `revised_operator_quote` · `operator_decline` · `operator_confirmation` · `contract` · `invoice` · `payment` · `passenger_info` · `fbo_info` · `catering` · `ground_transport` · `schedule_change` · `cancellation` · `internal` · `unrelated`

## Trip-centric linking

Messages link to any combination of: Customer, Contact, Trip, TripLeg, Supplier RFQ, Supplier Quote, Proposal, Contract, Payment, Invoice, Vendor Order — producing a complete trip timeline across provider threads.

## Customer role model on a trip

Customer account · Requesting contact · Primary traveler · Travel arranger · Billing contact · Approving contact · Relationship owner · Assigned broker

## Inbox navigation (product UI)

New retail requests · Unassigned · Operator quotes · Quotes requiring review · Customer changes · Booking confirmations · Passenger updates · Schedule changes · Invoices · Payment issues · Trip alerts · Unclassified

## This codebase (v0)

Demo-ready Next.js app shell with:

- Unified brokerage inbox (columns + AI intelligence panel)
- Draft trip creation from classified retail requests
- Duplicate-trip warnings
- Quote intake with field confidence and versioning
- Customer CRM list
- Sales pipeline board

Backend connectors (Microsoft 365, Google, extraction models) are stubbed behind `lib/` services for Phase 1 UI and domain scaffolding.
