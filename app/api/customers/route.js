import { z } from "zod";
import { validationError } from "@/lib/schemas";
import { createCustomer } from "@/lib/workspace";
import { ensureBootstrap } from "@/lib/bootstrap";
import { prisma } from "@/lib/db";

export async function GET() {
  const tenant = await ensureBootstrap();
  const customers = await prisma.customer.findMany({
    where: { tenantId: tenant.id },
    include: { contacts: true },
    orderBy: { name: "asc" },
  });
  return Response.json({
    data: customers.map((customer) => ({
      id: customer.id,
      name: customer.name,
      company: customer.company,
      domain: customer.domain,
      ownerBrokerId: customer.ownerUserId,
      tier: customer.tier,
      annualSpend: customer.annualSpend,
      aliases: customer.aliases,
      contacts: customer.contacts,
    })),
  });
}

const createSchema = z.object({
  name: z.string().min(2),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  company: z.string().optional(),
  domain: z.string().optional(),
  tier: z.enum(["standard", "vip", "corporate"]).default("standard"),
  ownerUserId: z.string().optional(),
});

export async function POST(request) {
  const body = await request.json();
  const cleaned = {
    ...body,
    email: body.email || undefined,
    phone: body.phone || undefined,
    company: body.company || undefined,
    domain: body.domain || undefined,
  };
  const parsed = createSchema.safeParse(cleaned);
  if (!parsed.success) return Response.json(validationError(parsed.error), { status: 422 });
  const tenant = await ensureBootstrap();
  const result = await createCustomer({ tenantId: tenant.id, ...parsed.data });
  return Response.json(result, { status: 201 });
}
