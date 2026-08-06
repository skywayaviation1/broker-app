import { quoteExtractionSchema, validationError } from "@/lib/schemas";
import { insert, list } from "@/lib/repository";

export function GET(request) {
  const tenantId = request.headers.get("x-tenant-id") || "tenant_skyway";
  const tripId = new URL(request.url).searchParams.get("tripId");
  const quotes = list("quotes", tenantId);
  return Response.json({ data: tripId ? quotes.filter((quote) => quote.tripId === tripId) : quotes });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = quoteExtractionSchema.safeParse(body);
  if (!parsed.success) return Response.json(validationError(parsed.error), { status: 422 });

  const input = parsed.data;
  const existing = list("quotes", input.tenantId).find(
    (quote) =>
      quote.tripId === input.tripId &&
      quote.supplierName.toLowerCase() === input.supplierName.toLowerCase() &&
      quote.aircraftType.toLowerCase() === input.aircraftType.toLowerCase()
  );

  if (existing) {
    const version = {
      id: `qv_${crypto.randomUUID()}`,
      version: existing.versions.length + 1,
      receivedAt: new Date().toISOString(),
      reason: "Revised quote extraction",
      operatorCost: input.operatorCost,
      expiresAt: input.expiresAt ?? null,
      fields: input.fields,
    };
    existing.versions.push(version);
    return Response.json({ quote: existing, revision: true, version }, { status: 200 });
  }

  const quote = {
    id: `sq_${crypto.randomUUID()}`,
    tenantId: input.tenantId,
    tripId: input.tripId,
    supplierId: null,
    supplierName: input.supplierName,
    aircraftType: input.aircraftType,
    tailNumber: input.tailNumber ?? null,
    messageId: input.messageId,
    recommendToCustomer: false,
    versions: [{
      id: `qv_${crypto.randomUUID()}`,
      version: 1,
      receivedAt: new Date().toISOString(),
      reason: "Initial extraction",
      operatorCost: input.operatorCost,
      expiresAt: input.expiresAt ?? null,
      fields: input.fields,
    }],
  };
  insert("quotes", quote);
  return Response.json({ quote, revision: false }, { status: 201 });
}
