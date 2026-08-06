import { z } from "zod";

export const airportSchema = z.object({
  rawValue: z.string().min(2),
  resolvedAirport: z.string().length(4).nullable().optional(),
});

export const timeWindowSchema = z.object({
  start: z.string().nullable().optional(),
  end: z.string().nullable().optional(),
  precision: z.enum(["exact", "estimated", "flexible", "unknown"]).default("unknown"),
});

export const tripLegSchema = z.object({
  origin: airportSchema,
  destination: airportSchema,
  departureDate: z.string().min(8),
  departureWindow: timeWindowSchema,
  passengerCount: z.number().int().positive().max(300),
});

export const tripRequestSchema = z.object({
  tenantId: z.string().min(1),
  source: z.enum([
    "email",
    "website_widget",
    "customer_portal",
    "mobile_app",
    "sms",
    "whatsapp",
    "phone_transcript",
    "live_chat",
    "referral",
    "manual",
    "api",
    "spreadsheet",
    "corporate_travel_desk",
  ]),
  requester: z.object({
    name: z.string().min(2),
    email: z.email().optional(),
    phone: z.string().optional(),
  }),
  accountId: z.string().nullable().optional(),
  legs: z.array(tripLegSchema).min(1),
  returnRequired: z.boolean().default(false),
  aircraftPreference: z.string().optional(),
  notes: z.string().max(5000).optional(),
  consent: z.boolean().optional(),
  sourceReference: z.string().optional(),
});

export const inboundEmailSchema = z.object({
  tenantId: z.string().min(1),
  provider: z.enum(["microsoft", "google", "forwarding", "bcc"]),
  mailbox: z.string().min(3),
  providerMessageId: z.string().min(1),
  threadId: z.string().optional(),
  from: z.object({ name: z.string(), email: z.email() }),
  to: z.array(z.email()).min(1),
  cc: z.array(z.email()).default([]),
  subject: z.string(),
  text: z.string().default(""),
  html: z.string().optional(),
  receivedAt: z.iso.datetime(),
  attachments: z.array(z.object({
    name: z.string(),
    contentType: z.string(),
    storageKey: z.string(),
    size: z.number().nonnegative(),
  })).default([]),
});

export const quoteExtractionSchema = z.object({
  tenantId: z.string(),
  tripId: z.string(),
  messageId: z.string(),
  supplierName: z.string(),
  aircraftType: z.string(),
  tailNumber: z.string().nullable().optional(),
  operatorCost: z.number().positive(),
  expiresAt: z.iso.datetime().nullable().optional(),
  fields: z.record(z.string(), z.object({
    value: z.unknown(),
    confidence: z.number().min(0).max(1),
    sourceSnippet: z.string().nullable().optional(),
  })),
});

export function validationError(error) {
  return {
    error: "validation_failed",
    issues: error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    })),
  };
}
