import { z } from "zod";
import { prisma } from "@/lib/db";
import { audit, parseBody, serverError, withTenant } from "@/lib/api-helpers";

export async function GET() {
  const tenant = await withTenant();
  const users = await prisma.user.findMany({
    where: { tenantId: tenant.id },
    orderBy: { name: "asc" },
  });
  return Response.json({ data: users });
}

const createSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  role: z.enum(["admin", "manager", "broker", "operations", "finance", "viewer"]).default("broker"),
  team: z.string().optional(),
  access: z
    .enum(["private", "trip_shared", "team_shared", "company_shared", "metadata_only", "restricted"])
    .default("team_shared"),
});

export async function POST(request) {
  const { data, error } = await parseBody(request, createSchema);
  if (error) return error;

  try {
    const tenant = await withTenant();
    const user = await prisma.user.upsert({
      where: { tenantId_email: { tenantId: tenant.id, email: data.email } },
      update: { name: data.name, role: data.role, team: data.team || null, access: data.access },
      create: {
        tenantId: tenant.id,
        name: data.name,
        email: data.email,
        role: data.role,
        team: data.team || null,
        access: data.access,
        status: "invited",
      },
    });

    await audit(tenant.id, "admin", "User invited", user.name, user.email);
    return Response.json({ user }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
