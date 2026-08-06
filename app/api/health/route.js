import { ensureBootstrap } from "@/lib/bootstrap";
import { prisma } from "@/lib/db";

export async function GET() {
  const tenant = await ensureBootstrap();
  return Response.json({
    status: "ok",
    service: "brokersuite",
    mode: "live",
    repository: "postgresql",
    tenant: { id: tenant.id, slug: tenant.slug, name: tenant.name },
    timestamp: new Date().toISOString(),
  });
}
