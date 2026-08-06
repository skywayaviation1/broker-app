"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge, ConfidenceBar } from "@/components/ui";
import {
  getTrip,
  getCustomer,
  getContact,
  getBroker,
  getQuotesForTrip,
  latestQuoteVersion,
  formatRoute,
  money,
  messages,
  classificationLabel,
} from "@/lib/data";

export default function TripDetailPage() {
  const params = useParams();
  const trip = getTrip(params.id);

  if (!trip) {
    return (
      <AppShell title="Trip not found">
        <Link href="/trips" className="text-sm text-[var(--sky-deep)]">
          Back to trips
        </Link>
      </AppShell>
    );
  }

  const customer = getCustomer(trip.accountId);
  const broker = getBroker(trip.assignedBrokerId);
  const requester = getContact(trip.requestingContactId);
  const traveler = getContact(trip.primaryTravelerId);
  const arranger = getContact(trip.travelArrangerId);
  const qs = getQuotesForTrip(trip.id);
  const timeline = messages
    .filter((m) => m.tripId === trip.id)
    .sort((a, b) => new Date(b.receivedAt) - new Date(a.receivedAt));

  return (
    <AppShell
      title={`Trip ${trip.displayId}`}
      subtitle={`${formatRoute(trip)} · ${customer?.name || "Unknown customer"}`}
      actions={
        <Link
          href="/inbox"
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-white px-3 py-1.5 text-[13px] font-medium"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Inbox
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
              <Badge tone="sky">{trip.pipelineStage}</Badge>
              <Badge>{trip.source?.replaceAll("_", " ")}</Badge>
              <ConfidenceBar value={trip.confidence} />
            </div>

            <div className="mt-5 space-y-3">
              {trip.legs.map((leg, i) => (
                <div
                  key={leg.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--line-soft)] bg-[var(--paper)] px-4 py-3"
                >
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--slate)]">
                      Leg {i + 1}
                    </p>
                    <p className="font-display text-lg font-semibold">
                      {leg.origin.resolvedAirport || leg.origin.rawValue} →{" "}
                      {leg.destination.resolvedAirport || leg.destination.rawValue}
                    </p>
                    <p className="text-sm text-[var(--slate)]">
                      {leg.origin.rawValue} to {leg.destination.rawValue}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="font-medium">{leg.departureDate}</p>
                    <p className="text-[var(--slate)]">
                      {leg.departureWindow.start}
                      {leg.departureWindow.end !== leg.departureWindow.start
                        ? `–${leg.departureWindow.end}`
                        : ""}{" "}
                      · {leg.departureWindow.precision}
                    </p>
                    <p className="text-[var(--ink-soft)]">{leg.passengerCount} passengers</p>
                  </div>
                </div>
              ))}
            </div>

            {trip.missingFields.length > 0 && (
              <div className="mt-4 flex gap-2 rounded-lg border border-[var(--amber)]/25 bg-[var(--amber-soft)] px-3 py-2.5 text-sm text-[var(--amber)]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  Missing: {trip.missingFields.map((f) => f.replaceAll("_", " ")).join(", ")}
                </p>
              </div>
            )}
          </section>

          <section className="surface rounded-xl p-5">
            <h2 className="font-display text-lg font-semibold">Supplier quotes</h2>
            {qs.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--slate)]">
                No operator quotes attached yet. Approve the draft trip to begin sourcing.
              </p>
            ) : (
              <ul className="mt-3 space-y-3">
                {qs.map((q) => {
                  const v = latestQuoteVersion(q);
                  const needs = Object.values(v.fields).filter((f) => f.needsReview);
                  return (
                    <li key={q.id} className="rounded-lg border border-[var(--line)] p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold">
                            {q.aircraftType} · {q.tailNumber}
                          </p>
                          <p className="text-sm text-[var(--slate)]">{q.supplierName}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold tabular-nums">{money(v.operatorCost)}</p>
                          <p className="text-[11px] text-[var(--slate)]">
                            v{v.version} of {q.versions.length}
                          </p>
                        </div>
                      </div>
                      {needs.length > 0 && (
                        <p className="mt-2 text-[12px] text-[var(--amber)]">
                          {needs.length} field{needs.length > 1 ? "s" : ""} need review before
                          presenting to customer
                        </p>
                      )}
                      {q.recommendToCustomer ? (
                        <Badge tone="emerald">Suggested for proposal</Badge>
                      ) : (
                        <Badge>Stored — not auto-recommended</Badge>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="surface rounded-xl p-5">
            <h2 className="font-display text-lg font-semibold">Trip communication timeline</h2>
            <p className="mt-1 text-sm text-[var(--slate)]">
              Threading is trip-centric — not limited to the email provider’s conversation view.
            </p>
            <ul className="mt-4 space-y-3">
              {timeline.map((m) => (
                <li key={m.id} className="border-l-2 border-[var(--sky)] pl-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="sky">{classificationLabel(m.classification)}</Badge>
                    <span className="text-[12px] text-[var(--slate)]">
                      {new Date(m.receivedAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium">{m.subject}</p>
                  <p className="text-[13px] text-[var(--ink-soft)]">{m.aiSummary}</p>
                </li>
              ))}
              {timeline.length === 0 && (
                <p className="text-sm text-[var(--slate)]">No messages linked yet.</p>
              )}
            </ul>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="surface rounded-xl p-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--slate)]">
              People on this trip
            </h2>
            <dl className="mt-3 space-y-2 text-sm">
              <Person label="Customer account" value={customer?.name} />
              <Person label="Requesting contact" value={requester?.name} />
              <Person label="Primary traveler" value={traveler?.name} />
              <Person label="Travel arranger" value={arranger?.name} />
              <Person label="Billing contact" value={getContact(trip.billingContactId)?.name} />
              <Person label="Relationship owner" value={getBroker(trip.relationshipOwnerId)?.name} />
              <Person label="Assigned broker" value={broker?.name} />
            </dl>
          </section>

          <section className="surface rounded-xl p-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--slate)]">
              Inbound capture
            </h2>
            <p className="mt-2 font-mono text-[12px] text-[var(--ink-soft)]">
              trip-{trip.displayId}@inbound.brokersuite.com
            </p>
            <p className="mt-2 text-[12px] text-[var(--slate)]">
              BCC this address to attach communications directly to the trip.
            </p>
          </section>
        </aside>
      </div>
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
