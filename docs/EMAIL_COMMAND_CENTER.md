# Brokerage Email Command Center

Email is a **primary transaction-ingestion system**, not CRM sync.

## Connection modes

| Mode | Behavior |
| --- | --- |
| Shared mailbox | AI monitors company inbox (`charter@`, `quotes@`, `sales@`, …) and assigns to trip/customer |
| Individual mailbox | Broker connects personal account; managers see full message, metadata, or trip-related only per permissions |
| Forwarding | `tenant@inbound.brokersuite.com` |
| BCC capture | `trip-{id}@inbound.brokersuite.com` attaches directly to that trip |

Providers: Microsoft 365, Outlook shared mailboxes, Gmail, Google Workspace.

## Visibility levels

`private` · `trip_shared` · `team_shared` · `company_shared` · `metadata_only` · `restricted`

Also supported: delegation, vacation coverage, departure reassignment, legal holds, retention, trip export, audit logs.

## Retail request detection flow

1. Match sender → customer (or create)
2. Check duplicate itinerary / open opportunity
3. Create **draft trip**
4. Assign broker
5. Associate original email
6. Identify missing fields
7. Draft response (broker sends — no auto-send in v1)
8. Start SLA timer
9. Place in sales pipeline

Broker actions: Approve & create · Edit · Merge · Mark non-trip · Reassign · Draft response · Begin sourcing

## Quote intake flow

1. Identify trip (route, dates, aircraft, RFQ ref, thread, trip address, Avinode ref, …)
2. Identify operator
3. New vs revised quote → version tree
4. Structured extraction with per-field confidence
5. Attach originals
6. Recalculate margin / update sourcing board
7. Notify broker; suggest customer visibility

Low-confidence fields are highlighted for human review; corrections improve tenant-specific extraction rules.

## Automation rules (admin-configurable)

Examples: approved-operator PDF → supplier quote; unassigned 5 minutes → notify manager; quote >10% above lowest → store but don’t recommend; VIP → escalate; cancel/mechanical within 72h → recovery workflow.
