import { tripRequestSchema, validationError } from "@/lib/schemas";
import { ingestTripRequest } from "@/lib/intake-service";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = tripRequestSchema.safeParse(body);
  if (!parsed.success) return Response.json(validationError(parsed.error), { status: 422 });

  const result = ingestTripRequest(parsed.data, request.headers.get("idempotency-key"));
  return Response.json(result, { status: result.idempotentReplay ? 200 : 201 });
}
