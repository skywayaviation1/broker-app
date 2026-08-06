-- BrokerSuite canonical PostgreSQL schema.
-- Every table is tenant-scoped; production repositories must set app.tenant_id
-- and enforce row-level security policies using this column.

create extension if not exists pgcrypto;

create table tenants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  settings jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table users (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  email text not null,
  name text not null,
  role text not null check (role in ('admin','manager','broker','operations','finance','viewer')),
  team text,
  permissions jsonb not null default '{}',
  status text not null default 'active',
  unique (tenant_id, email)
);

create table customer_accounts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  name text not null,
  company text,
  domain text,
  tier text not null default 'standard',
  owner_user_id uuid references users(id),
  annual_spend numeric(14,2) not null default 0,
  aliases jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create table contacts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  account_id uuid not null references customer_accounts(id),
  name text not null,
  email text,
  phone text,
  role text,
  is_primary boolean not null default false,
  relationships jsonb not null default '[]'
);

create table trips (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  display_id bigint not null,
  account_id uuid not null references customer_accounts(id),
  requesting_contact_id uuid references contacts(id),
  primary_traveler_id uuid references contacts(id),
  travel_arranger_id uuid references contacts(id),
  billing_contact_id uuid references contacts(id),
  approving_contact_id uuid references contacts(id),
  relationship_owner_id uuid references users(id),
  assigned_broker_id uuid references users(id),
  status text not null,
  pipeline_stage text not null,
  source text not null,
  source_reference text,
  return_required boolean not null default false,
  needs_approval boolean not null default true,
  missing_fields jsonb not null default '[]',
  confidence numeric(4,3),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, display_id)
);

create table trip_legs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  trip_id uuid not null references trips(id) on delete cascade,
  sequence integer not null,
  origin_raw text not null,
  origin_airport text,
  destination_raw text not null,
  destination_airport text,
  departure_date date,
  departure_window_start time,
  departure_window_end time,
  time_precision text,
  passenger_count integer,
  unique (trip_id, sequence)
);

create table mailbox_connections (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  user_id uuid references users(id),
  provider text not null,
  connection_type text not null,
  mailbox text not null,
  visibility text not null,
  credentials_key text,
  sync_cursor text,
  status text not null default 'connected',
  unique (tenant_id, provider, mailbox)
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  connection_id uuid references mailbox_connections(id),
  provider_message_id text,
  provider_thread_id text,
  mailbox text,
  from_name text,
  from_email text,
  recipients jsonb not null default '[]',
  subject text,
  body_text text,
  body_html_storage_key text,
  received_at timestamptz not null,
  classification text not null,
  classification_confidence numeric(4,3),
  urgency integer,
  required_action text,
  visibility text not null,
  ai_summary text,
  extracted_payload jsonb,
  trip_id uuid references trips(id),
  account_id uuid references customer_accounts(id),
  assigned_broker_id uuid references users(id),
  created_at timestamptz not null default now(),
  unique (tenant_id, connection_id, provider_message_id)
);

create table attachments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  message_id uuid not null references messages(id) on delete cascade,
  filename text not null,
  content_type text,
  storage_key text not null,
  size_bytes bigint,
  sha256 text,
  extracted_text_key text
);

create table suppliers (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  legal_name text not null,
  dba text,
  approved boolean not null default false,
  contacts jsonb not null default '[]',
  history jsonb not null default '{}'
);

create table supplier_rfqs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  trip_id uuid not null references trips(id),
  supplier_id uuid not null references suppliers(id),
  status text not null,
  sent_at timestamptz,
  response_at timestamptz,
  reference text,
  outreach_message_id uuid references messages(id)
);

create table supplier_quotes (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  trip_id uuid not null references trips(id),
  supplier_id uuid references suppliers(id),
  source_message_id uuid references messages(id),
  aircraft_type text,
  tail_number text,
  recommend_to_customer boolean not null default false,
  created_at timestamptz not null default now()
);

create table supplier_quote_versions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  quote_id uuid not null references supplier_quotes(id) on delete cascade,
  version integer not null,
  received_at timestamptz not null,
  operator_cost numeric(14,2) not null,
  expires_at timestamptz,
  fields jsonb not null,
  changed_fields jsonb not null default '[]',
  acknowledged_by uuid references users(id),
  unique (quote_id, version)
);

create table proposals (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  trip_id uuid not null references trips(id),
  status text not null,
  branding jsonb not null default '{}',
  retail_total numeric(14,2),
  expires_at timestamptz,
  secure_token_hash text,
  sent_at timestamptz,
  accepted_at timestamptz
);

create table proposal_options (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  proposal_id uuid not null references proposals(id) on delete cascade,
  quote_id uuid not null references supplier_quotes(id),
  retail_price numeric(14,2) not null,
  selected boolean not null default false,
  customer_sort integer not null default 0
);

create table contracts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  trip_id uuid not null references trips(id),
  proposal_id uuid references proposals(id),
  template_version text not null,
  status text not null,
  storage_key text,
  signature_provider_id text,
  signed_at timestamptz
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  trip_id uuid not null references trips(id),
  amount numeric(14,2) not null,
  currency char(3) not null default 'USD',
  method text not null,
  status text not null,
  provider_reference text,
  fee numeric(14,2) not null default 0,
  received_at timestamptz,
  reconciled_at timestamptz
);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  trip_id uuid not null unique references trips(id),
  selected_quote_id uuid references supplier_quotes(id),
  status text not null,
  confirmation jsonb not null default '{}',
  flight_status jsonb not null default '{}',
  booked_at timestamptz not null default now(),
  completed_at timestamptz
);

create table passengers (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  booking_id uuid not null references bookings(id),
  encrypted_profile jsonb not null,
  completeness integer not null default 0
);

create table vendor_orders (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  booking_id uuid not null references bookings(id),
  type text not null,
  status text not null,
  vendor text,
  details jsonb not null default '{}',
  cost numeric(14,2)
);

create table invoices (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  trip_id uuid not null references trips(id),
  supplier_id uuid references suppliers(id),
  amount numeric(14,2) not null,
  status text not null,
  storage_key text,
  matched_quote_version_id uuid references supplier_quote_versions(id)
);

create table commissions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  trip_id uuid not null references trips(id),
  user_id uuid not null references users(id),
  amount numeric(14,2) not null,
  status text not null
);

create table automation_rules (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  name text not null,
  enabled boolean not null default true,
  conditions jsonb not null,
  actions jsonb not null,
  approval_policy jsonb not null default '{}',
  created_by uuid references users(id)
);

create table audit_events (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  actor_type text not null,
  actor_id text,
  action text not null,
  subject_type text not null,
  subject_id text not null,
  detail jsonb,
  ip inet,
  created_at timestamptz not null default now()
);

create index trips_tenant_status_idx on trips(tenant_id, status, updated_at desc);
create index messages_tenant_received_idx on messages(tenant_id, received_at desc);
create index messages_trip_idx on messages(tenant_id, trip_id);
create index quote_trip_idx on supplier_quotes(tenant_id, trip_id);
create index audit_tenant_created_idx on audit_events(tenant_id, created_at desc);
