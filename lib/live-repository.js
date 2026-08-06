import { prisma } from "./db";
import { ensureBootstrap } from "./bootstrap";
import { mapMessage, mapQuote } from "./workspace";

export async function listMessages(tenantSlug) {
  const tenant = await ensureBootstrap(tenantSlug);
  const messages = await prisma.message.findMany({
    where: { tenantId: tenant.id },
    orderBy: { receivedAt: "desc" },
  });
  return messages.map(mapMessage);
}

export async function listTrips(tenantSlug) {
  const tenant = await ensureBootstrap(tenantSlug);
  const trips = await prisma.trip.findMany({
    where: { tenantId: tenant.id },
    include: { legs: true },
    orderBy: { createdAt: "desc" },
  });
  const { mapTrip } = await import("./workspace");
  return trips.map(mapTrip);
}

export async function listQuotes(tenantSlug, tripId = null) {
  const tenant = await ensureBootstrap(tenantSlug);
  const quotes = await prisma.supplierQuote.findMany({
    where: { tenantId: tenant.id, ...(tripId ? { tripId } : {}) },
    include: { versions: true },
    orderBy: { createdAt: "desc" },
  });
  return quotes.map(mapQuote);
}

export async function createOrReviseQuote(input) {
  const tenant = await ensureBootstrap();
  const existing = await prisma.supplierQuote.findFirst({
    where: {
      tenantId: tenant.id,
      tripId: input.tripId,
      supplierName: { equals: input.supplierName, mode: "insensitive" },
      aircraftType: { equals: input.aircraftType, mode: "insensitive" },
    },
    include: { versions: true },
  });

  if (existing) {
    const version = await prisma.supplierQuoteVersion.create({
      data: {
        quoteId: existing.id,
        version: existing.versions.length + 1,
        reason: "Revised quote extraction",
        operatorCost: input.operatorCost,
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
        fields: input.fields,
      },
    });
    const quote = await prisma.supplierQuote.findUnique({
      where: { id: existing.id },
      include: { versions: true },
    });
    return { quote: mapQuote(quote), revision: true, version };
  }

  const quote = await prisma.supplierQuote.create({
    data: {
      tenantId: tenant.id,
      tripId: input.tripId,
      supplierName: input.supplierName,
      aircraftType: input.aircraftType,
      tailNumber: input.tailNumber ?? null,
      messageId: input.messageId,
      recommendToCustomer: false,
      versions: {
        create: [
          {
            version: 1,
            reason: "Initial extraction",
            operatorCost: input.operatorCost,
            expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
            fields: input.fields,
          },
        ],
      },
    },
    include: { versions: true },
  });

  return { quote: mapQuote(quote), revision: false };
}

export async function ingestInboundEmail(email) {
  const tenant = await ensureBootstrap();
  const key = `${email.provider}:${email.providerMessageId}`;
  const existing = await prisma.idempotencyKey.findUnique({
    where: { tenantId_key: { tenantId: tenant.id, key } },
  });
  if (existing) return { ...existing.result, idempotentReplay: true };

  const classification = classify(`${email.subject}\n${email.text}`, email.attachments || []);
  const tripId = tripFromAddress(email.to);

  const message = await prisma.message.create({
    data: {
      tenantId: tenant.id,
      provider: email.provider,
      providerMessageId: email.providerMessageId,
      mailbox: email.mailbox,
      fromName: email.from.name,
      fromEmail: email.from.email,
      subject: email.subject,
      preview: email.text.slice(0, 180),
      body: email.text,
      receivedAt: new Date(email.receivedAt),
      classification: classification.type,
      classificationConfidence: classification.confidence,
      tripId,
      urgency: classification.urgency,
      requiredAction: classification.action,
      visibility: "team_shared",
      aiSummary: classification.summary,
      attachments: (email.attachments || []).map((attachment) => attachment.name),
      read: false,
    },
  });

  const result = {
    message: mapMessage(message),
    processing: processingPlan(classification.type),
    idempotentReplay: false,
  };

  await prisma.idempotencyKey.create({
    data: { tenantId: tenant.id, key, result },
  });

  await prisma.auditEvent.create({
    data: {
      tenantId: tenant.id,
      actor: "BrokerSuite AI",
      action: "Ingested email",
      subject: message.subject,
      detail: classification.type,
    },
  });

  return result;
}

function classify(text, attachments) {
  const source = text.toLowerCase();
  if (/(updated price|revised quote|new price)/.test(source)) {
    return result("revised_operator_quote", 0.91, 88, "review", "Likely revised supplier quote; extract as a new version.");
  }
  if (/(quote|aircraft|tail number|all-in)/.test(source) && attachments.length) {
    return result("operator_quote", 0.87, 75, "review", "Likely operator quote with attachments; extract fields and match an open trip.");
  }
  if (/(cancel|mechanical|unavailable)/.test(source)) {
    return result("schedule_change", 0.94, 100, "review", "Potential disruption detected; evaluate departure proximity and open recovery.");
  }
  if (/(invoice|amount due)/.test(source)) {
    return result("invoice", 0.9, 65, "review", "Invoice detected; match supplier, trip, confirmation, and payable.");
  }
  if (/(need a jet|charter|flight request|fly from)/.test(source)) {
    return result("new_retail_request", 0.84, 82, "approve", "Likely new retail charter request; extract itinerary and create a draft trip.");
  }
  return result("unrelated", 0.52, 20, "review", "Message needs human classification.");
}

function result(type, confidence, urgency, action, summary) {
  return { type, confidence, urgency, action, summary };
}

function tripFromAddress(addresses) {
  const match = addresses.join(" ").match(/trip-(\d+)@inbound\.brokersuite\.com/i);
  return match ? null : null; // trip IDs are cuid now; BCC linking resolves by display lookup later
}

function processingPlan(type) {
  if (["operator_quote", "revised_operator_quote"].includes(type)) {
    return ["trip_match", "attachment_ocr", "quote_extraction", "confidence_review"];
  }
  if (type === "new_retail_request") {
    return ["customer_match", "itinerary_extraction", "duplicate_check", "draft_trip", "broker_assignment"];
  }
  if (type === "schedule_change") {
    return ["trip_match", "departure_proximity", "recovery_rules", "broker_alert"];
  }
  return ["entity_match", "human_review"];
}
