"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, FileSignature, Plus, Send } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { EmptyState, LoadingState } from "@/components/EmptyState";
import { Modal, PrimaryButton, SecondaryButton, SelectField, Field } from "@/components/Modal";
import { useAction, Toast } from "@/components/useAction";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { formatRoute, money } from "@/lib/format";

export default function ProposalsPage() {
  const { loading, proposals, contracts, trips, quotes, getTrip } = useWorkspace();
  const { run, pending, toast, error, setError } = useAction();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ tripId: "", markupPercent: 18 });

  const tripsWithQuotes = trips.filter((trip) => quotes.some((quote) => quote.tripId === trip.id));

  async function createProposal(event) {
    event.preventDefault();
    const result = await run("/api/proposals", {
      body: { tripId: form.tripId, markupPercent: Number(form.markupPercent) },
      successMessage: "Proposal created",
    });
    if (result.ok) {
      setOpen(false);
      setForm({ tripId: "", markupPercent: 18 });
    }
  }

  if (loading) {
    return (
      <AppShell title="Retail proposals">
        <LoadingState />
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Retail proposals"
      subtitle="Build branded proposals from supplier quotes, then contract and close."
      actions={
        <PrimaryButton onClick={() => setOpen(true)} disabled={tripsWithQuotes.length === 0}>
          <span className="inline-flex items-center gap-1.5">
            <Plus className="h-4 w-4" />
            New proposal
          </span>
        </PrimaryButton>
      }
    >
      {proposals.length === 0 ? (
        <div className="surface rounded-xl">
          <EmptyState
            title="No proposals yet"
            body={
              tripsWithQuotes.length === 0
                ? "Add at least one supplier quote to a trip first — then you can build a retail proposal."
                : "Build a proposal from a trip that already has supplier quotes."
            }
            actionLabel={tripsWithQuotes.length ? "New proposal" : undefined}
            onAction={tripsWithQuotes.length ? () => setOpen(true) : undefined}
          />
        </div>
      ) : (
        <div className="fade-in space-y-3">
          {proposals.map((proposal) => {
            const trip = getTrip(proposal.tripId);
            const contract = contracts.find((item) => item.proposalId === proposal.id);
            const options = Array.isArray(proposal.options) ? proposal.options : [];
            return (
              <article key={proposal.id} className="surface rounded-xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-semibold">{proposal.title}</h2>
                      <Badge tone={proposal.status === "accepted" ? "emerald" : proposal.status === "draft" ? "amber" : "sky"}>
                        {proposal.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-[var(--slate)]">
                      {proposal.customerName}
                      {trip && (
                        <>
                          {" · "}
                          <Link href={`/trips/${trip.id}`} className="text-[var(--sky-deep)] hover:underline">
                            Trip {trip.displayId}
                          </Link>
                        </>
                      )}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-semibold tabular-nums">{money(proposal.retailTotal)}</p>
                    <p className="text-sm text-[var(--emerald)]">
                      GP {money(proposal.grossProfit)} · {proposal.marginPercent}%
                    </p>
                  </div>
                </div>

                {options.length > 0 && (
                  <div className="mt-4 grid gap-2 md:grid-cols-2">
                    {options.map((option) => (
                      <div
                        key={option.id}
                        className={`rounded-lg border p-3 ${option.selected ? "border-[var(--sky)] bg-[var(--sky-soft)]/30" : "border-[var(--line)]"}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold">{option.aircraft}</p>
                            <p className="text-[12px] text-[var(--slate)]">{option.supplier}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold tabular-nums">{money(option.retail)}</p>
                            {option.selected && <Badge tone="emerald">Selected</Badge>}
                          </div>
                        </div>
                        {!option.selected && (
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() =>
                              run("/api/proposals", {
                                method: "PATCH",
                                body: { id: proposal.id, selectedOptionId: option.id },
                                successMessage: "Option selected",
                              })
                            }
                            className="mt-2 text-[12px] font-medium text-[var(--sky-deep)]"
                          >
                            Select this option →
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  {proposal.status === "draft" && (
                    <PrimaryButton
                      disabled={pending}
                      onClick={() =>
                        run("/api/proposals", {
                          method: "PATCH",
                          body: { id: proposal.id, status: "sent" },
                          successMessage: "Proposal sent to customer",
                        })
                      }
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Send className="h-4 w-4" />
                        Send to customer
                      </span>
                    </PrimaryButton>
                  )}
                  {["sent", "viewed"].includes(proposal.status) && (
                    <PrimaryButton
                      disabled={pending}
                      onClick={() =>
                        run("/api/proposals", {
                          method: "PATCH",
                          body: { id: proposal.id, status: "accepted" },
                          successMessage: "Proposal accepted",
                        })
                      }
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Check className="h-4 w-4" />
                        Mark accepted
                      </span>
                    </PrimaryButton>
                  )}
                  {!contract && (
                    <SecondaryButton
                      disabled={pending}
                      onClick={() =>
                        run("/api/contracts", {
                          body: { proposalId: proposal.id },
                          successMessage: "Contract generated",
                        })
                      }
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <FileSignature className="h-4 w-4" />
                        Generate contract
                      </span>
                    </SecondaryButton>
                  )}
                  {contract && contract.status !== "signed" && (
                    <SecondaryButton
                      disabled={pending}
                      onClick={() =>
                        run("/api/contracts", {
                          method: "PATCH",
                          body: { id: contract.id, status: "signed" },
                          successMessage: "Contract marked signed",
                        })
                      }
                    >
                      Mark contract signed
                    </SecondaryButton>
                  )}
                  {contract?.status === "signed" && <Badge tone="emerald">Contract signed</Badge>}
                </div>

                {proposal.activity?.length > 0 && (
                  <p className="mt-3 text-[12px] text-[var(--slate)]">{proposal.activity.join(" · ")}</p>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New proposal"
        footer={
          <>
            <SecondaryButton type="button" onClick={() => setOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" form="proposal-form" disabled={pending}>
              {pending ? "Creating…" : "Create proposal"}
            </PrimaryButton>
          </>
        }
      >
        <form id="proposal-form" onSubmit={createProposal} className="space-y-3">
          <SelectField
            label="Trip (must have supplier quotes)"
            required
            value={form.tripId}
            onChange={(event) => setForm({ ...form, tripId: event.target.value })}
          >
            <option value="">Select trip</option>
            {tripsWithQuotes.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.displayId} · {formatRoute(trip)}
              </option>
            ))}
          </SelectField>
          <Field
            label="Markup percent"
            type="number"
            min="0"
            max="200"
            step="0.5"
            required
            value={form.markupPercent}
            onChange={(event) => setForm({ ...form, markupPercent: event.target.value })}
            hint="Retail price is calculated from the operator cost on each quote."
          />
          {error && <p className="text-sm text-[var(--rose)]">{error}</p>}
        </form>
      </Modal>

      <Toast message={toast} />
      <Toast message={!open ? error : ""} tone="error" />
    </AppShell>
  );
}
