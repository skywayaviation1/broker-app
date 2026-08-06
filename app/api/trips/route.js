import { list } from "@/lib/repository";

export function GET(request) {
  const tenantId = request.headers.get("x-tenant-id") || "tenant_skyway";
  return Response.json({ data: list("trips", tenantId) });
}
