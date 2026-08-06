import { tripRequestSchema, validationError } from "@/lib/schemas";
import { ingestTripRequest } from "@/lib/intake-service";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  // Accept either explicit tenantId or default live tenant bootstrap.
  const parsed = tripRequestSchema.safeParse({
    ...body,
    tenantId: body.tenantId || "tenant_skyway",
  });
  if (!parsed.success) return Response.json(validationError(parsed.error), { status: 422 });

  const result = await ingestTripRequest(parsed.data, request.headers.get("idempotency-key"));
  return Response.json(result, { status: result.idempotentReplay ? 200 : 201 });
}
