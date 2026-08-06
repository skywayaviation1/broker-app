import { z } from "zod";
import { prisma } from "@/lib/db";
import { audit, parseBody, serverError, withTenant } from "@/lib/api-helpers";

export async function GET() {
  const tenant = await withTenant();
  const payments = await prisma.payment.findMany({
    where: { tenantId: tenant.id },
    orderBy: { createdAt: "desc" },
  });
  return Response.json({ data: payments });
}

const createSchema = z.object({
  tripId: z.string().min(1),
  amount: z.number().positive(),
  method: z.enum(["wire", "ach", "card", "check"]).default("wire"),
  status: z.enum(["scheduled", "received", "failed", "refunded"]).default("scheduled"),
  fee: z.number().min(0).default(0),
});

export async function POST(request) {
  const { data, error } = await parseBody(request, createSchema);
  if (error) return error;

  try {
    const tenant = await withTenant();
    const trip = await prisma.trip.findFirst({
      where: { id: data.tripId, tenantId: tenant.id },
      include: { account: true },
    });
    if (!trip) return Response.json({ error: "trip_not_found" }, { status: 404 });

    const payment = await prisma.payment.create({
      data: {
        tenantId: tenant.id,
        tripId: trip.id,
        customerName: trip.account?.name || "Customer",
        amount: data.amount,
        method: data.method,
        status: data.status,
        fee: data.fee,
        receivedAt: data.status === "received" ? new Date() : null,
        reconciled: false,
      },
    });

    await audit(tenant.id, "finance", "Payment recorded", `Trip ${trip.displayId}`, `${data.method} ${data.amount}`);
    return Response.json({ payment }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["scheduled", "received", "failed", "refunded"]).optional(),
  reconciled: z.boolean().optional(),
});

export async function PATCH(request) {
  const { data, error } = await parseBody(request, patchSchema);
  if (error) return error;

  try {
    const tenant = await withTenant();
    const existing = await prisma.payment.findFirst({ where: { id: data.id, tenantId: tenant.id } });
    if (!existing) return Response.json({ error: "not_found" }, { status: 404 });

    const payment = await prisma.payment.update({
      where: { id: data.id },
      data: {
        ...(data.status ? { status: data.status } : {}),
        ...(data.reconciled !== undefined ? { reconciled: data.reconciled } : {}),
        ...(data.status === "received" && !existing.receivedAt ? { receivedAt: new Date() } : {}),
      },
    });

    await audit(tenant.id, "finance", "Payment updated", payment.customerName, data.status || "reconciled");
    return Response.json({ payment });
  } catch (err) {
    return serverError(err);
  }
}
