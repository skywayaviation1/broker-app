"use client";

import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, CircleDollarSign } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { payments, bookings } from "@/lib/system-data";
import { money } from "@/lib/data";

export default function FinancePage() {
  const [notice, setNotice] = useState("");
  const receivables = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const payables = bookings.reduce((sum, booking) => sum + booking.operatorPayable, 0);
  const grossProfit = bookings.reduce((sum, booking) => sum + booking.customerPaid - booking.operatorPayable, 0);

  function act(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2500);
  }

  return (
    <AppShell title="Finance & reconciliation" subtitle="Customer receipts, operator payables, commissions, and accounting sync.">
      <div className="fade-in space-y-4">
        <section className="grid gap-3 sm:grid-cols-3">
          <Metric icon={ArrowDownLeft} label="Customer payments" value={money(receivables)} detail="Received + scheduled" />
          <Metric icon={ArrowUpRight} label="Operator payables" value={money(payables)} detail="Post-flight schedule" />
          <Metric icon={CircleDollarSign} label="Booked gross profit" value={money(grossProfit)} detail="Before commissions" positive />
        </section>

        <div className="grid gap-4 xl:grid-cols-2">
          <section className="surface overflow-hidden rounded-xl">
            <header className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
              <div><h2 className="font-display text-lg font-semibold">Customer payments</h2><p className="text-[12px] text-[var(--slate)]">Wire, ACH, and card checkout</p></div>
              <button onClick={() => act("Payment link created")} className="rounded-md border border-[var(--line)] px-3 py-2 text-sm">New payment link</button>
            </header>
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--paper)] text-[11px] uppercase tracking-[.08em] text-[var(--slate)]"><tr><th className="px-4 py-2">Customer</th><th className="px-4 py-2">Method</th><th className="px-4 py-2">Amount</th><th className="px-4 py-2">Status</th></tr></thead>
              <tbody>
                {payments.map((payment) => <tr key={payment.id} className="border-t border-[var(--line-soft)]"><td className="px-4 py-3"><p className="font-medium">{payment.customer}</p><p className="text-[11px] text-[var(--slate)]">Trip {payment.tripId.replace("trip_", "")}</p></td><td className="px-4 py-3 uppercase">{payment.method}</td><td className="px-4 py-3 font-medium tabular-nums">{money(payment.amount)}</td><td className="px-4 py-3"><Badge tone={payment.status === "received" ? "emerald" : "amber"}>{payment.status}</Badge></td></tr>)}
              </tbody>
            </table>
          </section>

          <section className="surface overflow-hidden rounded-xl">
            <header className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
              <div><h2 className="font-display text-lg font-semibold">Operator payables</h2><p className="text-[12px] text-[var(--slate)]">Release only after trip completion and invoice match</p></div>
              <button onClick={() => act("Payables exported to QuickBooks")} className="rounded-md border border-[var(--line)] px-3 py-2 text-sm">Sync accounting</button>
            </header>
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--paper)] text-[11px] uppercase tracking-[.08em] text-[var(--slate)]"><tr><th className="px-4 py-2">Operator</th><th className="px-4 py-2">Payable</th><th className="px-4 py-2">Commission</th><th className="px-4 py-2">Status</th></tr></thead>
              <tbody>
                {bookings.map((booking) => <tr key={booking.id} className="border-t border-[var(--line-soft)]"><td className="px-4 py-3"><p className="font-medium">{booking.operator}</p><p className="text-[11px] text-[var(--slate)]">Trip {booking.tripId.replace("trip_", "")}</p></td><td className="px-4 py-3 font-medium tabular-nums">{money(booking.operatorPayable)}</td><td className="px-4 py-3 tabular-nums">{money(booking.commission)}</td><td className="px-4 py-3"><Badge tone={booking.status === "confirmed" ? "sky" : "amber"}>{booking.status === "confirmed" ? "scheduled" : "hold"}</Badge></td></tr>)}
              </tbody>
            </table>
          </section>
        </div>

        <section className="surface rounded-xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="font-display text-lg font-semibold">Reconciliation controls</h2><p className="text-sm text-[var(--slate)]">Three-way match: customer checkout, signed contract, and operator invoice.</p></div>
            <Badge tone="emerald"><CheckCircle2 className="mr-1 h-3 w-3" />Trip 18485 reconciled</Badge>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Check label="Customer receipt" value="$42,800 wire" />
            <Check label="Contract value" value="$42,800 signed" />
            <Check label="Operator payable" value="$36,100 confirmed" />
          </div>
        </section>
      </div>
      {notice && <div className="fixed bottom-5 right-5 rounded-lg bg-[var(--ink)] px-4 py-3 text-sm text-white shadow-xl">{notice}</div>}
    </AppShell>
  );
}

function Metric({ icon: Icon, label, value, detail, positive }) {
  return <article className="surface rounded-xl p-5"><div className="flex items-center gap-2 text-[var(--slate)]"><Icon className={`h-4 w-4 ${positive ? "text-[var(--emerald)]" : ""}`} /><p className="text-[12px] font-medium">{label}</p></div><p className="font-display mt-3 text-2xl font-semibold">{value}</p><p className="mt-1 text-[12px] text-[var(--slate)]">{detail}</p></article>;
}
function Check({ label, value }) {
  return <div className="rounded-lg bg-[var(--emerald-soft)] p-4"><p className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--emerald)]"><CheckCircle2 className="h-4 w-4" />{label}</p><p className="mt-2 text-sm font-semibold">{value}</p></div>;
}
