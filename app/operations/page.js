"use client";

import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { EmptyState, LoadingState } from "@/components/EmptyState";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { money } from "@/lib/format";

export default function OperationsPage() {
  const { loading, bookings } = useWorkspace();
  if (loading) return <AppShell title="Booked trip operations"><LoadingState /></AppShell>;
  return (
    <AppShell title="Booked trip operations" subtitle="Live passenger readiness, vendors, flight status, and recovery.">
      {bookings.length === 0 ? (
        <div className="surface rounded-xl"><EmptyState title="No booked trips" body="Confirmed bookings will appear here after proposal acceptance, contract, and payment." /></div>
      ) : (
        <div className="fade-in grid gap-3 md:grid-cols-2">
          {bookings.map((booking) => (
            <article key={booking.id} className="surface rounded-xl p-5">
              <div className="flex justify-between gap-2"><h2 className="font-display text-lg font-semibold">{booking.route}</h2><Badge tone={booking.status === "attention" ? "amber" : "emerald"}>{booking.status}</Badge></div>
              <p className="mt-1 text-sm text-[var(--slate)]">{booking.customer}</p>
              <p className="mt-3 text-sm">{new Date(booking.departure).toLocaleString()}</p>
              <p className="mt-2 text-sm text-[var(--ink-soft)]">{booking.aircraft} · {booking.tail}</p>
              <p className="mt-4 text-sm">Customer paid {money(booking.customerPaid)} · Operator payable {money(booking.operatorPayable)}</p>
            </article>
          ))}
        </div>
      )}
    </AppShell>
  );
}
