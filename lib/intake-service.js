import { matchCustomer, findDuplicateTrips, assignBroker } from "./intake.mjs";
import { prisma } from "./db";
import { ensureBootstrap, nextDisplayId, mapTrip } from "./workspace";

function isAfterHours(date = new Date()) {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      hour: "numeric",
      hour12: false,
    }).format(date)
  );
  return hour < 8 || hour >= 18;
}

function missingFields(input) {
  const fields = [];
  if (!input.aircraftPreference) fields.push("aircraft_preference");
  if (input.legs.some((leg) => leg.departureWindow.precision !== "exact")) fields.push("exact_departure_time");
  if (input.returnRequired && input.legs.length < 2) fields.push("return_leg");
  return fields;
}

export async function ingestTripRequest(input, idempotencyKey = null) {
  const tenant = await ensureBootstrap();
  const tenantId = tenant.id;

  if (idempotencyKey) {
    const existing = await prisma.idempotencyKey.findUnique({
      where: { tenantId_key: { tenantId, key: idempotencyKey } },
    });
    if (existing) return { ...existing.result, idempotentReplay: true };
  }

  const contacts = await prisma.contact.findMany({ where: { tenantId } });
  const customers = await prisma.customer.findMany({ where: { tenantId } });
  const brokers = await prisma.user.findMany({ where: { tenantId, status: "active" } });

  const match = input.accountId
    ? { accountId: input.accountId, contactId: null, matchReason: "provided_account", confidence: 1 }
    : matchCustomer({
        fromEmail: input.requester.email,
        fromName: input.requester.name,
        contacts: contacts.map((c) => ({ ...c, email: c.email || "" })),
        customers: customers.map((c) => ({
          id: c.id,
          name: c.name,
          domain: c.domain,
          aliases: c.aliases,
          ownerBrokerId: c.ownerUserId,
          annualSpend: c.annualSpend,
        })),
      });

  let accountId = match.accountId;
  let contactId = match.contactId;
  let customerCreated = false;

  if (!accountId) {
    const customer = await prisma.customer.create({
      data: {
        tenantId,
        name: input.requester.name,
        domain: input.requester.email?.split("@")[1] ?? null,
        tier: "standard",
      },
    });
    const contact = await prisma.contact.create({
      data: {
        tenantId,
        accountId: customer.id,
        name: input.requester.name,
        email: input.requester.email ?? null,
        phone: input.requester.phone ?? null,
        role: "requester",
        isPrimary: true,
      },
    });
    accountId = customer.id;
    contactId = contact.id;
    customerCreated = true;
  } else if (!contactId && input.requester.email) {
    const existingContact = contacts.find((c) => c.email?.toLowerCase() === input.requester.email.toLowerCase());
    if (existingContact) contactId = existingContact.id;
    else {
      const contact = await prisma.contact.create({
        data: {
          tenantId,
          accountId,
          name: input.requester.name,
          email: input.requester.email,
          phone: input.requester.phone ?? null,
          role: "requester",
          isPrimary: false,
        },
      });
      contactId = contact.id;
    }
  }

  const openTrips = await prisma.trip.findMany({
    where: {
      tenantId,
      accountId,
      status: { in: ["draft", "open", "sourcing", "proposal_sent"] },
    },
    include: { legs: true },
  });

  const candidate = {
    accountId,
    legs: input.legs.map((leg) => ({
      origin: { resolvedAirport: leg.origin.resolvedAirport },
      destination: { resolvedAirport: leg.destination.resolvedAirport },
      departureDate: leg.departureDate,
    })),
  };

  const duplicates = findDuplicateTrips(
    candidate,
    openTrips.map((trip) => ({
      id: trip.id,
      displayId: trip.displayId,
      status: trip.status,
      accountId: trip.accountId,
      assignedBrokerId: trip.assignedBrokerId,
      legs: trip.legs.map((leg) => ({
        origin: { resolvedAirport: leg.originAirport },
        destination: { resolvedAirport: leg.destinationAirport },
        departureDate: leg.departureDate,
      })),
    }))
  );

  const account = await prisma.customer.findUnique({ where: { id: accountId } });
  const assignment = assignBroker({
    account: account
      ? { ownerBrokerId: account.ownerUserId, annualSpend: account.annualSpend }
      : null,
    brokers: brokers.map((b) => ({
      id: b.id,
      team: b.team,
      specialties: b.specialties,
      onCall: b.onCall,
    })),
    leadSource: input.source,
    afterHours: isAfterHours(),
  });

  const displayId = await nextDisplayId(tenantId);
  const trip = await prisma.trip.create({
    data: {
      tenantId,
      displayId,
      status: "draft",
      pipelineStage: "new",
      accountId,
      requestingContactId: contactId,
      primaryTravelerId: contactId,
      travelArrangerId: contactId,
      billingContactId: contactId,
      assignedBrokerId: assignment.brokerId,
      relationshipOwnerId: account?.ownerUserId ?? assignment.brokerId,
      returnRequired: Boolean(input.returnRequired),
      source: input.source,
      sourceReference: input.sourceReference ?? null,
      needsApproval: true,
      missingFields: missingFields(input),
      confidence: 1,
      notes: input.notes ?? null,
      legs: {
        create: input.legs.map((leg, index) => ({
          sequence: index + 1,
          originRaw: leg.origin.rawValue,
          originAirport: leg.origin.resolvedAirport ?? null,
          destinationRaw: leg.destination.rawValue,
          destinationAirport: leg.destination.resolvedAirport ?? null,
          departureDate: leg.departureDate,
          windowStart: leg.departureWindow?.start ?? null,
          windowEnd: leg.departureWindow?.end ?? null,
          timePrecision: leg.departureWindow?.precision ?? "unknown",
          passengerCount: leg.passengerCount,
        })),
      },
    },
    include: { legs: true },
  });

  await prisma.auditEvent.create({
    data: {
      tenantId,
      actor: "BrokerSuite AI",
      action: "Created draft trip",
      subject: `Trip ${displayId}`,
      detail: `${input.source} intake`,
    },
  });

  const result = {
    trip: mapTrip(trip),
    customerMatch: match,
    customerCreated,
    assignment,
    duplicates: duplicates.map(({ id, displayId: dupDisplayId, assignedBrokerId }) => ({
      id,
      displayId: dupDisplayId,
      assignedBrokerId,
    })),
    requiresDuplicateReview: duplicates.length > 0,
  };

  if (idempotencyKey) {
    await prisma.idempotencyKey.create({
      data: { tenantId, key: idempotencyKey, result },
    });
  }

  return result;
}
