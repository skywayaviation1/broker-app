"use client";

import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, CircleDollarSign, Plus } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { EmptyState, LoadingState } from "@/components/EmptyState";
import { Modal, Field, SelectField, PrimaryButton, SecondaryButton } from "@/components/Modal";
import { useAction, Toast } from "@/components/useAction";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { formatRoute, money } from "@/lib/format";

export default function FinancePage() {
  const { loading, payments, bookings, trips } = useWorkspace();
  const { run, pending, toast, error } = useAction();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ tripId: "", amount: "", method: "wire", status: "received" });

  const received = payments.filter((payment) => payment.status === "received").reduce((sum, p) => sum + p.amount, 0);
  const scheduled = payments.filter((payment) => payment.status === "scheduled").reduce((sum, p) => sum + p.amount, 0);
  const payables = bookings.reduce((sum, booking) => sum + booking.operatorPayable, 0);
  const grossProfit = bookings.reduce((sum, b) => sum + b.customerPaid - b.operatorPayable, 0);

  async function createPayment(event) {
    event.preventDefault();
    const result = await run("/api/payments", {
      body: {
        tripId: form.tripId,
        amount: Number(form.amount),
        method: form.method,
        status: form.status,
      },
      successMessage: "Payment recorded",
    });
    if (result.ok) {
      setOpen(false);
      setForm({ tripId: "", amount: "", method: "wire", status: "received" });
    }
  }

  if (loading) {
    return (
      <AppShell title="Finance & reconciliation">
        <LoadingState />
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Finance & reconciliation"
      subtitle="Customer receipts, operator payables, commissions, and accounting sync."
      actions={
        <PrimaryButton onClick={() => setOpen(true)} disabled={trips.length === 0}>
          <span className="inline-flex items-center gap-1.5">
            <Plus className="h-4 w-4" />
            Record payment
          </span>
        </PrimaryButton>
      }
    >
      <div className="fade-in space-y-4">
        <section className="grid gap-3 sm:grid-cols-4">
          <Metric icon={ArrowDownLeft} label="Received" value={money(received)} />
          <Metric icon={ArrowDownLeft} label="Scheduled" value={money(scheduled)} />
          <Metric icon={ArrowUpRight} label="Operator payables" value={money(payables)} />
          <Metric icon={CircleDollarSign} label="Booked gross profit" value={money(grossProfit)} positive />
        </section>

        {payments.length === 0 && bookings.length === 0 ? (
          <div className="surface rounded-xl">
            <EmptyState
              title="No financial activity"
              body={
                trips.length === 0
                  ? "Create a trip first, then record customer payments and track operator payables here."
                  : "Record a customer payment to start tracking receipts and reconciliation."
              }
              actionLabel={trips.length ? "Record payment" : undefined}
              onAction={trips.length ? () => setOpen(true) : undefined}
            />
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            <section className="surface overflow-hidden rounded-xl">
              <header className="border-b border-[var(--line)] px-5 py-4">
                <h2 className="font-display text-lg font-semibold">Customer payments</h2>
                <p className="text-[12px] text-[var(--slate)]">Wire, ACH, card, and check receipts</p>
              </header>
              {payments.length === 0 ? (
                <p className="p-5 text-sm text-[var(--slate)]">No payments recorded yet.</p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead className="bg-[var(--paper)] text-[11px] uppercase tracking-[.08em] text-[var(--slate)]">
                    <tr>
                      <th className="px-4 py-2">Customer</th>
                      <th className="px-4 py-2">Method</th>
                      <th className="px-4 py-2">Amount</th>
                      <th className="px-4 py-2">Status</th>
                      <th className="px-4 py-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((payment) => (
                      <tr key={payment.id} className="border-t border-[var(--line-soft)]">
                        <td className="px-4 py-3 font-medium">{payment.customerName}</td>
                        <td className="px-4 py-3 uppercase">{payment.method}</td>
                        <td className="px-4 py-3 font-medium tabular-nums">{money(payment.amount)}</td>
                        <td className="px-4 py-3">
                          <Badge tone={payment.status === "received" ? "emerald" : "amber"}>{payment.status}</Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {payment.status !== "received" ? (
                            <button
                              type="button"
                              disabled={pending}
                              onClick={() =>
                                run("/api/payments", {
                                  method: "PATCH",
                                  body: { id: payment.id, status: "received" },
                                  successMessage: "Payment marked received",
                                })
                              }
                              className="text-[12px] font-medium text-[var(--sky-deep)]"
                            >
                              Mark received
                            </button>
                          ) : payment.reconciled ? (
                            <Badge tone="emerald">Reconciled</Badge>
                          ) : (
                            <button
                              type="button"
                              disabled={pending}
                              onClick={() =>
                                run("/api/payments", {
                                  method: "PATCH",
                                  body: { id: payment.id, reconciled: true },
                                  successMessage: "Payment reconciled",
                                })
                              }
                              className="text-[12px] font-medium text-[var(--sky-deep)]"
                            >
                              Reconcile
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>

            <section className="surface overflow-hidden rounded-xl">
              <header className="border-b border-[var(--line)] px-5 py-4">
                <h2 className="font-display text-lg font-semibold">Operator payables</h2>
                <p className="text-[12px] text-[var(--slate)]">Released after trip completion and invoice match</p>
              </header>
              {bookings.length === 0 ? (
                <p className="p-5 text-sm text-[var(--slate)]">No bookings yet.</p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead className="bg-[var(--paper)] text-[11px] uppercase tracking-[.08em] text-[var(--slate)]">
                    <tr>
                      <th className="px-4 py-2">Operator</th>
                      <th className="px-4 py-2">Payable</th>
                      <th className="px-4 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.id} className="border-t border-[var(--line-soft)]">
                        <td className="px-4 py-3">
                          <p className="font-medium">{booking.operator || "—"}</p>
                          <p className="text-[11px] text-[var(--slate)]">{booking.route}</p>
                        </td>
                        <td className="px-4 py-3 font-medium tabular-nums">{money(booking.operatorPayable)}</td>
                        <td className="px-4 py-3">
                          <Badge tone={booking.status === "completed" ? "emerald" : "sky"}>
                            {booking.status === "completed" ? "due" : "scheduled"}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </div>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Record payment"
        footer={
          <>
            <SecondaryButton type="button" onClick={() => setOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" form="payment-form" disabled={pending}>
              {pending ? "Saving…" : "Record payment"}
            </PrimaryButton>
          </>
        }
      >
        <form id="payment-form" onSubmit={createPayment} className="space-y-3">
          <SelectField label="Trip" required value={form.tripId} onChange={(event) => setForm({ ...form, tripId: event.target.value })}>
            <option value="">Select trip</option>
            {trips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.displayId} · {formatRoute(trip)}
              </option>
            ))}
          </SelectField>
          <Field
            label="Amount (USD)"
            type="number"
            min="1"
            step="0.01"
            required
            value={form.amount}
            onChange={(event) => setForm({ ...form, amount: event.target.value })}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <SelectField label="Method" value={form.method} onChange={(event) => setForm({ ...form, method: event.target.value })}>
              <option value="wire">Wire</option>
              <option value="ach">ACH</option>
              <option value="card">Card</option>
              <option value="check">Check</option>
            </SelectField>
            <SelectField label="Status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
              <option value="received">Received</option>
              <option value="scheduled">Scheduled</option>
            </SelectField>
          </div>
          {error && <p className="text-sm text-[var(--rose)]">{error}</p>}
        </form>
      </Modal>

      <Toast message={toast} />
    </AppShell>
  );
}

function Metric({ icon: Icon, label, value, positive }) {
  return (
    <article className="surface rounded-xl p-4">
      <div className="flex items-center gap-2 text-[var(--slate)]">
        <Icon className={`h-4 w-4 ${positive ? "text-[var(--emerald)]" : ""}`} />
        <p className="text-[12px] font-medium">{label}</p>
      </div>
      <p className="font-display mt-2 text-xl font-semibold">{value}</p>
    </article>
  );
}
