"use client";

import Link from "next/link";
import AppShell from "@/components/AppShell";
import { Badge, ConfidenceBar } from "@/components/ui";
import {
  quotes,
  getTrip,
  formatRoute,
  latestQuoteVersion,
  money,
} from "@/lib/data";

export default function QuotesPage() {
  return (
    <AppShell
      title="Quote intelligence"
      subtitle="Extracted operator offers with field confidence, versioning, and margin context."
    >
      <div className="fade-in space-y-3">
        {quotes.map((q) => {
          const trip = getTrip(q.tripId);
          const latest = latestQuoteVersion(q);
          const prev = q.versions.length > 1 ? q.versions[q.versions.length - 2] : null;
          const reviewFields = Object.entries(latest.fields).filter(([, f]) => f.needsReview);

          return (
            <article key={q.id} className="surface rounded-xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-semibold">
                      {q.aircraftType} · {q.tailNumber}
                    </h2>
                    {reviewFields.length > 0 && <Badge tone="amber">Needs review</Badge>}
                    {q.recommendToCustomer && <Badge tone="emerald">Show to customer</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-[var(--slate)]">
                    {q.supplierName}
                    {trip && (
                      <>
                        {" · "}
                        <Link href={`/trips/${trip.id}`} className="text-[var(--sky-deep)] hover:underline">
                          Trip {trip.displayId} · {formatRoute(trip)}
                        </Link>
                      </>
                    )}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-semibold tabular-nums">{money(latest.operatorCost)}</p>
                  {prev && (
                    <p className="text-sm text-[var(--slate)]">
                      was {money(prev.operatorCost)} ·{" "}
                      <span className="text-[var(--emerald)]">
                        {money(prev.operatorCost - latest.operatorCost)} lower
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--slate)]">
                    Version history
                  </p>
                  <ul className="space-y-1">
                    {q.versions.map((v) => (
                      <li
                        key={v.id}
                        className="flex items-center justify-between rounded-md bg-[var(--paper)] px-3 py-2 text-sm"
                      >
                        <span>
                          v{v.version} · {v.reason}
                        </span>
                        <span className="tabular-nums font-medium">{money(v.operatorCost)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--slate)]">
                    Extraction confidence
                  </p>
                  <ul className="space-y-2">
                    {Object.entries(latest.fields).map(([key, field]) => (
                      <li key={key} className="flex items-center justify-between gap-3">
                        <span
                          className={`text-[13px] capitalize ${
                            field.needsReview ? "text-[var(--amber)] font-medium" : "text-[var(--ink-soft)]"
                          }`}
                        >
                          {key.replace(/([A-Z])/g, " $1")}
                          {field.value === null || field.value === undefined
                            ? " — unclear"
                            : `: ${field.value}`}
                        </span>
                        <ConfidenceBar value={field.confidence} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {reviewFields.length > 0 && (
                <p className="mt-4 rounded-lg border border-[var(--amber)]/25 bg-[var(--amber-soft)] px-3 py-2 text-sm text-[var(--amber)]">
                  The operator quoted {money(latest.operatorCost)}. Confirm low-confidence fields
                  (e.g. FET) before presenting this option.
                </p>
              )}
            </article>
          );
        })}
      </div>
    </AppShell>
  );
}
