import { prisma } from "./db";

export const DEFAULT_TENANT_SLUG = "skyway-charter";

const defaultUsers = [
  {
    email: "jake@flyskyway.com",
    name: "Jake Morgan",
    role: "admin",
    team: "Naples Sales",
    specialties: ["light_jet", "vip"],
    onCall: true,
    access: "company_shared",
  },
  {
    email: "sarah@flyskyway.com",
    name: "Sarah Chen",
    role: "broker",
    team: "Naples Sales",
    specialties: ["midsize", "group"],
    onCall: false,
    access: "team_shared",
  },
  {
    email: "marcus@flyskyway.com",
    name: "Marcus Webb",
    role: "broker",
    team: "Group Desk",
    specialties: ["group", "international"],
    onCall: false,
    access: "team_shared",
  },
  {
    email: "priya@flyskyway.com",
    name: "Priya Shah",
    role: "finance",
    team: "Accounting",
    specialties: [],
    onCall: false,
    access: "restricted",
  },
];

const defaultRules = [
  {
    name: "Approved operator quote intake",
    trigger: "Email from approved operator with attachment",
    action: "Classify, extract, link trip, notify broker",
  },
  {
    name: "Unassigned request escalation",
    trigger: "Retail request unassigned for 5 minutes",
    action: "Notify sales manager",
  },
  {
    name: "Low-value quote suppression",
    trigger: "Operator cost >10% above current lowest",
    action: "Store without recommendation",
  },
  {
    name: "VIP immediate alert",
    trigger: "VIP customer sends request",
    action: "Notify owner and sales director",
  },
  {
    name: "72-hour recovery workflow",
    trigger: "Cancel, unavailable, or mechanical within 72h",
    action: "Mark critical and open recovery",
  },
];

const defaultIntegrations = [
  { name: "Microsoft 365", account: "charter@flyskyway.com", type: "Shared mailbox", status: "disconnected" },
  { name: "Google Workspace", account: "jake@flyskyway.com", type: "Individual mailbox", status: "disconnected" },
  { name: "Avinode", account: "Skyway Charter", type: "Sourcing", status: "disconnected" },
  { name: "Stripe", account: "Skyway Charter LLC", type: "Card + ACH", status: "disconnected" },
  { name: "QuickBooks Online", account: "Skyway Charter LLC", type: "Accounting", status: "disconnected" },
  { name: "DocuSign", account: "Contracts", type: "E-signature", status: "disconnected" },
];

const defaultMailboxes = [
  { provider: "microsoft", connectionType: "shared", mailbox: "charter@flyskyway.com", visibility: "company_shared", status: "pending" },
  { provider: "microsoft", connectionType: "shared", mailbox: "quotes@flyskyway.com", visibility: "team_shared", status: "pending" },
  { provider: "forwarding", connectionType: "forwarding", mailbox: "skyway@inbound.brokersuite.com", visibility: "company_shared", status: "ready" },
];

/** Bootstrap tenant + team only. No demo trips, messages, quotes, or bookings. */
export async function ensureBootstrap(slug = DEFAULT_TENANT_SLUG) {
  let tenant = await prisma.tenant.findUnique({ where: { slug } });
  if (!tenant) {
    tenant = await prisma.tenant.create({
      data: {
        slug,
        name: "Skyway Charter",
        inboundAddress: "skyway@inbound.brokersuite.com",
      },
    });
  }

  for (const user of defaultUsers) {
    await prisma.user.upsert({
      where: { tenantId_email: { tenantId: tenant.id, email: user.email } },
      update: {
        name: user.name,
        role: user.role,
        team: user.team,
        specialties: user.specialties,
        onCall: user.onCall,
        access: user.access,
        status: "active",
      },
      create: { tenantId: tenant.id, ...user },
    });
  }

  const ruleCount = await prisma.automationRule.count({ where: { tenantId: tenant.id } });
  if (ruleCount === 0) {
    await prisma.automationRule.createMany({
      data: defaultRules.map((rule) => ({ tenantId: tenant.id, ...rule })),
    });
  }

  const integrationCount = await prisma.integration.count({ where: { tenantId: tenant.id } });
  if (integrationCount === 0) {
    await prisma.integration.createMany({
      data: defaultIntegrations.map((item) => ({ tenantId: tenant.id, ...item })),
    });
  }

  for (const mailbox of defaultMailboxes) {
    await prisma.mailboxConnection.upsert({
      where: {
        tenantId_provider_mailbox: {
          tenantId: tenant.id,
          provider: mailbox.provider,
          mailbox: mailbox.mailbox,
        },
      },
      update: {},
      create: { tenantId: tenant.id, ...mailbox },
    });
  }

  const auditCount = await prisma.auditEvent.count({ where: { tenantId: tenant.id } });
  if (auditCount === 0) {
    await prisma.auditEvent.create({
      data: {
        tenantId: tenant.id,
        actor: "system",
        action: "Tenant bootstrapped",
        subject: tenant.name,
        detail: "Live empty workspace ready — no demo operational data loaded.",
      },
    });
  }

  return tenant;
}

export async function getTenantBySlug(slug = DEFAULT_TENANT_SLUG) {
  await ensureBootstrap(slug);
  return prisma.tenant.findUnique({ where: { slug } });
}
