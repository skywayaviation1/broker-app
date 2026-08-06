import { listTrips } from "@/lib/live-repository";
import { createManualTrip } from "@/lib/workspace";
import { ensureBootstrap } from "@/lib/bootstrap";
import { prisma } from "@/lib/db";
import { z } from "zod";
import { validationError } from "@/lib/schemas";

export async function GET() {
  return Response.json({ data: await listTrips() });
}

const createSchema = z.object({
  accountId: z.string().min(1),
  contactId: z.string().optional(),
  assignedBrokerId: z.string().optional(),
  origin: z.string().min(2),
  destination: z.string().min(2),
  departureDate: z.string().min(8),
  passengers: z.number().int().positive().default(1),
  returnRequired: z.boolean().default(false),
  notes: z.string().optional(),
});

export async function POST(request) {
  const body = await request.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return Response.json(validationError(parsed.error), { status: 422 });

  const tenant = await ensureBootstrap();
  let contactId = parsed.data.contactId;
  if (!contactId) {
    const contact = await prisma.contact.findFirst({
      where: { tenantId: tenant.id, accountId: parsed.data.accountId, isPrimary: true },
    });
    contactId = contact?.id;
  }
  if (!contactId) return Response.json({ error: "contact_required" }, { status: 422 });

  const broker =
    parsed.data.assignedBrokerId ||
    (
      await prisma.user.findFirst({
        where: { tenantId: tenant.id, status: "active" },
        orderBy: { createdAt: "asc" },
      })
    )?.id;

  const trip = await createManualTrip({
    tenantId: tenant.id,
    accountId: parsed.data.accountId,
    contactId,
    assignedBrokerId: broker,
    origin: parsed.data.origin,
    destination: parsed.data.destination,
    departureDate: parsed.data.departureDate,
    passengers: parsed.data.passengers,
    returnRequired: parsed.data.returnRequired,
    notes: parsed.data.notes,
  });

  return Response.json({ trip }, { status: 201 });
}

export async function PATCH(request) {
  const body = await request.json();
  const tenant = await ensureBootstrap();
  const trip = await prisma.trip.update({
    where: { id: body.id },
    data: {
      ...(body.status ? { status: body.status } : {}),
      ...(body.pipelineStage ? { pipelineStage: body.pipelineStage } : {}),
      ...(body.needsApproval !== undefined ? { needsApproval: body.needsApproval } : {}),
      ...(body.assignedBrokerId ? { assignedBrokerId: body.assignedBrokerId } : {}),
      ...(body.notes !== undefined ? { notes: body.notes } : {}),
    },
    include: { legs: true },
  });
  if (trip.tenantId !== tenant.id) return Response.json({ error: "forbidden" }, { status: 403 });
  const { mapTrip } = await import("@/lib/workspace");
  return Response.json({ trip: mapTrip(trip) });
}
