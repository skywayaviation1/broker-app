# BrokerSuite API and adapter boundaries

All production requests are authenticated and tenant-derived. The demo accepts `x-tenant-id` for reads; do not trust a client-supplied tenant identifier in production.

## Unified trip intake

`POST /api/intake`

Headers:

```http
Content-Type: application/json
Idempotency-Key: crm-lead-94820
```

Body:

```json
{
  "tenantId": "tenant_skyway",
  "source": "website_widget",
  "requester": {
    "name": "John Harper",
    "email": "john@harpercapital.com"
  },
  "legs": [
    {
      "origin": { "rawValue": "Naples", "resolvedAirport": "KAPF" },
      "destination": { "rawValue": "White Plains", "resolvedAirport": "KHPN" },
      "departureDate": "2026-08-07",
      "departureWindow": {
        "start": "07:00",
        "end": "11:00",
        "precision": "estimated"
      },
      "passengerCount": 6
    }
  ],
  "returnRequired": false,
  "consent": true
}
```

The service customer-matches (or creates), duplicate-checks, assigns a broker, records missing information, and creates a draft trip. A duplicate warning does not silently discard either request.

## Provider-neutral email webhook

`POST /api/webhooks/inbound-email`

Adapters for Microsoft Graph, Gmail, forwarding, and BCC capture normalize into:

```json
{
  "tenantId": "tenant_skyway",
  "provider": "microsoft",
  "mailbox": "quotes@flyskyway.com",
  "providerMessageId": "graph-message-id",
  "from": { "name": "Horizon Jets", "email": "quotes@horizonjets.com" },
  "to": ["quotes@flyskyway.com"],
  "cc": [],
  "subject": "Updated price",
  "text": "Updated price is $29,500 if you can confirm today.",
  "receivedAt": "2026-08-06T00:35:00Z",
  "attachments": [
    {
      "name": "quote.pdf",
      "contentType": "application/pdf",
      "storageKey": "tenant/message/quote.pdf",
      "size": 284221
    }
  ]
}
```

Set `INBOUND_WEBHOOK_SECRET` in production and pass it as `x-webhook-secret`. Provider signature verification belongs in each provider adapter before normalization.

## Quote extraction

`POST /api/quotes`

Structured extraction writes a new quote or appends a version when trip, supplier, and aircraft match. Every field includes confidence and supporting text.

## Repository

`lib/repository.js` is the running demo adapter. It provides tenant-scoped list/get/insert/update, idempotency, and audit hooks. Replace it with PostgreSQL transactions using `db/schema.sql`; the service/API interface does not change.

Required production jobs:

1. Mailbox subscription renewal and delta sync
2. Attachment virus scan → object storage → OCR/extraction
3. AI classification/extraction with prompt/model version recording
4. SLA and quote-expiration timers
5. Flight tracking and schedule-change ingestion
6. Payment/accounting reconciliation
7. Retention, legal hold, and audit export
