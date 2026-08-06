import { createOrReviseQuote, listQuotes } from "@/lib/live-repository";
import { quoteExtractionSchema, validationError } from "@/lib/schemas";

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
  });
  if (!parsed.success) return Response.json(validationError(parsed.error), { status: 422 });
  const result = await createOrReviseQuote(parsed.data);
  return Response.json(result, { status: result.revision ? 200 : 201 });
}
