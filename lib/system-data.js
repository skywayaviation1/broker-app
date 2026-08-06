export const dashboardMetrics = [
  { label: "Open pipeline", value: "$684K", detail: "18 active opportunities", trend: "+12%" },
  { label: "Expected gross profit", value: "$91.4K", detail: "13.4% weighted margin", trend: "+3.1%" },
  { label: "Inbox SLA", value: "4m 18s", detail: "Median first response", trend: "-42s" },
  { label: "Booked this month", value: "$412K", detail: "11 completed sales", trend: "+18%" },
];

export const proposals = [
  {
    id: "prop_1042",
    tripId: "trip_18488",
    customer: "Elena Rivera",
    title: "Miami to Aspen · August 12",
    status: "viewed",
    brand: "Skyway Charter",
    retailTotal: 35500,
    operatorCost: 29500,
    grossProfit: 6000,
    marginPercent: 16.9,
    expiresAt: "2026-08-06T16:00:00Z",
    options: [
      { id: "opt_1", aircraft: "Citation CJ3+", supplier: "Horizon Jets", retail: 35500, selected: true },
      { id: "opt_2", aircraft: "Phenom 300", supplier: "Alpine Air", retail: 39400, selected: false },
    ],
    activity: ["Sent 9:42 AM", "Viewed 9:57 AM", "Option 1 opened 3 times"],
  },
  {
    id: "prop_1039",
    tripId: "trip_18485",
    customer: "John Harper",
    title: "Teterboro to Palm Beach · August 15",
    status: "accepted",
    brand: "Skyway Charter",
    retailTotal: 42800,
    operatorCost: 36100,
    grossProfit: 6700,
    marginPercent: 15.7,
    expiresAt: "2026-08-07T20:00:00Z",
    options: [{ id: "opt_3", aircraft: "Citation Latitude", supplier: "Atlantic Wings", retail: 42800, selected: true }],
    activity: ["Sent Aug 5", "Accepted Aug 5", "Contract signed"],
  },
];

export const contracts = [
  {
    id: "ctr_879",
    tripId: "trip_18485",
    proposalId: "prop_1039",
    customer: "Harper Capital",
    status: "signed",
    signer: "John Harper",
    signedAt: "2026-08-05T21:14:00Z",
    value: 42800,
    template: "US Retail Charter Agreement v4",
  },
  {
    id: "ctr_881",
    tripId: "trip_18488",
    proposalId: "prop_1042",
    customer: "Rivera Holdings",
    status: "draft",
    signer: "Elena Rivera",
    signedAt: null,
    value: 35500,
    template: "US Retail Charter Agreement v4",
  },
];

export const payments = [
  {
    id: "pay_5021",
    tripId: "trip_18485",
    customer: "Harper Capital",
    amount: 42800,
    method: "wire",
    status: "received",
    fee: 0,
    receivedAt: "2026-08-05T22:05:00Z",
    reconciled: true,
  },
  {
    id: "pay_5022",
    tripId: "trip_18488",
    customer: "Rivera Holdings",
    amount: 17750,
    method: "ach",
    status: "scheduled",
    fee: 0,
    receivedAt: null,
    reconciled: false,
  },
];

export const bookings = [
  {
    id: "book_18485",
    tripId: "trip_18485",
    customer: "John Harper",
    route: "KTEB → KPBI",
    departure: "2026-08-15T16:00:00-04:00",
    status: "confirmed",
    aircraft: "Citation Latitude",
    tail: "N887AW",
    operator: "Atlantic Wings",
    passengers: { complete: 3, total: 3 },
    catering: "confirmed",
    groundTransport: "requested",
    flightStatus: "on_time",
    customerPaid: 42800,
    operatorPayable: 36100,
    commission: 1340,
  },
  {
    id: "book_18479",
    tripId: "trip_18479",
    customer: "David Mercer",
    route: "KAPF → KTEB",
    departure: "2026-08-07T08:30:00-04:00",
    status: "attention",
    aircraft: "Hawker 800XP",
    tail: "N228HX",
    operator: "Coastal Charter",
    passengers: { complete: 4, total: 5 },
    catering: "pending",
    groundTransport: "confirmed",
    flightStatus: "operator_schedule_change",
    customerPaid: 38600,
    operatorPayable: 32500,
    commission: 1220,
  },
];

export const supplierRfqs = [
  { id: "rfq_620", tripId: "trip_18492", operator: "Horizon Jets", sentAt: null, status: "draft", route: "KAPF–KHPN", response: null },
  { id: "rfq_617", tripId: "trip_18488", operator: "Horizon Jets", sentAt: "2026-08-05T19:02:00Z", status: "quoted", route: "KMIA–KASE", response: 73 },
  { id: "rfq_618", tripId: "trip_18488", operator: "Alpine Air", sentAt: "2026-08-05T19:03:00Z", status: "quoted", route: "KMIA–KASE", response: 157 },
  { id: "rfq_619", tripId: "trip_18488", operator: "Coastal Charter", sentAt: "2026-08-05T19:03:00Z", status: "declined", route: "KMIA–KASE", response: 42 },
];

export const automationRules = [
  { id: "rule_1", name: "Approved operator quote intake", trigger: "Email from approved operator with attachment", action: "Classify, extract, link trip, notify broker", enabled: true, runs: 147 },
  { id: "rule_2", name: "Unassigned request escalation", trigger: "Retail request unassigned for 5 minutes", action: "Notify sales manager", enabled: true, runs: 12 },
  { id: "rule_3", name: "Low-value quote suppression", trigger: "Operator cost >10% above current lowest", action: "Store without recommendation", enabled: true, runs: 31 },
  { id: "rule_4", name: "VIP immediate alert", trigger: "VIP customer sends request", action: "Notify owner and sales director", enabled: true, runs: 22 },
  { id: "rule_5", name: "72-hour recovery workflow", trigger: "Cancel, unavailable, or mechanical within 72h", action: "Mark critical and open recovery", enabled: true, runs: 3 },
];

export const integrations = [
  { id: "m365_shared", name: "Microsoft 365", account: "charter@flyskyway.com", type: "Shared mailbox", status: "connected", lastSync: "Just now" },
  { id: "google_jake", name: "Google Workspace", account: "jake@flyskyway.com", type: "Individual mailbox", status: "connected", lastSync: "1 min ago" },
  { id: "avinode", name: "Avinode", account: "Skyway Charter", type: "Sourcing", status: "connected", lastSync: "4 min ago" },
  { id: "stripe", name: "Stripe", account: "Skyway Charter LLC", type: "Card + ACH", status: "sandbox", lastSync: "Today" },
  { id: "quickbooks", name: "QuickBooks Online", account: "Skyway Charter LLC", type: "Accounting", status: "attention", lastSync: "Yesterday" },
  { id: "docusign", name: "DocuSign", account: "Contracts", type: "E-signature", status: "connected", lastSync: "Today" },
];

export const teamMembers = [
  { id: "usr_1", name: "Jake Morgan", email: "jake@flyskyway.com", role: "Admin · Senior broker", team: "Naples Sales", access: "Company shared", status: "active" },
  { id: "usr_2", name: "Sarah Chen", email: "sarah@flyskyway.com", role: "Broker", team: "Naples Sales", access: "Team shared", status: "active" },
  { id: "usr_3", name: "Marcus Webb", email: "marcus@flyskyway.com", role: "Broker", team: "Group Desk", access: "Team shared", status: "active" },
  { id: "usr_4", name: "Priya Shah", email: "priya@flyskyway.com", role: "Finance", team: "Accounting", access: "Restricted finance", status: "active" },
];

export const auditEvents = [
  { id: "aud_1", at: "2026-08-06T00:58:00Z", actor: "BrokerSuite AI", action: "Created draft trip", subject: "Trip 18492", detail: "From msg_001 · confidence 94%" },
  { id: "aud_2", at: "2026-08-06T00:47:00Z", actor: "Sarah Chen", action: "Viewed restricted quote", subject: "Supplier Quote 381", detail: "Trip-shared access" },
  { id: "aud_3", at: "2026-08-06T00:35:00Z", actor: "BrokerSuite AI", action: "Created quote version", subject: "Supplier Quote 381 v2", detail: "$31,500 → $29,500" },
  { id: "aud_4", at: "2026-08-05T22:08:00Z", actor: "Priya Shah", action: "Reconciled payment", subject: "Payment 5021", detail: "$42,800 wire" },
];

export const customerPortal = {
  customer: "John Harper",
  upcomingTrip: bookings[0],
  requests: [
    { id: "req_portal_1", route: "KTEB–KPBI", departure: "Aug 15 · 4:00 PM", status: "Booked" },
    { id: "req_portal_2", route: "KAPF–KHPN", departure: "Aug 7 · Morning", status: "Sourcing" },
  ],
  documents: ["Signed charter agreement", "Passenger itinerary", "Payment receipt"],
};
