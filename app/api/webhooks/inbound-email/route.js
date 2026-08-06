import { inboundEmailSchema, validationError } from "@/lib/schemas";
import { ingestInboundEmail } from "@/lib/live-repository";
import { ingestTripRequest } from "@/lib/intake-service";
import { prisma } from "@/lib/db";
import { ensureBootstrap } from "@/lib/bootstrap";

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

  const parsed = inboundEmailSchema.safeParse({
    ...body,
    tenantId: body.tenantId || "tenant_skyway",
  });
  if (!parsed.success) return Response.json(validationError(parsed.error), { status: 422 });

  const result = await ingestInboundEmail(parsed.data);

  // If this looks like a new retail request and isn't linked yet, create a draft trip.
  if (result.message.classification === "new_retail_request" && !result.message.tripId) {
    const intake = await ingestTripRequest({
      tenantId: parsed.data.tenantId,
      source: "email",
      requester: {
        name: parsed.data.from.name,
        email: parsed.data.from.email,
      },
      legs: [
        {
          origin: { rawValue: "TBD", resolvedAirport: null },
          destination: { rawValue: "TBD", resolvedAirport: null },
          departureDate: new Date().toISOString().slice(0, 10),
          departureWindow: { start: null, end: null, precision: "unknown" },
          passengerCount: 1,
        },
      ],
      returnRequired: false,
      notes: parsed.data.text.slice(0, 2000),
      sourceReference: parsed.data.providerMessageId,
    });

    const tenant = await ensureBootstrap();
    const message = await prisma.message.update({
      where: { id: result.message.id },
      data: {
        tripId: intake.trip.id,
        accountId: intake.trip.accountId,
        brokerId: intake.assignment.brokerId,
        aiSummary: `${result.message.aiSummary} Draft trip ${intake.trip.displayId} created.`,
        draftReply: `Thank you for reaching out. I have your request and am reviewing the details now. I'll follow up shortly with next steps.`,
        requiredAction: "approve",
      },
    });

    return Response.json(
      {
        ...result,
        message: {
          ...result.message,
          tripId: message.tripId,
          accountId: message.accountId,
          brokerId: message.brokerId,
          aiSummary: message.aiSummary,
          draftReply: message.draftReply,
        },
        trip: intake.trip,
      },
      { status: 202 }
    );
  }

  return Response.json(result, { status: 202 });
}
