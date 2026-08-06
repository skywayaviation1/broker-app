"use client";

import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { EmptyState, LoadingState } from "@/components/EmptyState";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { money } from "@/lib/format";

export default function FinancePage() {
  const { loading, payments, bookings } = useWorkspace();
  if (loading) return <AppShell title="Finance & reconciliation"><LoadingState /></AppShell>;
  const receivables = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const payables = bookings.reduce((sum, booking) => sum + booking.operatorPayable, 0);
  return (
    <AppShell title="Finance & reconciliation" subtitle="Live receipts, payables, commissions, and accounting sync.">
      <div className="fade-in space-y-4">
        <section className="grid gap-3 sm:grid-cols-3">
          <Metric label="Customer payments" value={money(receivables)} />
          <Metric label="Operator payables" value={money(payables)} />
          <Metric label="Bookings" value={String(bookings.length)} />
        </section>
        {payments.length === 0 && bookings.length === 0 ? (
          <div className="surface rounded-xl"><EmptyState title="No financial activity" body="Payments and payables appear after checkout and operator confirmation." /></div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            <section className="surface overflow-hidden rounded-xl">
              <header className="border-b border-[var(--line)] px-5 py-4"><h2 className="font-display text-lg font-semibold">Customer payments</h2></header>
              <table className="w-full text-left text-sm"><thead className="bg-[var(--paper)] text-[11px] uppercase tracking-[.08em] text-[var(--slate)]"><tr><th className="px-4 py-2">Customer</th><th className="px-4 py-2">Amount</th><th className="px-4 py-2">Status</th></tr></thead>
                <tbody>{payments.map((payment) => <tr key={payment.id} className="border-t border-[var(--line-soft)]"><td className="px-4 py-3">{payment.customerName}</td><td className="px-4 py-3 tabular-nums">{money(payment.amount)}</td><td className="px-4 py-3"><Badge>{payment.status}</Badge></td></tr>)}</tbody></table>
            </section>
            <section className="surface overflow-hidden rounded-xl">
              <header className="border-b border-[var(--line)] px-5 py-4"><h2 className="font-display text-lg font-semibold">Operator payables</h2></header>
              <table className="w-full text-left text-sm"><thead className="bg-[var(--paper)] text-[11px] uppercase tracking-[.08em] text-[var(--slate)]"><tr><th className="px-4 py-2">Operator</th><th className="px-4 py-2">Payable</th><th className="px-4 py-2">Status</th></tr></thead>
                <tbody>{bookings.map((booking) => <tr key={booking.id} className="border-t border-[var(--line-soft)]"><td className="px-4 py-3">{booking.operator || "—"}</td><td className="px-4 py-3 tabular-nums">{money(booking.operatorPayable)}</td><td className="px-4 py-3"><Badge>{booking.status}</Badge></td></tr>)}</tbody></table>
            </section>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function Metric({ label, value }) {
  return <article className="surface rounded-xl p-5"><p className="text-[12px] text-[var(--slate)]">{label}</p><p className="font-display mt-2 text-2xl font-semibold">{value}</p></article>;
}
