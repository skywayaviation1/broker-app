"use client";

import Link from "next/link";
import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { EmptyState, LoadingState } from "@/components/EmptyState";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { formatRoute, tripStageLabel } from "@/lib/format";

const stages = ["new", "contacted", "qualifying", "sourcing", "proposal", "negotiation", "won"];

export default function PipelinePage() {
  const { loading, trips, getCustomer, getBroker } = useWorkspace();

  if (loading) {
    return (
      <AppShell title="Sales pipeline">
        <LoadingState />
      </AppShell>
    );
  }

  const hasTrips = trips.length > 0;

  return (
    <AppShell
      title="Sales pipeline"
      subtitle="Every intake source lands as the same live TripRequest record."
    >
      {!hasTrips ? (
        <div className="surface rounded-xl">
          <EmptyState
            title="Pipeline is empty"
            body="New requests from email, website, portal, or API will appear here automatically."
          />
        </div>
      ) : (
        <div className="fade-in scroll-thin flex gap-3 overflow-x-auto pb-2">
          {stages.map((stage) => {
            const cards = trips.filter((trip) => trip.pipelineStage === stage);
            return (
              <div key={stage} className="surface flex w-[260px] shrink-0 flex-col rounded-xl">
                <div className="flex items-center justify-between border-b border-[var(--line)] px-3 py-2.5">
                  <p className="text-[13px] font-semibold text-[var(--ink)]">{tripStageLabel(stage)}</p>
                  <span className="text-[11px] tabular-nums text-[var(--slate)]">{cards.length}</span>
                </div>
                <ul className="min-h-[320px] space-y-2 p-2">
                  {cards.map((trip) => {
                    const customer = getCustomer(trip.accountId);
                    const broker = getBroker(trip.assignedBrokerId);
                    return (
                      <li key={trip.id}>
                        <Link
                          href={`/trips/${trip.id}`}
                          className="block rounded-lg border border-[var(--line-soft)] bg-white p-3 transition-colors hover:border-[var(--sky)]/40 hover:bg-[var(--sky-soft)]/30"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-[13px] font-medium text-[var(--ink)]">{formatRoute(trip)}</p>
                            <Badge tone="sky">#{trip.displayId}</Badge>
                          </div>
                          <p className="mt-1 text-[12px] text-[var(--slate)]">{customer?.name}</p>
                          <p className="mt-1 text-[12px] text-[var(--ink-soft)]">
                            {trip.legs[0]?.departureDate} · {trip.legs[0]?.passengerCount || "?"} pax
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1">
                            {trip.needsApproval && <Badge tone="amber">Needs approval</Badge>}
                            {trip.source && <Badge>{trip.source.replaceAll("_", " ")}</Badge>}
                            {broker && <Badge>{broker.name.split(" ")[0]}</Badge>}
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
