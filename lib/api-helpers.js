import { prisma } from "./db";
import { ensureBootstrap } from "./bootstrap";
import { validationError } from "./schemas";

/** Parse + validate a JSON request body against a zod schema. */
export async function parseBody(request, schema) {
  let body;
  try {
    body = await request.json();
  } catch {
    return { error: Response.json({ error: "invalid_json" }, { status: 400 }) };
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return { error: Response.json(validationError(parsed.error), { status: 422 }) };
  }
  return { data: parsed.data };
}

export async function withTenant() {
  return ensureBootstrap();
}

export async function audit(tenantId, actor, action, subject, detail = null) {
  await prisma.auditEvent.create({
    data: { tenantId, actor, action, subject, detail },
  });
}

export function serverError(error) {
  const message = error?.message || "unexpected_error";
  return Response.json({ error: "server_error", message }, { status: 500 });
}

/** Build a readable route label from a trip's legs. */
export function routeLabel(trip) {
  const leg = trip?.legs?.[0];
  if (!leg) return "—";
  const origin = leg.originAirport || leg.originRaw;
  const destination = leg.destinationAirport || leg.destinationRaw;
  return `${origin} → ${destination}`;
}
