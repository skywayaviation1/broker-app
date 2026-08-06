export function formatRoute(trip) {
  if (!trip?.legs?.length) return "—";
  const first = trip.legs[0];
  const origin = first.origin.resolvedAirport || first.origin.rawValue;
  const dest = first.destination.resolvedAirport || first.destination.rawValue;
  if (trip.legs.length === 1) return `${origin}–${dest}`;
  return `${origin}–${dest} (+${trip.legs.length - 1})`;
}

export function classificationLabel(c) {
  const map = {
    new_retail_request: "Retail request",
    customer_revision: "Customer change",
    customer_question: "Customer question",
    operator_rfq: "Operator RFQ",
    operator_quote: "Operator quote",
    revised_operator_quote: "Quote revision",
    operator_decline: "Operator decline",
    operator_confirmation: "Confirmation",
    contract: "Contract",
    invoice: "Invoice",
    payment: "Payment",
    passenger_info: "Passenger info",
    fbo_info: "FBO info",
    catering: "Catering",
    ground_transport: "Ground transport",
    schedule_change: "Schedule change",
    cancellation: "Cancellation",
    internal: "Internal",
    unrelated: "Unclassified",
  };
  return map[c] || c;
}

export function actionLabel(a) {
  const map = {
    review: "Review",
    reply: "Reply",
    approve: "Approve",
    pay: "Reconcile",
    merge: "Merge",
    reassign: "Assign",
    begin_sourcing: "Begin sourcing",
    none: "—",
  };
  return map[a] || a;
}

export function money(n) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n || 0);
}

export function tripStageLabel(stage) {
  const map = {
    new: "New",
    contacted: "Contacted",
    qualifying: "Qualifying",
    sourcing: "Sourcing",
    proposal: "Proposal",
    negotiation: "Negotiation",
    won: "Won",
    lost: "Lost",
  };
  return map[stage] || stage;
}

export function slaLabel(receivedAt, now = Date.now()) {
  const ms = now - new Date(receivedAt).getTime();
  const mins = Math.max(0, Math.floor(ms / 60000));
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ${mins % 60}m`;
  return `${Math.floor(hrs / 24)}d`;
}

export function latestQuoteVersion(quote) {
  return quote.versions[quote.versions.length - 1];
}

export function filterMessages(list, filterId) {
  switch (filterId) {
    case "all":
      return list;
    case "unassigned":
      return list.filter((m) => m.classification === "new_retail_request" && !m.brokerId);
    case "operator_quote":
      return list.filter((m) => ["operator_quote", "revised_operator_quote"].includes(m.classification));
    case "quotes_review":
      return list.filter((m) => m.requiredAction === "review" && ["operator_quote", "revised_operator_quote"].includes(m.classification));
    case "alerts":
      return list.filter((m) => m.urgency >= 85);
    case "unrelated":
      return list.filter((m) => m.classification === "unrelated");
    case "invoice":
      return list.filter((m) => m.classification === "invoice");
    case "payment":
      return list.filter((m) => m.classification === "payment");
    default:
      return list.filter((m) => m.classification === filterId);
  }
}

export function inboxCounts(list) {
  const counts = {
    all: list.length,
    new_retail_request: 0,
    unassigned: 0,
    operator_quotes: 0,
    quotes_review: 0,
    customer_revision: 0,
    operator_confirmation: 0,
    passenger_info: 0,
    schedule_change: 0,
    invoice: 0,
    payment: 0,
    alerts: 0,
    unclassified: 0,
  };
  for (const m of list) {
    if (m.classification === "new_retail_request") counts.new_retail_request += 1;
    if (m.classification === "new_retail_request" && !m.brokerId) counts.unassigned += 1;
    if (["operator_quote", "revised_operator_quote"].includes(m.classification)) counts.operator_quotes += 1;
    if (m.classification === "customer_revision") counts.customer_revision += 1;
    if (m.classification === "operator_confirmation") counts.operator_confirmation += 1;
    if (m.classification === "passenger_info") counts.passenger_info += 1;
    if (m.classification === "schedule_change") counts.schedule_change += 1;
    if (m.classification === "invoice") counts.invoice += 1;
    if (m.classification === "payment") counts.payment += 1;
    if (m.urgency >= 85) counts.alerts += 1;
    if (m.classification === "unrelated") counts.unclassified += 1;
    if (m.requiredAction === "review" && ["operator_quote", "revised_operator_quote"].includes(m.classification)) {
      counts.quotes_review += 1;
    }
  }
  return counts;
}

export const inboxFilters = [
  { id: "all", label: "All messages", countKey: "all" },
  { id: "new_retail_request", label: "New retail requests", countKey: "new_retail_request" },
  { id: "unassigned", label: "Unassigned requests", countKey: "unassigned" },
  { id: "operator_quote", label: "Operator quotes", countKey: "operator_quotes" },
  { id: "quotes_review", label: "Quotes requiring review", countKey: "quotes_review" },
  { id: "customer_revision", label: "Customer changes", countKey: "customer_revision" },
  { id: "operator_confirmation", label: "Booking confirmations", countKey: "operator_confirmation" },
  { id: "passenger_info", label: "Passenger updates", countKey: "passenger_info" },
  { id: "schedule_change", label: "Schedule changes", countKey: "schedule_change" },
  { id: "invoice", label: "Invoices", countKey: "invoice" },
  { id: "payment", label: "Payment issues", countKey: "payment" },
  { id: "alerts", label: "Trip alerts", countKey: "alerts" },
  { id: "unrelated", label: "Unclassified", countKey: "unclassified" },
];
