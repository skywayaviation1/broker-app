import { inboundEmailSchema, validationError } from "@/lib/schemas";
import { idempotentResult, insert, rememberIdempotency } from "@/lib/repository";

export async function POST(request) {
  const secret = process.env.INBOUND_WEBHOOK_SECRET;
  if (secret && request.headers.get("x-webhook-secret") !== secret) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = inboundEmailSchema.safeParse(body);
  if (!parsed.success) return Response.json(validationError(parsed.error), { status: 422 });

  const email = parsed.data;
  const key = `${email.tenantId}:${email.provider}:${email.providerMessageId}`;
  const previous = idempotentResult(key);
  if (previous) return Response.json({ ...previous, idempotentReplay: true });

  const classification = classify(`${email.subject}\n${email.text}`, email.attachments);
  const tripId = tripFromAddress(email.to) || null;
  const message = {
    id: `msg_${crypto.randomUUID()}`,
    tenantId: email.tenantId,
    provider: email.provider,
    providerMessageId: email.providerMessageId,
    mailbox: email.mailbox,
    fromName: email.from.name,
    fromEmail: email.from.email,
    subject: email.subject,
    preview: email.text.slice(0, 180),
    body: email.text,
    receivedAt: email.receivedAt,
    classification: classification.type,
    classificationConfidence: classification.confidence,
    tripId,
    accountId: null,
    supplierId: null,
    quoteId: null,
    brokerId: null,
    urgency: classification.urgency,
    requiredAction: classification.action,
    visibility: "team_shared",
    aiSummary: classification.summary,
    draftReply: null,
    attachments: email.attachments.map((attachment) => attachment.name),
    complianceWarnings: [],
    extractedPayload: null,
    read: false,
  };

  insert("messages", message);
  const result = { message, processing: processingPlan(classification.type), idempotentReplay: false };
  rememberIdempotency(key, result);
  return Response.json(result, { status: 202 });
}

function classify(text, attachments) {
  const source = text.toLowerCase();
  if (/(updated price|revised quote|new price)/.test(source)) return result("revised_operator_quote", 0.91, 88, "review", "Likely revised supplier quote; extract as a new version.");
  if (/(quote|aircraft|tail number|all-in)/.test(source) && attachments.length) return result("operator_quote", 0.87, 75, "review", "Likely operator quote with attachments; extract fields and match an open trip.");
  if (/(cancel|mechanical|unavailable)/.test(source)) return result("schedule_change", 0.94, 100, "review", "Potential disruption detected; evaluate departure proximity and open recovery.");
  if (/(invoice|amount due)/.test(source)) return result("invoice", 0.9, 65, "review", "Invoice detected; match supplier, trip, confirmation, and payable.");
  if (/(need a jet|charter|flight request|fly from)/.test(source)) return result("new_retail_request", 0.84, 82, "approve", "Likely new retail charter request; extract itinerary and create a draft trip.");
  return result("unrelated", 0.52, 20, "review", "Message needs human classification.");
}

function result(type, confidence, urgency, action, summary) {
  return { type, confidence, urgency, action, summary };
}

function tripFromAddress(addresses) {
  const match = addresses.join(" ").match(/trip-(\d+)@inbound\.brokersuite\.com/i);
  return match ? `trip_${match[1]}` : null;
}

function processingPlan(type) {
  if (["operator_quote", "revised_operator_quote"].includes(type)) return ["trip_match", "attachment_ocr", "quote_extraction", "confidence_review"];
  if (type === "new_retail_request") return ["customer_match", "itinerary_extraction", "duplicate_check", "draft_trip", "broker_assignment"];
  if (type === "schedule_change") return ["trip_match", "departure_proximity", "recovery_rules", "broker_alert"];
  return ["entity_match", "human_review"];
}
