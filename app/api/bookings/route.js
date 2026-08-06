import { z } from "zod";
import { prisma } from "@/lib/db";
import { audit, parseBody, routeLabel, serverError, withTenant } from "@/lib/api-helpers";

export async function GET() {
  const tenant = await withTenant();
  const bookings = await prisma.booking.findMany({
    where: { tenantId: tenant.id },
    orderBy: { departure: "asc" },
  });
  return Response.json({ data: bookings });
}

const createSchema = z.object({
  tripId: z.string().min(1),
  aircraft: z.string().optional(),
  tail: z.string().optional(),
  operator: z.string().optional(),
  passengersTotal: z.number().int().min(0).optional(),
  customerPaid: z.number().min(0).optional(),
  operatorPayable: z.number().min(0).optional(),
});

export async function POST(request) {
  const { data, error } = await parseBody(request, createSchema);
  if (error) return error;

  try {
    const tenant = await withTenant();
    const trip = await prisma.trip.findFirst({
      where: { id: data.tripId, tenantId: tenant.id },
      include: { legs: true, account: true },
    });
    if (!trip) return Response.json({ error: "trip_not_found" }, { status: 404 });

    const existing = await prisma.booking.findUnique({ where: { tripId: trip.id } });
    if (existing) return Response.json({ error: "already_booked", booking: existing }, { status: 409 });

    const proposal = await prisma.proposal.findFirst({
      where: { tenantId: tenant.id, tripId: trip.id },
      orderBy: { createdAt: "desc" },
    });
    const selectedOption = Array.isArray(proposal?.options)
      ? proposal.options.find((option) => option.selected)
      : null;

    const leg = trip.legs[0];
    const departure = leg?.departureDate ? new Date(`${leg.departureDate}T12:00:00Z`) : new Date();

    const booking = await prisma.booking.create({
      data: {
        tenantId: tenant.id,
        tripId: trip.id,
        customerName: trip.account?.name || "Customer",
        route: routeLabel(trip),
        departure,
        status: "confirmed",
        aircraft: data.aircraft || selectedOption?.aircraft || null,
        tail: data.tail || null,
        operator: data.operator || selectedOption?.supplier || null,
        passengersComplete: 0,
        passengersTotal: data.passengersTotal ?? leg?.passengerCount ?? 0,
        catering: "pending",
        groundTransport: "pending",
        flightStatus: "scheduled",
        customerPaid: data.customerPaid ?? proposal?.retailTotal ?? 0,
        operatorPayable: data.operatorPayable ?? selectedOption?.operatorCost ?? proposal?.operatorCost ?? 0,
        commission: 0,
      },
    });

    await prisma.trip.update({
      where: { id: trip.id },
      data: { status: "booked", pipelineStage: "won", needsApproval: false },
    });

    await audit(tenant.id, "operations", "Booking created", `Trip ${trip.displayId}`, booking.route);
    return Response.json({ booking }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["confirmed", "attention", "completed", "cancelled"]).optional(),
  flightStatus: z.string().optional(),
  catering: z.enum(["pending", "requested", "confirmed"]).optional(),
  groundTransport: z.enum(["pending", "requested", "confirmed"]).optional(),
  passengersComplete: z.number().int().min(0).optional(),
  passengersTotal: z.number().int().min(0).optional(),
  aircraft: z.string().optional(),
  tail: z.string().optional(),
  operator: z.string().optional(),
  commission: z.number().min(0).optional(),
});

export async function PATCH(request) {
  const { data, error } = await parseBody(request, patchSchema);
  if (error) return error;

  try {
    const tenant = await withTenant();
    const existing = await prisma.booking.findFirst({ where: { id: data.id, tenantId: tenant.id } });
    if (!existing) return Response.json({ error: "not_found" }, { status: 404 });

    const { id, ...patch } = data;
    const booking = await prisma.booking.update({ where: { id }, data: patch });

    if (data.status === "completed") {
      await prisma.trip.update({ where: { id: booking.tripId }, data: { status: "completed" } });
    }

    await audit(tenant.id, "operations", "Booking updated", booking.route, JSON.stringify(patch));
    return Response.json({ booking });
  } catch (err) {
    return serverError(err);
  }
}
