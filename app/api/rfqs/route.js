import { z } from "zod";
import { prisma } from "@/lib/db";
import { audit, parseBody, routeLabel, serverError, withTenant } from "@/lib/api-helpers";

export async function GET() {
  const tenant = await withTenant();
  const rfqs = await prisma.supplierRfq.findMany({
    where: { tenantId: tenant.id },
    orderBy: { createdAt: "desc" },
  });
  return Response.json({ data: rfqs });
}

const createSchema = z.object({
  tripId: z.string().min(1),
  operators: z.array(z.string().min(1)).min(1),
});

export async function POST(request) {
  const { data, error } = await parseBody(request, createSchema);
  if (error) return error;

  try {
    const tenant = await withTenant();
    const trip = await prisma.trip.findFirst({
      where: { id: data.tripId, tenantId: tenant.id },
      include: { legs: true },
    });
    if (!trip) return Response.json({ error: "trip_not_found" }, { status: 404 });

    const route = routeLabel(trip);
    const created = [];
    for (const operator of data.operators) {
      created.push(
        await prisma.supplierRfq.create({
          data: { tenantId: tenant.id, tripId: trip.id, operator, route, status: "draft" },
        })
      );
    }

    await prisma.trip.update({
      where: { id: trip.id },
      data: { status: "sourcing", pipelineStage: "sourcing", needsApproval: false },
    });

    await audit(tenant.id, "broker", "RFQs created", `Trip ${trip.displayId}`, data.operators.join(", "));
    return Response.json({ rfqs: created }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["draft", "sent", "quoted", "declined", "expired"]),
});

export async function PATCH(request) {
  const { data, error } = await parseBody(request, patchSchema);
  if (error) return error;

  try {
    const tenant = await withTenant();
    const existing = await prisma.supplierRfq.findFirst({ where: { id: data.id, tenantId: tenant.id } });
    if (!existing) return Response.json({ error: "not_found" }, { status: 404 });

    const sentAt = data.status === "sent" && !existing.sentAt ? new Date() : existing.sentAt;
    const responseMinutes =
      ["quoted", "declined"].includes(data.status) && sentAt
        ? Math.max(1, Math.round((Date.now() - new Date(sentAt).getTime()) / 60000))
        : existing.responseMinutes;

    const rfq = await prisma.supplierRfq.update({
      where: { id: data.id },
      data: { status: data.status, sentAt, responseMinutes },
    });

    await audit(tenant.id, "broker", `RFQ ${data.status}`, rfq.operator, rfq.route);
    return Response.json({ rfq });
  } catch (err) {
    return serverError(err);
  }
}
