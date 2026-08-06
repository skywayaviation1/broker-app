"use client";

import AppShell from "@/components/AppShell";
import { Badge, ConfidenceBar } from "@/components/ui";
import { EmptyState, LoadingState } from "@/components/EmptyState";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { formatRoute, latestQuoteVersion, money } from "@/lib/format";
import Link from "next/link";

export default function QuotesPage() {
  const { loading, quotes, getTrip } = useWorkspace();
  if (loading) return <AppShell title="Quote intelligence"><LoadingState /></AppShell>;

  return (
    <AppShell title="Quote intelligence" subtitle="Live extracted operator offers with confidence and versioning.">
      {quotes.length === 0 ? (
        <div className="surface rounded-xl"><EmptyState title="No quotes yet" body="Operator quote emails and extractions offers will appear here once intake starts." /></div>
      ) : (
        <div className="fade-in space-y-3">
          {quotes.map((quote) => {
            const trip = getTrip(quote.tripId);
            const latest = latestQuoteVersion(quote);
            return (
              <article key={quote.id} className="surface rounded-xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-semibold">{quote.aircraftType} · {quote.tailNumber || "TBD"}</h2>
                    <p className="mt-1 text-sm text-[var(--slate)]">
                      {quote.supplierName}
                      {trip && <> · <Link href={`/trips/${trip.id}`} className="text-[var(--sky-deep)] hover:underline">Trip {trip.displayId} · {formatRoute(trip)}</Link></>}
                    </p>
                  </div>
                  <p className="text-2xl font-semibold tabular-nums">{money(latest.operatorCost)}</p>
                </div>
                <ul className="mt-4 space-y-2">
                  {Object.entries(latest.fields || {}).map(([key, field]) => (
                    <li key={key} className="flex items-center justify-between gap-3">
                      <span className="text-[13px] capitalize">{key}: {String(field.value ?? "unclear")}</span>
                      <ConfidenceBar value={field.confidence || 0} />
                    </li>
                  ))}
                </ul>
                {quote.recommendToCustomer ? <div className="mt-3"><Badge tone="emerald">Suggested for proposal</Badge></div> : null}
              </article>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
