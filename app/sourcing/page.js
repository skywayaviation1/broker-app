"use client";

import { useState } from "react";
import Link from "next/link";
import { MailPlus, Plus, Send } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { EmptyState, LoadingState } from "@/components/EmptyState";
import { Modal, Field, SelectField, TextareaField, PrimaryButton, SecondaryButton } from "@/components/Modal";
import { useAction, Toast } from "@/components/useAction";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { formatRoute, latestQuoteVersion, money } from "@/lib/format";

export default function SourcingPage() {
  const { loading, supplierRfqs, quotes, trips, getTrip } = useWorkspace();
  const { run, pending, toast, error } = useAction();
  const [rfqOpen, setRfqOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [rfqForm, setRfqForm] = useState({ tripId: "", operators: "" });
  const [quoteForm, setQuoteForm] = useState({
    tripId: "",
    supplierName: "",
    aircraftType: "",
    tailNumber: "",
    operatorCost: "",
  });

  async function createRfqs(event) {
    event.preventDefault();
    const operators = rfqForm.operators
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const result = await run("/api/rfqs", {
      body: { tripId: rfqForm.tripId, operators },
      successMessage: `${operators.length} RFQ(s) created`,
    });
    if (result.ok) {
      setRfqOpen(false);
      setRfqForm({ tripId: "", operators: "" });
    }
  }

  async function createQuote(event) {
    event.preventDefault();
    const result = await run("/api/quotes", {
      body: {
        tripId: quoteForm.tripId,
        messageId: "manual",
        supplierName: quoteForm.supplierName,
        aircraftType: quoteForm.aircraftType,
        tailNumber: quoteForm.tailNumber || null,
        operatorCost: Number(quoteForm.operatorCost),
        fields: {
          operator: { value: quoteForm.supplierName, confidence: 1, sourceSnippet: "Manual entry" },
          aircraft: { value: quoteForm.aircraftType, confidence: 1, sourceSnippet: "Manual entry" },
          basePrice: { value: Number(quoteForm.operatorCost), confidence: 1, sourceSnippet: "Manual entry" },
        },
      },
      successMessage: "Quote saved",
    });
    if (result.ok) {
      setQuoteOpen(false);
      setQuoteForm({ tripId: "", supplierName: "", aircraftType: "", tailNumber: "", operatorCost: "" });
    }
  }

  if (loading) {
    return (
      <AppShell title="Supplier sourcing">
        <LoadingState />
      </AppShell>
    );
  }

  const lowest = quotes.length
    ? Math.min(...quotes.map((quote) => latestQuoteVersion(quote).operatorCost))
    : null;

  return (
    <AppShell
      title="Supplier sourcing"
      subtitle="Operator outreach, response tracking, and normalized quote comparison."
      actions={
        <div className="flex gap-2">
          <SecondaryButton onClick={() => setQuoteOpen(true)} disabled={trips.length === 0}>
            <span className="inline-flex items-center gap-1.5">
              <Plus className="h-4 w-4" />
              Add quote
            </span>
          </SecondaryButton>
          <PrimaryButton onClick={() => setRfqOpen(true)} disabled={trips.length === 0}>
            <span className="inline-flex items-center gap-1.5">
              <MailPlus className="h-4 w-4" />
              Build RFQ list
            </span>
          </PrimaryButton>
        </div>
      }
    >
      {supplierRfqs.length === 0 && quotes.length === 0 ? (
        <div className="surface rounded-xl">
          <EmptyState
            title="No sourcing activity"
            body={
              trips.length === 0
                ? "Create a trip first, then send operator RFQs and record the quotes that come back."
                : "Send RFQs to operators, or add a quote you received by email or phone."
            }
            actionLabel={trips.length ? "Build RFQ list" : undefined}
            onAction={trips.length ? () => setRfqOpen(true) : undefined}
          />
        </div>
      ) : (
        <div className="fade-in space-y-4">
          <section className="surface overflow-hidden rounded-xl">
            <header className="border-b border-[var(--line)] px-5 py-4">
              <h2 className="font-display text-lg font-semibold">Operator RFQs</h2>
              <p className="text-[12px] text-[var(--slate)]">Broker approval is required before outreach is sent.</p>
            </header>
            {supplierRfqs.length === 0 ? (
              <p className="p-5 text-sm text-[var(--slate)]">No RFQs yet.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-[var(--paper)] text-[11px] uppercase tracking-[.08em] text-[var(--slate)]">
                  <tr>
                    <th className="px-4 py-2">Operator</th>
                    <th className="px-4 py-2">Route</th>
                    <th className="px-4 py-2">Sent</th>
                    <th className="px-4 py-2">Response</th>
                    <th className="px-4 py-2">Status</th>
                    <th className="px-4 py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {supplierRfqs.map((rfq) => (
                    <tr key={rfq.id} className="border-t border-[var(--line-soft)]">
                      <td className="px-4 py-3 font-medium">{rfq.operator}</td>
                      <td className="px-4 py-3">{rfq.route}</td>
                      <td className="px-4 py-3 text-[var(--slate)]">
                        {rfq.sentAt ? new Date(rfq.sentAt).toLocaleTimeString() : "Draft"}
                      </td>
                      <td className="px-4 py-3">{rfq.response ? `${rfq.response} min` : "—"}</td>
                      <td className="px-4 py-3">
                        <Badge tone={rfq.status === "quoted" ? "emerald" : rfq.status === "draft" ? "amber" : "neutral"}>
                          {rfq.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          {rfq.status === "draft" && (
                            <button
                              type="button"
                              disabled={pending}
                              onClick={() =>
                                run("/api/rfqs", {
                                  method: "PATCH",
                                  body: { id: rfq.id, status: "sent" },
                                  successMessage: "RFQ sent",
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-md bg-[var(--ink)] px-2.5 py-1.5 text-[12px] text-white"
                            >
                              <Send className="h-3 w-3" />
                              Approve & send
                            </button>
                          )}
                          {rfq.status === "sent" && (
                            <>
                              <button
                                type="button"
                                disabled={pending}
                                onClick={() =>
                                  run("/api/rfqs", {
                                    method: "PATCH",
                                    body: { id: rfq.id, status: "quoted" },
                                    successMessage: "Marked quoted",
                                  })
                                }
                                className="text-[12px] font-medium text-[var(--sky-deep)]"
                              >
                                Quoted
                              </button>
                              <button
                                type="button"
                                disabled={pending}
                                onClick={() =>
                                  run("/api/rfqs", {
                                    method: "PATCH",
                                    body: { id: rfq.id, status: "declined" },
                                    successMessage: "Marked declined",
                                  })
                                }
                                className="text-[12px] font-medium text-[var(--slate)]"
                              >
                                Declined
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section className="surface overflow-hidden rounded-xl">
            <header className="border-b border-[var(--line)] px-5 py-4">
              <h2 className="font-display text-lg font-semibold">Normalized cost comparison</h2>
              <p className="text-[12px] text-[var(--slate)]">Lowest current operator cost is highlighted.</p>
            </header>
            {quotes.length === 0 ? (
              <p className="p-5 text-sm text-[var(--slate)]">No quotes yet.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-[var(--paper)] text-[11px] uppercase tracking-[.08em] text-[var(--slate)]">
                  <tr>
                    <th className="px-4 py-3">Aircraft</th>
                    <th className="px-4 py-3">Operator</th>
                    <th className="px-4 py-3">Trip</th>
                    <th className="px-4 py-3">Cost</th>
                    <th className="px-4 py-3">Version</th>
                    <th className="px-4 py-3">Recommend</th>
                  </tr>
                </thead>
                <tbody>
                  {quotes.map((quote) => {
                    const version = latestQuoteVersion(quote);
                    const trip = getTrip(quote.tripId);
                    const isLowest = version.operatorCost === lowest;
                    return (
                      <tr key={quote.id} className="border-t border-[var(--line-soft)]">
                        <td className="px-4 py-3">
                          <p className="font-semibold">{quote.aircraftType}</p>
                          <p className="text-[11px] text-[var(--slate)]">{quote.tailNumber || "Tail TBD"}</p>
                        </td>
                        <td className="px-4 py-3">{quote.supplierName}</td>
                        <td className="px-4 py-3">
                          {trip ? (
                            <Link href={`/trips/${trip.id}`} className="text-[var(--sky-deep)] hover:underline">
                              {trip.displayId}
                            </Link>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className={`px-4 py-3 font-semibold tabular-nums ${isLowest ? "text-[var(--emerald)]" : ""}`}>
                          {money(version.operatorCost)}
                          {isLowest && <span className="ml-1 text-[11px]">lowest</span>}
                        </td>
                        <td className="px-4 py-3">v{version.version}</td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() =>
                              run("/api/quotes", {
                                method: "PATCH",
                                body: { id: quote.id, recommendToCustomer: !quote.recommendToCustomer },
                                successMessage: quote.recommendToCustomer ? "Removed from proposal" : "Marked for proposal",
                              })
                            }
                            className="text-[12px] font-medium text-[var(--sky-deep)]"
                          >
                            {quote.recommendToCustomer ? "Recommended ✓" : "Recommend"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>
        </div>
      )}

      <Modal
        open={rfqOpen}
        onClose={() => setRfqOpen(false)}
        title="Build RFQ list"
        footer={
          <>
            <SecondaryButton type="button" onClick={() => setRfqOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" form="rfq-form" disabled={pending}>
              {pending ? "Creating…" : "Create RFQs"}
            </PrimaryButton>
          </>
        }
      >
        <form id="rfq-form" onSubmit={createRfqs} className="space-y-3">
          <SelectField label="Trip" required value={rfqForm.tripId} onChange={(event) => setRfqForm({ ...rfqForm, tripId: event.target.value })}>
            <option value="">Select trip</option>
            {trips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.displayId} · {formatRoute(trip)}
              </option>
            ))}
          </SelectField>
          <TextareaField
            label="Operators (one per line)"
            rows={5}
            required
            value={rfqForm.operators}
            onChange={(event) => setRfqForm({ ...rfqForm, operators: event.target.value })}
            placeholder={"Horizon Jets\nAlpine Air Charter\nCoastal Charter Partners"}
          />
          {error && <p className="text-sm text-[var(--rose)]">{error}</p>}
        </form>
      </Modal>

      <Modal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        title="Add supplier quote"
        footer={
          <>
            <SecondaryButton type="button" onClick={() => setQuoteOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" form="quote-form" disabled={pending}>
              {pending ? "Saving…" : "Save quote"}
            </PrimaryButton>
          </>
        }
      >
        <form id="quote-form" onSubmit={createQuote} className="space-y-3">
          <SelectField label="Trip" required value={quoteForm.tripId} onChange={(event) => setQuoteForm({ ...quoteForm, tripId: event.target.value })}>
            <option value="">Select trip</option>
            {trips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.displayId} · {formatRoute(trip)}
              </option>
            ))}
          </SelectField>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Operator" required value={quoteForm.supplierName} onChange={(event) => setQuoteForm({ ...quoteForm, supplierName: event.target.value })} />
            <Field label="Aircraft" required value={quoteForm.aircraftType} onChange={(event) => setQuoteForm({ ...quoteForm, aircraftType: event.target.value })} />
            <Field label="Tail number" value={quoteForm.tailNumber} onChange={(event) => setQuoteForm({ ...quoteForm, tailNumber: event.target.value })} />
            <Field
              label="Operator cost (USD)"
              type="number"
              min="1"
              step="0.01"
              required
              value={quoteForm.operatorCost}
              onChange={(event) => setQuoteForm({ ...quoteForm, operatorCost: event.target.value })}
            />
          </div>
          <p className="text-[12px] text-[var(--slate)]">
            Re-submitting the same operator and aircraft for a trip creates a new quote version automatically.
          </p>
          {error && <p className="text-sm text-[var(--rose)]">{error}</p>}
        </form>
      </Modal>

      <Toast message={toast} />
    </AppShell>
  );
}
