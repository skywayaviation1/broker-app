import { prisma } from "./db";
import { ensureBootstrap, getTenantBySlug, DEFAULT_TENANT_SLUG } from "./bootstrap";

function mapLeg(leg) {
  return {
    id: leg.id,
    origin: { rawValue: leg.originRaw, resolvedAirport: leg.originAirport, confidence: leg.originAirport ? 1 : 0.5 },
    destination: {
      rawValue: leg.destinationRaw,
      resolvedAirport: leg.destinationAirport,
      confidence: leg.destinationAirport ? 1 : 0.5,
    },
    departureDate: leg.departureDate,
    departureWindow: {
      start: leg.windowStart,
      end: leg.windowEnd,
      precision: leg.timePrecision,
    },
    passengerCount: leg.passengerCount,
  };
}

function mapTrip(trip) {
  return {
    id: trip.id,
    displayId: trip.displayId,
    status: trip.status,
    pipelineStage: trip.pipelineStage,
    accountId: trip.accountId,
    requestingContactId: trip.requestingContactId,
    primaryTravelerId: trip.primaryTravelerId,
    travelArrangerId: trip.travelArrangerId,
    billingContactId: trip.billingContactId,
    assignedBrokerId: trip.assignedBrokerId,
    relationshipOwnerId: trip.relationshipOwnerId,
    legs: (trip.legs || []).sort((a, b) => a.sequence - b.sequence).map(mapLeg),
    returnRequired: trip.returnRequired,
    source: trip.source,
    sourceMessageId: null,
    sourceReference: trip.sourceReference,
    needsApproval: trip.needsApproval,
    missingFields: trip.missingFields,
    confidence: trip.confidence,
    notes: trip.notes,
    createdAt: trip.createdAt.toISOString(),
    updatedAt: trip.updatedAt.toISOString(),
  };
}

function mapMessage(message) {
  return {
    id: message.id,
    mailbox: message.mailbox,
    fromName: message.fromName,
    fromEmail: message.fromEmail,
    subject: message.subject,
    preview: message.preview,
    body: message.body,
    receivedAt: message.receivedAt.toISOString(),
    classification: message.classification,
    classificationConfidence: message.classificationConfidence,
    tripId: message.tripId,
    accountId: message.accountId,
    supplierId: message.supplierId,
    quoteId: message.quoteId,
    brokerId: message.brokerId,
    urgency: message.urgency,
    requiredAction: message.requiredAction,
    visibility: message.visibility,
    aiSummary: message.aiSummary,
    draftReply: message.draftReply,
    attachments: message.attachments,
    complianceWarnings: message.complianceWarnings,
    extractedPayload: message.extractedPayload,
    read: message.read,
  };
}

function mapQuote(quote) {
  return {
    id: quote.id,
    tripId: quote.tripId,
    supplierId: quote.supplierId,
    supplierName: quote.supplierName,
    aircraftType: quote.aircraftType,
    tailNumber: quote.tailNumber,
    messageId: quote.messageId,
    recommendToCustomer: quote.recommendToCustomer,
    versions: (quote.versions || [])
      .sort((a, b) => a.version - b.version)
      .map((version) => ({
        id: version.id,
        version: version.version,
        receivedAt: version.receivedAt.toISOString(),
        reason: version.reason,
        operatorCost: version.operatorCost,
        expiresAt: version.expiresAt ? version.expiresAt.toISOString() : null,
        fields: version.fields,
      })),
  };
}

function mapUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    team: user.team,
    specialties: user.specialties,
    onCall: user.onCall,
    role: user.role,
    access: user.access,
    status: user.status,
  };
}

function mapCustomer(customer) {
  return {
    id: customer.id,
    name: customer.name,
    company: customer.company,
    domain: customer.domain,
    ownerBrokerId: customer.ownerUserId,
    tier: customer.tier,
    annualSpend: customer.annualSpend,
    aliases: customer.aliases,
  };
}

export async function getWorkspace(slug = DEFAULT_TENANT_SLUG) {
  const tenant = await getTenantBySlug(slug);
  const [
    users,
    customers,
    contacts,
    trips,
    messages,
    quotes,
    proposals,
    contracts,
    payments,
    bookings,
    rfqs,
    automationRules,
    integrations,
    mailboxes,
    auditEvents,
  ] = await Promise.all([
    prisma.user.findMany({ where: { tenantId: tenant.id }, orderBy: { name: "asc" } }),
    prisma.customer.findMany({ where: { tenantId: tenant.id }, orderBy: { name: "asc" } }),
    prisma.contact.findMany({ where: { tenantId: tenant.id }, orderBy: { name: "asc" } }),
    prisma.trip.findMany({
      where: { tenantId: tenant.id },
      include: { legs: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.message.findMany({ where: { tenantId: tenant.id }, orderBy: { receivedAt: "desc" } }),
    prisma.supplierQuote.findMany({
      where: { tenantId: tenant.id },
      include: { versions: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.proposal.findMany({ where: { tenantId: tenant.id }, orderBy: { createdAt: "desc" } }),
    prisma.contract.findMany({ where: { tenantId: tenant.id }, orderBy: { createdAt: "desc" } }),
    prisma.payment.findMany({ where: { tenantId: tenant.id }, orderBy: { createdAt: "desc" } }),
    prisma.booking.findMany({ where: { tenantId: tenant.id }, orderBy: { departure: "asc" } }),
    prisma.supplierRfq.findMany({ where: { tenantId: tenant.id }, orderBy: { createdAt: "desc" } }),
    prisma.automationRule.findMany({ where: { tenantId: tenant.id }, orderBy: { name: "asc" } }),
    prisma.integration.findMany({ where: { tenantId: tenant.id }, orderBy: { name: "asc" } }),
    prisma.mailboxConnection.findMany({ where: { tenantId: tenant.id }, orderBy: { mailbox: "asc" } }),
    prisma.auditEvent.findMany({ where: { tenantId: tenant.id }, orderBy: { createdAt: "desc" }, take: 50 }),
  ]);

  return {
    mode: "live",
    tenant: {
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      inboundAddress: tenant.inboundAddress,
    },
    brokers: users.map(mapUser),
    customers: customers.map(mapCustomer),
    contacts: contacts.map((contact) => ({
      id: contact.id,
      accountId: contact.accountId,
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      role: contact.role,
      isPrimary: contact.isPrimary,
    })),
    trips: trips.map(mapTrip),
    messages: messages.map(mapMessage),
    quotes: quotes.map(mapQuote),
    proposals: proposals.map((proposal) => ({
      ...proposal,
      expiresAt: proposal.expiresAt ? proposal.expiresAt.toISOString() : null,
      createdAt: proposal.createdAt.toISOString(),
    })),
    contracts: contracts.map((contract) => ({
      ...contract,
      signedAt: contract.signedAt ? contract.signedAt.toISOString() : null,
    })),
    payments: payments.map((payment) => ({
      ...payment,
      receivedAt: payment.receivedAt ? payment.receivedAt.toISOString() : null,
    })),
    bookings: bookings.map((booking) => ({
      id: booking.id,
      tripId: booking.tripId,
      customer: booking.customerName,
      route: booking.route,
      departure: booking.departure.toISOString(),
      status: booking.status,
      aircraft: booking.aircraft,
      tail: booking.tail,
      operator: booking.operator,
      passengers: { complete: booking.passengersComplete, total: booking.passengersTotal },
      catering: booking.catering,
      groundTransport: booking.groundTransport,
      flightStatus: booking.flightStatus,
      customerPaid: booking.customerPaid,
      operatorPayable: booking.operatorPayable,
      commission: booking.commission,
    })),
    supplierRfqs: rfqs.map((rfq) => ({
      id: rfq.id,
      tripId: rfq.tripId,
      operator: rfq.operator,
      sentAt: rfq.sentAt ? rfq.sentAt.toISOString() : null,
      status: rfq.status,
      route: rfq.route,
      response: rfq.responseMinutes,
    })),
    automationRules,
    integrations,
    mailboxes,
    auditEvents: auditEvents.map((event) => ({
      id: event.id,
      at: event.createdAt.toISOString(),
      actor: event.actor,
      action: event.action,
      subject: event.subject,
      detail: event.detail,
    })),
    counts: {
      trips: trips.length,
      messages: messages.length,
      customers: customers.length,
      quotes: quotes.length,
      bookings: bookings.length,
      openPipeline: trips.filter((trip) => !["completed", "cancelled", "lost", "booked"].includes(trip.status)).length,
    },
  };
}

export async function nextDisplayId(tenantId) {
  const latest = await prisma.trip.findFirst({
    where: { tenantId },
    orderBy: { displayId: "desc" },
    select: { displayId: true },
  });
  const current = latest ? Number(latest.displayId) : 10000;
  return String(Number.isFinite(current) ? current + 1 : 10001);
}

export async function createCustomer({ tenantId, name, email, phone, company, domain, tier = "standard", ownerUserId = null }) {
  const customer = await prisma.customer.create({
    data: {
      tenantId,
      name,
      company: company || null,
      domain: domain || (email ? email.split("@")[1] : null),
      ownerUserId,
      tier,
    },
  });
  const contact = await prisma.contact.create({
    data: {
      tenantId,
      accountId: customer.id,
      name,
      email: email || null,
      phone: phone || null,
      role: "principal",
      isPrimary: true,
    },
  });
  await prisma.auditEvent.create({
    data: {
      tenantId,
      actor: "system",
      action: "Customer created",
      subject: customer.name,
      detail: email || company || null,
    },
  });
  return { customer: mapCustomer(customer), contact };
}

export async function createManualTrip({
  tenantId,
  accountId,
  contactId,
  assignedBrokerId,
  origin,
  destination,
  departureDate,
  passengers,
  returnRequired = false,
  notes = null,
  source = "manual",
}) {
  const displayId = await nextDisplayId(tenantId);
  const trip = await prisma.trip.create({
    data: {
      tenantId,
      displayId,
      status: "open",
      pipelineStage: "new",
      accountId,
      requestingContactId: contactId,
      primaryTravelerId: contactId,
      travelArrangerId: contactId,
      billingContactId: contactId,
      assignedBrokerId,
      relationshipOwnerId: assignedBrokerId,
      returnRequired,
      source,
      needsApproval: false,
      missingFields: [],
      confidence: 1,
      notes,
      legs: {
        create: [
          {
            sequence: 1,
            originRaw: origin,
            originAirport: origin.length === 4 ? origin.toUpperCase() : null,
            destinationRaw: destination,
            destinationAirport: destination.length === 4 ? destination.toUpperCase() : null,
            departureDate,
            windowStart: null,
            windowEnd: null,
            timePrecision: "unknown",
            passengerCount: Number(passengers) || 1,
          },
        ],
      },
    },
    include: { legs: true },
  });
  await prisma.auditEvent.create({
    data: {
      tenantId,
      actor: "broker",
      action: "Trip created",
      subject: `Trip ${displayId}`,
      detail: `${origin} → ${destination}`,
    },
  });
  return mapTrip(trip);
}

export { ensureBootstrap, prisma, mapTrip, mapMessage, mapQuote, mapCustomer, mapUser };
