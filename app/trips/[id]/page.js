"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertTriangle, ArrowLeft, Check } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge, ConfidenceBar } from "@/components/ui";
import { LoadingState } from "@/components/EmptyState";
import { PrimaryButton, SecondaryButton, SelectField } from "@/components/Modal";
import { useAction, Toast } from "@/components/useAction";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { classificationLabel, formatRoute, latestQuoteVersion, money, tripStageLabel } from "@/lib/format";

const stages = ["new", "contacted", "qualifying", "sourcing", "proposal", "negotiation", "won", "lost"];

export default function TripDetailPage() {
  const params = useParams();
  const {
    loading,
    tenant,
    messages,
    proposals,
    bookings,
    payments,
    supplierRfqs,
    getTrip,
    getCustomer,
    getContact,
    getBroker,
    getQuotesForTrip,
  } = useWorkspace();
  const { run, pending, toast } = useAction();

  if (loading) {
    return (
      <AppShell title="Trip">
        <LoadingState />
      </AppShell>
    );
  }

  const trip = getTrip(params.id);
  if (!trip) {
    return (
      <AppShell title="Trip not found">
        <div className="surface rounded-xl p-8 text-center">
          <p className="text-sm text-[var(--slate)]">This trip no longer exists.</p>
          <Link href="/trips" className="mt-3 inline-block text-sm font-medium text-[var(--sky-deep)]">
            Back to trips
          </Link>
        </div>
      </AppShell>
    );
  }

  const customer = getCustomer(trip.accountId);
  const broker = getBroker(trip.assignedBrokerId);
  const quotes = getQuotesForTrip(trip.id);
  const tripProposals = proposals.filter((proposal) => proposal.tripId === trip.id);
  const booking = bookings.find((item) => item.tripId === trip.id);
  const tripPayments = payments.filter((payment) => payment.tripId === trip.id);
  const rfqs = supplierRfqs.filter((rfq) => rfq.tripId === trip.id);
  const timeline = messages
    .filter((message) => message.tripId === trip.id)
    .sort((a, b) => new Date(b.receivedAt) - new Date(a.receivedAt));

  function patchTrip(patch, message) {
    return run("/api/trips", { method: "PATCH", body: { id: trip.id, ...patch }, successMessage: message });
  }

  return (
    <AppShell
      title={`Trip ${trip.displayId}`}
      subtitle={`${formatRoute(trip)} · ${customer?.name || "Unknown customer"}`}
      actions={
        <Link href="/trips" className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm font-medium">
          <ArrowLeft className="h-4 w-4" />
          All trips
        </Link>
      }
    >
      <div className="fade-in grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <section className="surface rounded-xl p-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={trip.needsApproval ? "amber" : "emerald"}>
                {trip.needsApproval ? "Draft — needs approval" : trip.status.replaceAll("_", " ")}
              </Badge>
              <Badge tone="sky">{tripStageLabel(trip.pipelineStage)}</Badge>
              {trip.source && <Badge>{trip.source.replaceAll("_", " ")}</Badge>}
              <ConfidenceBar value={trip.confidence} />
            </div>

            <div className="mt-5 space-y-3">
              {trip.legs.map((leg, index) => (
                <div key={leg.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--line-soft)] bg-[var(--paper)] px-4 py-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--slate)]">Leg {index + 1}</p>
                    <p className="font-display text-lg font-semibold">
                      {leg.origin.resolvedAirport || leg.origin.rawValue} → {leg.destination.resolvedAirport || leg.destination.rawValue}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="font-medium">{leg.departureDate || "Date TBD"}</p>
                    <p className="text-[var(--ink-soft)]">{leg.passengerCount || "?"} passengers</p>
                  </div>
                </div>
              ))}
            </div>

            {trip.missingFields.length > 0 && (
              <div className="mt-4 flex gap-2 rounded-lg border border-[var(--amber)]/25 bg-[var(--amber-soft)] px-3 py-2.5 text-sm text-[var(--amber)]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>Missing: {trip.missingFields.map((field) => field.replaceAll("_", " ")).join(", ")}</p>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-end gap-2">
              {trip.needsApproval && (
                <PrimaryButton
                  disabled={pending}
                  onClick={() => patchTrip({ needsApproval: false, status: "sourcing", pipelineStage: "sourcing" }, "Trip approved")}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4" />
                    Approve & begin sourcing
                  </span>
                </PrimaryButton>
              )}
              <div className="w-44">
                <SelectField
                  label="Pipeline stage"
                  value={trip.pipelineStage}
                  disabled={pending}
                  onChange={(event) => patchTrip({ pipelineStage: event.target.value }, "Pipeline updated")}
                >
                  {stages.map((stage) => (
                    <option key={stage} value={stage}>
                      {tripStageLabel(stage)}
                    </option>
                  ))}
                </SelectField>
              </div>
              <Link href="/sourcing" className="rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm font-medium">
                Source operators
              </Link>
              {quotes.length > 0 && tripProposals.length === 0 && (
                <Link href="/proposals" className="rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm font-medium">
                  Build proposal
                </Link>
              )}
              {!booking && (
                <Link href="/operations" className="rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm font-medium">
                  Create booking
                </Link>
              )}
            </div>
          </section>

          <section className="surface rounded-xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Supplier quotes</h2>
              <Link href="/sourcing" className="text-[12px] text-[var(--sky-deep)]">
                Add quote
              </Link>
            </div>
            {quotes.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--slate)]">
                No operator quotes attached yet. {rfqs.length > 0 ? `${rfqs.length} RFQ(s) outstanding.` : "Send RFQs from Sourcing."}
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {quotes.map((quote) => {
                  const version = latestQuoteVersion(quote);
                  return (
                    <li key={quote.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--line)] p-4">
                      <div>
                        <p className="font-semibold">
                          {quote.aircraftType} · {quote.tailNumber || "Tail TBD"}
                        </p>
                        <p className="text-sm text-[var(--slate)]">
                          {quote.supplierName} · v{version.version}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold tabular-nums">{money(version.operatorCost)}</p>
                        {quote.recommendToCustomer && <Badge tone="emerald">Recommended</Badge>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="surface rounded-xl p-5">
            <h2 className="font-display text-lg font-semibold">Trip communication timeline</h2>
            <p className="mt-1 text-sm text-[var(--slate)]">Threading is trip-centric across every channel.</p>
            <ul className="mt-4 space-y-3">
              {timeline.map((message) => (
                <li key={message.id} className="border-l-2 border-[var(--sky)] pl-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="sky">{classificationLabel(message.classification)}</Badge>
                    <span className="text-[12px] text-[var(--slate)]">{new Date(message.receivedAt).toLocaleString()}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium">{message.subject}</p>
                  <p className="text-[13px] text-[var(--ink-soft)]">{message.aiSummary}</p>
                </li>
              ))}
              {timeline.length === 0 && <p className="text-sm text-[var(--slate)]">No messages linked yet.</p>}
            </ul>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="surface rounded-xl p-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--slate)]">People on this trip</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <Person label="Customer account" value={customer?.name} />
              <Person label="Requesting contact" value={getContact(trip.requestingContactId)?.name} />
              <Person label="Primary traveler" value={getContact(trip.primaryTravelerId)?.name} />
              <Person label="Billing contact" value={getContact(trip.billingContactId)?.name} />
              <Person label="Assigned broker" value={broker?.name} />
            </dl>
          </section>

          <section className="surface rounded-xl p-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--slate)]">Commercial status</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <Person label="RFQs sent" value={String(rfqs.length)} />
              <Person label="Quotes received" value={String(quotes.length)} />
              <Person label="Proposals" value={String(tripProposals.length)} />
              <Person label="Booking" value={booking ? booking.status : "Not booked"} />
              <Person
                label="Payments"
                value={tripPayments.length ? money(tripPayments.reduce((sum, payment) => sum + payment.amount, 0)) : "None"}
              />
            </dl>
          </section>

          <section className="surface rounded-xl p-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--slate)]">Inbound capture</h2>
            <p className="mt-2 break-all font-mono text-[12px] text-[var(--ink-soft)]">
              trip-{trip.displayId}@{tenant.inboundAddress?.split("@")[1] || "inbound.brokersuite.com"}
            </p>
            <p className="mt-2 text-[12px] text-[var(--slate)]">
              BCC this address to attach communications directly to this trip.
            </p>
          </section>
        </aside>
      </div>

      <Toast message={toast} />
    </AppShell>
  );
}

function Person({ label, value }) {
  return (
    <div className="flex justify-between gap-3 border-b border-[var(--line-soft)] py-1.5 last:border-0">
      <dt className="text-[var(--slate)]">{label}</dt>
      <dd className="text-right font-medium">{value || "—"}</dd>
    </div>
  );
}
