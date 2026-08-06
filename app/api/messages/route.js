import { listMessages } from "@/lib/live-repository";
import { prisma } from "@/lib/db";
import { ensureBootstrap } from "@/lib/bootstrap";
import { mapMessage } from "@/lib/workspace";

export async function GET(request) {
  const classification = new URL(request.url).searchParams.get("classification");
  const messages = await listMessages();
  return Response.json({
    data: classification ? messages.filter((message) => message.classification === classification) : messages,
  });
}

export async function PATCH(request) {
  const body = await request.json();
  const tenant = await ensureBootstrap();
  const message = await prisma.message.update({
    where: { id: body.id },
    data: {
      ...(body.read !== undefined ? { read: body.read } : {}),
      ...(body.requiredAction ? { requiredAction: body.requiredAction } : {}),
      ...(body.classification ? { classification: body.classification } : {}),
      ...(body.brokerId ? { brokerId: body.brokerId } : {}),
      ...(body.tripId !== undefined ? { tripId: body.tripId } : {}),
    },
  });
  if (message.tenantId !== tenant.id) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }
  return Response.json({ message: mapMessage(message) });
}
