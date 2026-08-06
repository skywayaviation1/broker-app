import { matchCustomer, findDuplicateTrips, assignBroker } from "./intake.mjs";
import { brokers } from "./seed";
import {
  get,
  idempotentResult,
  insert,
  list,
  nextDisplayId,
  rememberIdempotency,
} from "./repository";

export function ingestTripRequest(input, idempotencyKey = null) {
  if (idempotencyKey) {
    const previous = idempotentResult(`${input.tenantId}:${idempotencyKey}`);
    if (previous) return { ...previous, idempotentReplay: true };
  }

  const match = input.accountId
    ? { accountId: input.accountId, contactId: null, matchReason: "provided_account", confidence: 1 }
    : matchCustomer({
        fromEmail: input.requester.email,
        fromName: input.requester.name,
        contacts: list("contacts", input.tenantId),
        customers: list("customers", input.tenantId),
      });

  let accountId = match.accountId;
  let contactId = match.contactId;
  let customerCreated = false;

  if (!accountId) {
    accountId = `cus_${crypto.randomUUID()}`;
    contactId = `con_${crypto.randomUUID()}`;
    insert("customers", {
      id: accountId,
      tenantId: input.tenantId,
      name: input.requester.name,
      company: null,
      domain: input.requester.email?.split("@")[1] ?? null,
      ownerBrokerId: null,
      tier: "standard",
      annualSpend: 0,
      aliases: [],
      createdAt: new Date().toISOString(),
    });
    insert("contacts", {
      id: contactId,
      tenantId: input.tenantId,
      accountId,
      name: input.requester.name,
      email: input.requester.email ?? null,
      phone: input.requester.phone ?? null,
      role: "requester",
      isPrimary: true,
    });
    customerCreated = true;
  }

  const candidate = { accountId, legs: input.legs };
  const duplicates = findDuplicateTrips(candidate, list("trips", input.tenantId));
  const account = get("customers", accountId, input.tenantId);
  const assignment = assignBroker({
    account,
    brokers,
    leadSource: input.source,
    afterHours: isAfterHours(),
  });

  const displayId = nextDisplayId();
  const trip = {
    id: `trip_${displayId}`,
    tenantId: input.tenantId,
    displayId,
    status: "draft",
    pipelineStage: "new",
    accountId,
    requestingContactId: contactId,
    primaryTravelerId: contactId,
    travelArrangerId: contactId,
    billingContactId: contactId,
    assignedBrokerId: assignment.brokerId,
    relationshipOwnerId: account?.ownerBrokerId ?? assignment.brokerId,
    legs: input.legs.map((leg) => ({ ...leg, id: `leg_${crypto.randomUUID()}` })),
    returnRequired: input.returnRequired,
    source: input.source,
    sourceMessageId: null,
    sourceReference: input.sourceReference ?? null,
    needsApproval: true,
    missingFields: missingFields(input),
    confidence: 1,
    notes: input.notes ?? null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  insert("trips", trip);
  const result = {
    trip,
    customerMatch: match,
    customerCreated,
    assignment,
    duplicates: duplicates.map(({ id, displayId, assignedBrokerId }) => ({ id, displayId, assignedBrokerId })),
    requiresDuplicateReview: duplicates.length > 0,
  };

  if (idempotencyKey) rememberIdempotency(`${input.tenantId}:${idempotencyKey}`, result);
  return result;
}

function missingFields(input) {
  const fields = [];
  if (!input.aircraftPreference) fields.push("aircraft_preference");
  if (input.legs.some((leg) => leg.departureWindow.precision !== "exact")) fields.push("exact_departure_time");
  if (input.returnRequired && input.legs.length < 2) fields.push("return_leg");
  return fields;
}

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
