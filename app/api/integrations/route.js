import { z } from "zod";
import { prisma } from "@/lib/db";
import { audit, parseBody, serverError, withTenant } from "@/lib/api-helpers";

export async function GET() {
  const tenant = await withTenant();
  const integrations = await prisma.integration.findMany({
    where: { tenantId: tenant.id },
    orderBy: { name: "asc" },
  });
  return Response.json({ data: integrations });
}

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["connected", "disconnected", "sandbox", "attention"]),
  account: z.string().optional(),
});

export async function PATCH(request) {
  const { data, error } = await parseBody(request, patchSchema);
  if (error) return error;

  try {
    const tenant = await withTenant();
    const existing = await prisma.integration.findFirst({ where: { id: data.id, tenantId: tenant.id } });
    if (!existing) return Response.json({ error: "not_found" }, { status: 404 });

    const integration = await prisma.integration.update({
      where: { id: data.id },
      data: {
        status: data.status,
        ...(data.account ? { account: data.account } : {}),
        lastSync: data.status === "connected" ? new Date().toLocaleString() : existing.lastSync,
      },
    });

    await audit(tenant.id, "admin", `Integration ${data.status}`, integration.name);
    return Response.json({ integration });
  } catch (err) {
    return serverError(err);
  }
}
