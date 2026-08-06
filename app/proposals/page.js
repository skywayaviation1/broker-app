"use client";

import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { EmptyState, LoadingState } from "@/components/EmptyState";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { money } from "@/lib/format";

export default function ProposalsPage() {
  const { loading, proposals } = useWorkspace();
  if (loading) return <AppShell title="Retail proposals"><LoadingState /></AppShell>;
  return (
    <AppShell title="Retail proposals" subtitle="Live branded proposals created from approved supplier options.">
      {proposals.length === 0 ? (
        <div className="surface rounded-xl"><EmptyState title="No proposals yet" body="Once quotes are approved, create retail proposals for customer review and checkout." /></div>
      ) : (
        <div className="fade-in grid gap-3 md:grid-cols-2">
          {proposals.map((proposal) => (
            <article key={proposal.id} className="surface rounded-xl p-5">
              <div className="flex justify-between gap-2"><h2 className="font-display text-lg font-semibold">{proposal.title}</h2><Badge>{proposal.status}</Badge></div>
              <p className="mt-1 text-sm text-[var(--slate)]">{proposal.customerName}</p>
              <p className="mt-4 text-2xl font-semibold tabular-nums">{money(proposal.retailTotal)}</p>
              <p className="text-sm text-[var(--emerald)]">GP {money(proposal.grossProfit)}</p>
            </article>
          ))}
        </div>
      )}
    </AppShell>
  );
}
