require("dotenv").config({ path: ".env" });
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  let tenant = await prisma.tenant.findUnique({ where: { slug: "skyway-charter" } });
  if (!tenant) {
    tenant = await prisma.tenant.create({
      data: {
        slug: "skyway-charter",
        name: "Skyway Charter",
        inboundAddress: "skyway@inbound.brokersuite.com",
      },
    });
  }

  const users = [
    ["jake@flyskyway.com", "Jake Morgan", "admin", "Naples Sales", ["light_jet", "vip"], true, "company_shared"],
    ["sarah@flyskyway.com", "Sarah Chen", "broker", "Naples Sales", ["midsize", "group"], false, "team_shared"],
    ["marcus@flyskyway.com", "Marcus Webb", "broker", "Group Desk", ["group", "international"], false, "team_shared"],
    ["priya@flyskyway.com", "Priya Shah", "finance", "Accounting", [], false, "restricted"],
  ];

  for (const [email, name, role, team, specialties, onCall, access] of users) {
    await prisma.user.upsert({
      where: { tenantId_email: { tenantId: tenant.id, email } },
      update: { name, role, team, specialties, onCall, access, status: "active" },
      create: { tenantId: tenant.id, email, name, role, team, specialties, onCall, access },
    });
  }

  if ((await prisma.automationRule.count({ where: { tenantId: tenant.id } })) === 0) {
    await prisma.automationRule.createMany({
      data: [
        { tenantId: tenant.id, name: "Approved operator quote intake", trigger: "Email from approved operator with attachment", action: "Classify, extract, link trip, notify broker" },
        { tenantId: tenant.id, name: "Unassigned request escalation", trigger: "Retail request unassigned for 5 minutes", action: "Notify sales manager" },
        { tenantId: tenant.id, name: "Low-value quote suppression", trigger: "Operator cost >10% above current lowest", action: "Store without recommendation" },
        { tenantId: tenant.id, name: "VIP immediate alert", trigger: "VIP customer sends request", action: "Notify owner and sales director" },
        { tenantId: tenant.id, name: "72-hour recovery workflow", trigger: "Cancel, unavailable, or mechanical within 72h", action: "Mark critical and open recovery" },
      ],
    });
  }

  if ((await prisma.integration.count({ where: { tenantId: tenant.id } })) === 0) {
    await prisma.integration.createMany({
      data: [
        { tenantId: tenant.id, name: "Microsoft 365", account: "charter@flyskyway.com", type: "Shared mailbox", status: "disconnected" },
        { tenantId: tenant.id, name: "Google Workspace", account: "jake@flyskyway.com", type: "Individual mailbox", status: "disconnected" },
        { tenantId: tenant.id, name: "Avinode", account: "Skyway Charter", type: "Sourcing", status: "disconnected" },
        { tenantId: tenant.id, name: "Stripe", account: "Skyway Charter LLC", type: "Card + ACH", status: "disconnected" },
        { tenantId: tenant.id, name: "QuickBooks Online", account: "Skyway Charter LLC", type: "Accounting", status: "disconnected" },
        { tenantId: tenant.id, name: "DocuSign", account: "Contracts", type: "E-signature", status: "disconnected" },
      ],
    });
  }

  for (const mailbox of [
    ["microsoft", "shared", "charter@flyskyway.com", "company_shared", "pending"],
    ["microsoft", "shared", "quotes@flyskyway.com", "team_shared", "pending"],
    ["forwarding", "forwarding", "skyway@inbound.brokersuite.com", "company_shared", "ready"],
  ]) {
    const [provider, connectionType, address, visibility, status] = mailbox;
    await prisma.mailboxConnection.upsert({
      where: { tenantId_provider_mailbox: { tenantId: tenant.id, provider, mailbox: address } },
      update: {},
      create: { tenantId: tenant.id, provider, connectionType, mailbox: address, visibility, status },
    });
  }

  if ((await prisma.auditEvent.count({ where: { tenantId: tenant.id } })) === 0) {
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

  const counts = {
    customers: await prisma.customer.count({ where: { tenantId: tenant.id } }),
    trips: await prisma.trip.count({ where: { tenantId: tenant.id } }),
    messages: await prisma.message.count({ where: { tenantId: tenant.id } }),
    quotes: await prisma.supplierQuote.count({ where: { tenantId: tenant.id } }),
  };

  console.log(JSON.stringify({ tenant: tenant.slug, counts }, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
