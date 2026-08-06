import { z } from "zod";
import { prisma } from "@/lib/db";
import { mapMessage } from "@/lib/workspace";
import { listMessages } from "@/lib/live-repository";
import { audit, parseBody, serverError, withTenant } from "@/lib/api-helpers";

export async function GET(request) {
  const classification = new URL(request.url).searchParams.get("classification");
  const messages = await listMessages();
  return Response.json({
    data: classification ? messages.filter((message) => message.classification === classification) : messages,
  });
}

const createSchema = z.object({
  mailbox: z.string().min(3).default("charter@flyskyway.com"),
  fromName: z.string().min(1),
  fromEmail: z.string().email(),
  subject: z.string().min(1),
  body: z.string().default(""),
  tripId: z.string().optional(),
  accountId: z.string().optional(),
});

/** Log a message captured outside connected mailboxes (phone, chat, forwarded, manual). */
export async function POST(request) {
  const { data, error } = await parseBody(request, createSchema);
  if (error) return error;

  try {
    const tenant = await withTenant();
    const classification = classify(`${data.subject}\n${data.body}`);

    const message = await prisma.message.create({
      data: {
        tenantId: tenant.id,
        provider: "manual",
        providerMessageId: `manual-${Date.now()}`,
        mailbox: data.mailbox,
        fromName: data.fromName,
        fromEmail: data.fromEmail,
        subject: data.subject,
        preview: data.body.slice(0, 180),
        body: data.body,
        receivedAt: new Date(),
        classification: classification.type,
        classificationConfidence: classification.confidence,
        tripId: data.tripId || null,
        accountId: data.accountId || null,
        urgency: classification.urgency,
        requiredAction: classification.action,
        visibility: "team_shared",
        aiSummary: classification.summary,
        draftReply: classification.draft,
        read: false,
      },
    });

    await audit(tenant.id, "broker", "Message logged", message.subject, classification.type);
    return Response.json({ message: mapMessage(message) }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  read: z.boolean().optional(),
  requiredAction: z.string().optional(),
  classification: z.string().optional(),
  brokerId: z.string().nullable().optional(),
  tripId: z.string().nullable().optional(),
});

export async function PATCH(request) {
  const { data, error } = await parseBody(request, patchSchema);
  if (error) return error;

  try {
    const tenant = await withTenant();
    const existing = await prisma.message.findFirst({ where: { id: data.id, tenantId: tenant.id } });
    if (!existing) return Response.json({ error: "not_found" }, { status: 404 });

    const { id, ...patch } = data;
    const message = await prisma.message.update({ where: { id }, data: patch });
    return Response.json({ message: mapMessage(message) });
  } catch (err) {
    return serverError(err);
  }
}

function classify(text) {
  const source = text.toLowerCase();
  if (/(updated price|revised quote|new price)/.test(source)) {
    return {
      type: "revised_operator_quote",
      confidence: 0.91,
      urgency: 88,
      action: "review",
      summary: "Likely revised supplier quote. Extract as a new version and recheck margin.",
      draft: null,
    };
  }
  if (/(quote|aircraft|tail number|all-in)/.test(source)) {
    return {
      type: "operator_quote",
      confidence: 0.86,
      urgency: 75,
      action: "review",
      summary: "Likely operator quote. Extract fields and attach to the matching trip.",
      draft: null,
    };
  }
  if (/(cancel|mechanical|unavailable|aog)/.test(source)) {
    return {
      type: "schedule_change",
      confidence: 0.93,
      urgency: 100,
      action: "review",
      summary: "Potential disruption. Check departure proximity and open recovery workflow.",
      draft: null,
    };
  }
  if (/(invoice|amount due|payment)/.test(source)) {
    return {
      type: "invoice",
      confidence: 0.88,
      urgency: 65,
      action: "review",
      summary: "Invoice or payment message. Match supplier, trip, and payable.",
      draft: null,
    };
  }
  if (/(need a jet|charter|flight request|fly from|trip to|quote for)/.test(source)) {
    return {
      type: "new_retail_request",
      confidence: 0.84,
      urgency: 82,
      action: "approve",
      summary: "Likely new retail charter request. Confirm itinerary and create a draft trip.",
      draft:
        "Thank you for the request. I am reviewing aircraft options now and will follow up shortly with availability and pricing.",
    };
  }
  return {
    type: "unrelated",
    confidence: 0.52,
    urgency: 20,
    action: "review",
    summary: "Needs human classification.",
    draft: null,
  };
}
