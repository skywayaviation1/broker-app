"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { EmptyState, LoadingState } from "@/components/EmptyState";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { money } from "@/lib/format";

export default function CustomersPage() {
  const { loading, customers, contacts, trips, brokers, refresh, getBroker } = useWorkspace();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", company: "", phone: "", tier: "standard" });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  async function createCustomer(event) {
    event.preventDefault();
    setSaving(true);
    const response = await fetch("/api/customers", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!response.ok) {
      setToast("Could not create customer");
      return;
    }
    setOpen(false);
    setForm({ name: "", email: "", company: "", phone: "", tier: "standard" });
    await refresh();
    setToast("Customer created");
  }

  if (loading) {
    return (
      <AppShell title="Customers">
        <LoadingState />
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Customer CRM"
      subtitle="Live customer accounts. No demo contacts are preloaded."
      actions={
        <button onClick={() => setOpen(true)} className="rounded-md bg-[var(--ink)] px-3 py-2 text-sm font-medium text-white">
          New customer
        </button>
      }
    >
      {customers.length === 0 ? (
        <div className="surface rounded-xl">
          <EmptyState
            title="No customers yet"
            body="Create a customer manually, or let intake create one automatically from email, portal, or API submissions."
            actionLabel="Create customer"
            onAction={() => setOpen(true)}
          />
        </div>
      ) : (
        <div className="fade-in grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {customers.map((customer) => {
            const people = contacts.filter((contact) => contact.accountId === customer.id);
            const openTrips = trips.filter(
              (trip) => trip.accountId === customer.id && !["completed", "cancelled", "lost"].includes(trip.status)
            );
            return (
              <article key={customer.id} className="surface rounded-xl p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-semibold">{customer.name}</h2>
                    <p className="text-sm text-[var(--slate)]">{customer.company || "Individual"}</p>
                  </div>
                  <Badge tone={customer.tier === "vip" ? "amber" : customer.tier === "corporate" ? "sky" : "neutral"}>
                    {customer.tier}
                  </Badge>
                </div>
                <dl className="mt-4 space-y-1.5 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--slate)]">Owner</dt>
                    <dd className="font-medium">{getBroker(customer.ownerBrokerId)?.name || "Unassigned"}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--slate)]">Domain</dt>
                    <dd className="font-mono text-[12px]">{customer.domain || "—"}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--slate)]">Annual spend</dt>
                    <dd className="tabular-nums font-medium">{customer.annualSpend ? money(customer.annualSpend) : "New"}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--slate)]">Open trips</dt>
                    <dd className="font-medium">{openTrips.length}</dd>
                  </div>
                </dl>
                <div className="mt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--slate)]">Contacts</p>
                  <ul className="mt-2 space-y-1.5">
                    {people.map((person) => (
                      <li key={person.id} className="flex items-center justify-between text-[13px]">
                        <span>
                          {person.name}
                          <span className="text-[var(--slate)]"> · {(person.role || "").replaceAll("_", " ")}</span>
                        </span>
                        {person.isPrimary && <Badge>Primary</Badge>}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <form onSubmit={createCustomer} className="surface w-full max-w-md rounded-xl p-5 shadow-xl">
            <h2 className="font-display text-xl font-semibold">New customer</h2>
            <div className="mt-4 space-y-3">
              <Field label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <Field label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <Field label="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
              <Field label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <label className="block text-sm">
                <span className="mb-1 block text-[12px] text-[var(--slate)]">Tier</span>
                <select className="w-full rounded-md border border-[var(--line)] px-3 py-2" value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value })}>
                  <option value="standard">Standard</option>
                  <option value="vip">VIP</option>
                  <option value="corporate">Corporate</option>
                </select>
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setOpen(false)} className="rounded-md border border-[var(--line)] px-3 py-2 text-sm">Cancel</button>
              <button disabled={saving} className="rounded-md bg-[var(--ink)] px-3 py-2 text-sm text-white">{saving ? "Saving…" : "Create"}</button>
            </div>
          </form>
        </div>
      )}
      {toast && <div className="fixed bottom-5 right-5 rounded-lg bg-[var(--ink)] px-4 py-2.5 text-sm text-white">{toast}</div>}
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
