import { z } from "zod";
import { prisma } from "@/lib/db";
import { audit, parseBody, serverError, withTenant } from "@/lib/api-helpers";

export async function GET() {
  const tenant = await withTenant();
  const contracts = await prisma.contract.findMany({
    where: { tenantId: tenant.id },
    orderBy: { createdAt: "desc" },
  });
  return Response.json({ data: contracts });
}

const createSchema = z.object({
  proposalId: z.string().min(1),
});

export async function POST(request) {
  const { data, error } = await parseBody(request, createSchema);
  if (error) return error;

  try {
    const tenant = await withTenant();
    const proposal = await prisma.proposal.findFirst({
      where: { id: data.proposalId, tenantId: tenant.id },
    });
    if (!proposal) return Response.json({ error: "proposal_not_found" }, { status: 404 });

    const contract = await prisma.contract.create({
      data: {
        tenantId: tenant.id,
        tripId: proposal.tripId,
        proposalId: proposal.id,
        customerName: proposal.customerName,
        status: "draft",
        signer: proposal.customerName,
        value: proposal.retailTotal,
        template: "US Retail Charter Agreement v1",
      },
    });

    await audit(tenant.id, "broker", "Contract created", proposal.title);
    return Response.json({ contract }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["draft", "sent", "signed", "void"]),
});

export async function PATCH(request) {
  const { data, error } = await parseBody(request, patchSchema);
  if (error) return error;

  try {
    const tenant = await withTenant();
    const existing = await prisma.contract.findFirst({ where: { id: data.id, tenantId: tenant.id } });
    if (!existing) return Response.json({ error: "not_found" }, { status: 404 });

    const contract = await prisma.contract.update({
      where: { id: data.id },
      data: {
        status: data.status,
        signedAt: data.status === "signed" ? new Date() : existing.signedAt,
      },
    });

    await audit(tenant.id, "broker", `Contract ${data.status}`, contract.customerName);
    return Response.json({ contract });
  } catch (err) {
    return serverError(err);
  }
}
