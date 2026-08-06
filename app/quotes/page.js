"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { Badge, ConfidenceBar } from "@/components/ui";
import { EmptyState, LoadingState } from "@/components/EmptyState";
import { SecondaryButton } from "@/components/Modal";
import { useAction, Toast } from "@/components/useAction";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { formatRoute, latestQuoteVersion, money } from "@/lib/format";

export default function QuotesPage() {
  const { loading, quotes, getTrip } = useWorkspace();
  const { run, pending, toast } = useAction();
  const router = useRouter();

  if (loading) {
    return (
      <AppShell title="Quote intelligence">
        <LoadingState />
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Quote intelligence"
      subtitle="Extracted operator offers with field confidence and version history."
      actions={
        <Link href="/sourcing" className="rounded-md bg-[var(--ink)] px-3 py-2 text-sm font-medium text-white">
          Add quote
        </Link>
      }
    >
      {quotes.length === 0 ? (
        <div className="surface rounded-xl">
          <EmptyState
            title="No quotes yet"
            body="Operator quote emails are extracted automatically. You can also add a quote manually from Sourcing."
            actionLabel="Go to sourcing"
            onAction={() => router.push("/sourcing")}
          />
        </div>
      ) : (
        <div className="fade-in space-y-3">
          {quotes.map((quote) => {
            const trip = getTrip(quote.tripId);
            const latest = latestQuoteVersion(quote);
            const previous = quote.versions.length > 1 ? quote.versions[quote.versions.length - 2] : null;
            const reviewFields = Object.entries(latest.fields || {}).filter(
              ([, field]) => (field?.confidence ?? 1) < 0.7
            );

            return (
              <article key={quote.id} className="surface rounded-xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-semibold">
                        {quote.aircraftType} · {quote.tailNumber || "Tail TBD"}
                      </h2>
                      {reviewFields.length > 0 && <Badge tone="amber">Needs review</Badge>}
                      {quote.recommendToCustomer && <Badge tone="emerald">Show to customer</Badge>}
                    </div>
                    <p className="mt-1 text-sm text-[var(--slate)]">
                      {quote.supplierName}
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
                    {previous && (
                      <p className="text-sm text-[var(--slate)]">
                        was {money(previous.operatorCost)}
                        {previous.operatorCost !== latest.operatorCost && (
                          <span className={previous.operatorCost > latest.operatorCost ? " text-[var(--emerald)]" : " text-[var(--rose)]"}>
                            {" "}
                            {previous.operatorCost > latest.operatorCost ? "↓" : "↑"}{" "}
                            {money(Math.abs(previous.operatorCost - latest.operatorCost))}
                          </span>
                        )}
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
                      {quote.versions.map((version) => (
                        <li key={version.id} className="flex items-center justify-between rounded-md bg-[var(--paper)] px-3 py-2 text-sm">
                          <span>
                            v{version.version} · {version.reason || "update"}
                          </span>
                          <span className="font-medium tabular-nums">{money(version.operatorCost)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--slate)]">
                      Extraction confidence
                    </p>
                    <ul className="space-y-2">
                      {Object.entries(latest.fields || {}).map(([key, field]) => (
                        <li key={key} className="flex items-center justify-between gap-3">
                          <span className={`text-[13px] capitalize ${(field?.confidence ?? 1) < 0.7 ? "font-medium text-[var(--amber)]" : ""}`}>
                            {key}: {String(field?.value ?? "unclear")}
                          </span>
                          <ConfidenceBar value={field?.confidence ?? 0} />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-4">
                  <SecondaryButton
                    disabled={pending}
                    onClick={() =>
                      run("/api/quotes", {
                        method: "PATCH",
                        body: { id: quote.id, recommendToCustomer: !quote.recommendToCustomer },
                        successMessage: quote.recommendToCustomer ? "Removed from proposal" : "Marked for proposal",
                      })
                    }
                  >
                    {quote.recommendToCustomer ? "Remove recommendation" : "Recommend to customer"}
                  </SecondaryButton>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <Toast message={toast} />
    </AppShell>
  );
}
