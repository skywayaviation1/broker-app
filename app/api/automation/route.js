import { ensureBootstrap } from "@/lib/bootstrap";
import { prisma } from "@/lib/db";

export async function PATCH(request) {
  const body = await request.json();
  const tenant = await ensureBootstrap();
  const rule = await prisma.automationRule.update({
    where: { id: body.id },
    data: { enabled: Boolean(body.enabled) },
  });
  if (rule.tenantId !== tenant.id) return Response.json({ error: "forbidden" }, { status: 403 });
  return Response.json({ rule });
}
