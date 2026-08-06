import { z } from "zod";
import { prisma } from "@/lib/db";
import { audit, parseBody, routeLabel, serverError, withTenant } from "@/lib/api-helpers";

export async function GET() {
  const tenant = await withTenant();
  const proposals = await prisma.proposal.findMany({
    where: { tenantId: tenant.id },
    orderBy: { createdAt: "desc" },
  });
  return Response.json({ data: proposals });
}

const createSchema = z.object({
  tripId: z.string().min(1),
  markupPercent: z.number().min(0).max(200).default(18),
  quoteIds: z.array(z.string()).optional(),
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

    const quotes = await prisma.supplierQuote.findMany({
      where: {
        tenantId: tenant.id,
        tripId: trip.id,
        ...(data.quoteIds?.length ? { id: { in: data.quoteIds } } : {}),
      },
      include: { versions: { orderBy: { version: "desc" }, take: 1 } },
    });

    if (quotes.length === 0) {
      return Response.json(
        { error: "no_quotes", message: "Add at least one supplier quote before building a proposal." },
        { status: 422 }
      );
    }

    const options = quotes.map((quote, index) => {
      const cost = quote.versions[0]?.operatorCost ?? 0;
      return {
        id: quote.id,
        aircraft: quote.aircraftType,
        supplier: quote.supplierName,
        operatorCost: cost,
        retail: Math.round(cost * (1 + data.markupPercent / 100)),
        selected: index === 0,
      };
    });

    const selected = options[0];
    const retailTotal = selected.retail;
    const operatorCost = selected.operatorCost;
    const grossProfit = retailTotal - operatorCost;

    const proposal = await prisma.proposal.create({
      data: {
        tenantId: tenant.id,
        tripId: trip.id,
        customerName: trip.account?.name || "Customer",
        title: `${routeLabel(trip)} · ${trip.legs[0]?.departureDate || ""}`.trim(),
        status: "draft",
        brand: tenant.name,
        retailTotal,
        operatorCost,
        grossProfit,
        marginPercent: retailTotal ? Number(((grossProfit / retailTotal) * 100).toFixed(1)) : 0,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 48),
        options,
        activity: [`Created ${new Date().toLocaleString()}`],
      },
    });

    await prisma.trip.update({
      where: { id: trip.id },
      data: { pipelineStage: "proposal", status: "proposal_sent" },
    });

    await audit(tenant.id, "broker", "Proposal created", `Trip ${trip.displayId}`, `${options.length} option(s)`);
    return Response.json({ proposal }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["draft", "sent", "viewed", "accepted", "declined"]).optional(),
  selectedOptionId: z.string().optional(),
});

export async function PATCH(request) {
  const { data, error } = await parseBody(request, patchSchema);
  if (error) return error;

  try {
    const tenant = await withTenant();
    const existing = await prisma.proposal.findFirst({
      where: { id: data.id, tenantId: tenant.id },
    });
    if (!existing) return Response.json({ error: "not_found" }, { status: 404 });

    let options = existing.options;
    let retailTotal = existing.retailTotal;
    let operatorCost = existing.operatorCost;

    if (data.selectedOptionId && Array.isArray(options)) {
      options = options.map((option) => ({ ...option, selected: option.id === data.selectedOptionId }));
      const chosen = options.find((option) => option.selected);
      if (chosen) {
        retailTotal = chosen.retail;
        operatorCost = chosen.operatorCost;
      }
    }

    const grossProfit = retailTotal - operatorCost;
    const activity = [...existing.activity];
    if (data.status && data.status !== existing.status) {
      activity.push(`${data.status} ${new Date().toLocaleString()}`);
    }

    const proposal = await prisma.proposal.update({
      where: { id: existing.id },
      data: {
        ...(data.status ? { status: data.status } : {}),
        options,
        retailTotal,
        operatorCost,
        grossProfit,
        marginPercent: retailTotal ? Number(((grossProfit / retailTotal) * 100).toFixed(1)) : 0,
        activity,
      },
    });

    if (data.status === "accepted") {
      await prisma.trip.update({
        where: { id: proposal.tripId },
        data: { pipelineStage: "won", status: "contracting" },
      });
    }

    await audit(tenant.id, "broker", `Proposal ${data.status || "updated"}`, proposal.title);
    return Response.json({ proposal });
  } catch (err) {
    return serverError(err);
  }
}
