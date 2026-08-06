"use client";

import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { customers, contacts, getBroker, trips, money } from "@/lib/data";

export default function CustomersPage() {
  return (
    <AppShell
      title="Customer CRM"
      subtitle="Matching uses email, domain, signatures, relationships, and aliases — not email alone."
    >
      <div className="fade-in grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {customers.map((c) => {
          const broker = getBroker(c.ownerBrokerId);
          const people = contacts.filter((p) => p.accountId === c.id);
          const openTrips = trips.filter(
            (t) => t.accountId === c.id && !["completed", "cancelled", "lost"].includes(t.status)
          );

          return (
            <article key={c.id} className="surface rounded-xl p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-semibold">{c.name}</h2>
                  <p className="text-sm text-[var(--slate)]">{c.company || "Individual"}</p>
                </div>
                <Badge
                  tone={c.tier === "vip" ? "amber" : c.tier === "corporate" ? "sky" : "neutral"}
                >
                  {c.tier}
                </Badge>
              </div>

              <dl className="mt-4 space-y-1.5 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--slate)]">Owner</dt>
                  <dd className="font-medium">{broker?.name}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--slate)]">Domain</dt>
                  <dd className="font-mono text-[12px]">{c.domain || "—"}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--slate)]">Annual spend</dt>
                  <dd className="tabular-nums font-medium">
                    {c.annualSpend ? money(c.annualSpend) : "New"}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--slate)]">Open trips</dt>
                  <dd className="font-medium">{openTrips.length}</dd>
                </div>
              </dl>

              <div className="mt-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--slate)]">
                  Contacts
                </p>
                <ul className="mt-2 space-y-1.5">
                  {people.map((p) => (
                    <li key={p.id} className="flex items-center justify-between text-[13px]">
                      <span>
                        {p.name}
                        <span className="text-[var(--slate)]"> · {p.role.replaceAll("_", " ")}</span>
                      </span>
                      {p.isPrimary && <Badge>Primary</Badge>}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </AppShell>
  );
}
