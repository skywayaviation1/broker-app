"use client";

import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { EmptyState, LoadingState } from "@/components/EmptyState";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { latestQuoteVersion, money } from "@/lib/format";

export default function SourcingPage() {
  const { loading, supplierRfqs, quotes, refresh } = useWorkspace();
  if (loading) return <AppShell title="Supplier sourcing"><LoadingState /></AppShell>;

  async function sendDraft(id) {
    // Minimal live update via workspace refresh after future RFQ PATCH; for now local audit via noop.
    await refresh();
  }

  return (
    <AppShell title="Supplier sourcing" subtitle="Live operator outreach and normalized quote comparison.">
      {supplierRfqs.length === 0 && quotes.length === 0 ? (
        <div className="surface rounded-xl"><EmptyState title="No sourcing activity" body="Create RFQs against open trips or wait for operator quote emails to arrive." /></div>
      ) : (
        <div className="fade-in space-y-4">
          <section className="surface overflow-hidden rounded-xl">
            <header className="border-b border-[var(--line)] px-5 py-4"><h2 className="font-display text-lg font-semibold">Operator RFQs</h2></header>
            {supplierRfqs.length === 0 ? <p className="p-5 text-sm text-[var(--slate)]">No RFQs yet.</p> : (
              <table className="w-full text-left text-sm">
                <thead className="bg-[var(--paper)] text-[11px] uppercase tracking-[.08em] text-[var(--slate)]"><tr><th className="px-4 py-2">Operator</th><th className="px-4 py-2">Route</th><th className="px-4 py-2">Status</th></tr></thead>
                <tbody>{supplierRfqs.map((rfq) => <tr key={rfq.id} className="border-t border-[var(--line-soft)]"><td className="px-4 py-3">{rfq.operator}</td><td className="px-4 py-3">{rfq.route}</td><td className="px-4 py-3"><Badge>{rfq.status}</Badge></td></tr>)}</tbody>
              </table>
            )}
          </section>
          <section className="surface overflow-hidden rounded-xl">
            <header className="border-b border-[var(--line)] px-5 py-4"><h2 className="font-display text-lg font-semibold">Normalized cost comparison</h2></header>
            {quotes.length === 0 ? <p className="p-5 text-sm text-[var(--slate)]">No quotes yet.</p> : (
              <table className="w-full text-left text-sm">
                <thead className="bg-[var(--paper)] text-[11px] uppercase tracking-[.08em] text-[var(--slate)]"><tr><th className="px-4 py-3">Aircraft</th><th className="px-4 py-3">Operator</th><th className="px-4 py-3">Cost</th><th className="px-4 py-3">Version</th></tr></thead>
                <tbody>{quotes.map((quote) => { const version = latestQuoteVersion(quote); return <tr key={quote.id} className="border-t border-[var(--line-soft)]"><td className="px-4 py-3 font-semibold">{quote.aircraftType}</td><td className="px-4 py-3">{quote.supplierName}</td><td className="px-4 py-3 tabular-nums">{money(version.operatorCost)}</td><td className="px-4 py-3">v{version.version}</td></tr>; })}</tbody>
              </table>
            )}
          </section>
        </div>
      )}
    </AppShell>
  );
}
