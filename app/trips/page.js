"use client";

import { useState } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { Badge, ConfidenceBar } from "@/components/ui";
import { EmptyState, LoadingState } from "@/components/EmptyState";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { formatRoute, latestQuoteVersion, money } from "@/lib/format";

export default function TripsPage() {
  const { loading, trips, customers, brokers, refresh, getCustomer, getBroker, getQuotesForTrip } = useWorkspace();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    accountId: "",
    origin: "",
    destination: "",
    departureDate: "",
    passengers: 2,
    notes: "",
  });
  const [saving, setSaving] = useState(false);

  async function createTrip(event) {
    event.preventDefault();
    setSaving(true);
    await fetch("/api/trips", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...form,
        passengers: Number(form.passengers),
      }),
    });
    setSaving(false);
    setOpen(false);
    await refresh();
  }

  if (loading) {
    return (
      <AppShell title="Trips">
        <LoadingState />
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Trips"
      subtitle="Live trip records created from email, portal, API, or manual entry."
      actions={
        <button
          onClick={() => setOpen(true)}
          disabled={customers.length === 0}
          className="rounded-md bg-[var(--ink)] px-3 py-2 text-sm font-medium text-white disabled:opacity-40"
        >
          New trip
        </button>
      }
    >
      {trips.length === 0 ? (
        <div className="surface rounded-xl">
          <EmptyState
            title="No trips yet"
            body={customers.length === 0 ? "Create a customer first, then add a trip — or let intake create both from a real request." : "Create a trip manually or wait for inbox/portal intake."}
            actionLabel={customers.length ? "Create trip" : undefined}
            onAction={customers.length ? () => setOpen(true) : undefined}
          />
        </div>
      ) : (
        <div className="surface fade-in overflow-hidden rounded-xl">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--line)] bg-[var(--paper)] text-[11px] uppercase tracking-[0.08em] text-[var(--slate)]">
              <tr>
                <th className="px-4 py-3 font-semibold">Trip</th>
                <th className="px-4 py-3 font-semibold">Route</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Broker</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Quotes</th>
                <th className="px-4 py-3 font-semibold">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {trips.map((trip) => {
                const customer = getCustomer(trip.accountId);
                const broker = getBroker(trip.assignedBrokerId);
                const qs = getQuotesForTrip(trip.id);
                const lowest = qs.length ? Math.min(...qs.map((q) => latestQuoteVersion(q).operatorCost)) : null;
                return (
                  <tr key={trip.id} className="border-b border-[var(--line-soft)] hover:bg-[var(--paper)]/80">
                    <td className="px-4 py-3">
                      <Link href={`/trips/${trip.id}`} className="font-semibold text-[var(--sky-deep)] hover:underline">
                        {trip.displayId}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-medium">{formatRoute(trip)}</td>
                    <td className="px-4 py-3">{customer?.name || "—"}</td>
                    <td className="px-4 py-3 text-[var(--ink-soft)]">{broker?.name || "—"}</td>
                    <td className="px-4 py-3">
                      <Badge tone={trip.status === "draft" ? "amber" : "sky"}>{trip.status.replaceAll("_", " ")}</Badge>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[var(--ink-soft)]">
                      {qs.length ? `${qs.length} · from ${money(lowest)}` : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <ConfidenceBar value={trip.confidence} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <form onSubmit={createTrip} className="surface w-full max-w-lg rounded-xl p-5 shadow-xl">
            <h2 className="font-display text-xl font-semibold">New trip</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="sm:col-span-2 block text-sm">
                <span className="mb-1 block text-[12px] text-[var(--slate)]">Customer</span>
                <select required className="w-full rounded-md border border-[var(--line)] px-3 py-2" value={form.accountId} onChange={(e) => setForm({ ...form, accountId: e.target.value })}>
                  <option value="">Select customer</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>{customer.name}</option>
                  ))}
                </select>
              </label>
              <Field label="Origin" value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value })} required />
              <Field label="Destination" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} required />
              <Field label="Departure date" type="date" value={form.departureDate} onChange={(e) => setForm({ ...form, departureDate: e.target.value })} required />
              <Field label="Passengers" type="number" min="1" value={form.passengers} onChange={(e) => setForm({ ...form, passengers: e.target.value })} required />
              <label className="sm:col-span-2 block text-sm">
                <span className="mb-1 block text-[12px] text-[var(--slate)]">Notes</span>
                <textarea className="w-full rounded-md border border-[var(--line)] px-3 py-2" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setOpen(false)} className="rounded-md border border-[var(--line)] px-3 py-2 text-sm">Cancel</button>
              <button disabled={saving} className="rounded-md bg-[var(--ink)] px-3 py-2 text-sm text-white">{saving ? "Saving…" : "Create trip"}</button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}

function Field({ label, ...props }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-[12px] text-[var(--slate)]">{label}</span>
      <input className="w-full rounded-md border border-[var(--line)] px-3 py-2" {...props} />
    </label>
  );
}
