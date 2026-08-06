"use client";

import Link from "next/link";
import AppShell from "@/components/AppShell";
import { Badge, ConfidenceBar } from "@/components/ui";
import {
  trips,
  getCustomer,
  getBroker,
  formatRoute,
  getQuotesForTrip,
  latestQuoteVersion,
  money,
} from "@/lib/data";

export default function TripsPage() {
  return (
    <AppShell
      title="Trips"
      subtitle="Draft trips are created automatically from classified retail requests."
    >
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
              const lowest = qs.length
                ? Math.min(...qs.map((q) => latestQuoteVersion(q).operatorCost))
                : null;
              return (
                <tr key={trip.id} className="border-b border-[var(--line-soft)] hover:bg-[var(--paper)]/80">
                  <td className="px-4 py-3">
                    <Link href={`/trips/${trip.id}`} className="font-semibold text-[var(--sky-deep)] hover:underline">
                      {trip.displayId}
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-medium">{formatRoute(trip)}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5">
                      {customer?.name}
                      {customer?.tier === "vip" && <Badge tone="amber">VIP</Badge>}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[var(--ink-soft)]">{broker?.name}</td>
                  <td className="px-4 py-3">
                    <Badge tone={trip.status === "draft" ? "amber" : "sky"}>
                      {trip.status.replaceAll("_", " ")}
                    </Badge>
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
    </AppShell>
  );
}
