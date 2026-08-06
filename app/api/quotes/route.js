import { z } from "zod";
import { createOrReviseQuote, listQuotes } from "@/lib/live-repository";
import { quoteExtractionSchema, validationError } from "@/lib/schemas";
import { prisma } from "@/lib/db";
import { mapQuote } from "@/lib/workspace";
import { audit, parseBody, serverError, withTenant } from "@/lib/api-helpers";

export async function GET(request) {
  const tripId = new URL(request.url).searchParams.get("tripId");
  return Response.json({ data: await listQuotes(undefined, tripId) });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = quoteExtractionSchema.safeParse({
    ...body,
    tenantId: body.tenantId || "tenant_skyway",
    messageId: body.messageId || "manual",
  });
  if (!parsed.success) return Response.json(validationError(parsed.error), { status: 422 });

  try {
    const result = await createOrReviseQuote(parsed.data);
    return Response.json(result, { status: result.revision ? 200 : 201 });
  } catch (err) {
    return serverError(err);
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  recommendToCustomer: z.boolean().optional(),
  tailNumber: z.string().optional(),
});

export async function PATCH(request) {
  const { data, error } = await parseBody(request, patchSchema);
  if (error) return error;

  try {
    const tenant = await withTenant();
    const existing = await prisma.supplierQuote.findFirst({ where: { id: data.id, tenantId: tenant.id } });
    if (!existing) return Response.json({ error: "not_found" }, { status: 404 });

    const { id, ...patch } = data;
    const quote = await prisma.supplierQuote.update({
      where: { id },
      data: patch,
      include: { versions: true },
    });

    await audit(tenant.id, "broker", "Quote updated", `${quote.aircraftType} · ${quote.supplierName}`);
    return Response.json({ quote: mapQuote(quote) });
  } catch (err) {
    return serverError(err);
  }
}
