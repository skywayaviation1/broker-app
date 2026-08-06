import { list } from "@/lib/repository";

export function GET(request) {
  const tenantId = request.headers.get("x-tenant-id") || "tenant_skyway";
  const classification = new URL(request.url).searchParams.get("classification");
  const messages = list("messages", tenantId);
  return Response.json({
    data: classification ? messages.filter((message) => message.classification === classification) : messages,
  });
}
