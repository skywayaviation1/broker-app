"use client";

import Link from "next/link";
import { Mail, Plane, Sparkles } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { LoadingState } from "@/components/EmptyState";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { formatRoute, money } from "@/lib/format";

export default function DashboardPage() {
  const { loading, messages, trips, bookings, proposals, counts, getCustomer } = useWorkspace();
  if (loading) {
    return (
      <AppShell title="Overview">
        <LoadingState />
      </AppShell>
    );
  }

  const urgent = messages.filter((message) => message.urgency >= 85).slice(0, 5);
  const openTrips = trips.filter((trip) => !["completed", "cancelled", "lost"].includes(trip.status));

  return (
    <AppShell
      title="Brokerage overview"
      subtitle="Live workspace — empty until real requests, quotes, and bookings arrive."
      actions={
        <Link href="/inbox" className="rounded-md bg-[var(--ink)] px-3 py-2 text-sm font-medium text-white">
          Open AI inbox
        </Link>
      }
    >
      <div className="fade-in space-y-4">
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Open trips" value={String(counts.openPipeline)} detail="Active opportunities" />
          <Metric label="Inbox messages" value={String(counts.messages)} detail="Classified communications" />
          <Metric label="Customers" value={String(counts.customers)} detail="CRM accounts" />
          <Metric label="Bookings" value={String(counts.bookings)} detail="Confirmed trips" />
        </section>

        <div className="grid gap-4 xl:grid-cols-[1.3fr_.7fr]">
          <section className="surface rounded-xl">
            <header className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
              <div>
                <h2 className="font-display text-lg font-semibold">Action center</h2>
                <p className="text-[12px] text-[var(--slate)]">High-urgency items needing broker review</p>
              </div>
              <Sparkles className="h-4 w-4 text-[var(--sky)]" />
            </header>
            {urgent.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-[var(--slate)]">
                No urgent items. New retail requests and operator quotes will appear here.
              </div>
            ) : (
              <ul>
                {urgent.map((message) => (
                  <li key={message.id} className="border-b border-[var(--line-soft)] last:border-0">
                    <Link href="/inbox" className="flex items-start gap-3 px-5 py-3 hover:bg-[var(--paper)]">
                      <span className="mt-0.5 rounded-md bg-[var(--rose-soft)] p-2 text-[var(--rose)]">
                        <Mail className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{message.subject}</span>
                        <span className="mt-0.5 block text-[12px] text-[var(--slate)]">{message.aiSummary}</span>
                      </span>
                      <Badge tone="rose">{message.urgency}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="surface rounded-xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Upcoming flights</h2>
              <Link href="/operations" className="text-[12px] text-[var(--sky-deep)]">
                Operations
              </Link>
            </div>
            {bookings.length === 0 ? (
              <p className="mt-8 text-center text-sm text-[var(--slate)]">No booked trips yet.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {bookings.slice(0, 4).map((booking) => (
                  <li key={booking.id} className="rounded-lg border border-[var(--line-soft)] p-3">
                    <div className="flex justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">{booking.route}</p>
                        <p className="mt-0.5 text-[12px] text-[var(--slate)]">{booking.customer}</p>
                      </div>
                      <Badge tone={booking.status === "attention" ? "amber" : "emerald"}>{booking.status}</Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="surface rounded-xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Active opportunities</h2>
              <Link href="/pipeline" className="text-[12px] text-[var(--sky-deep)]">
                Pipeline
              </Link>
            </div>
            {openTrips.length === 0 ? (
              <p className="mt-8 text-center text-sm text-[var(--slate)]">
                Pipeline is empty. Submit a request via `/request`, intake API, or email webhook.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--line-soft)]">
                {openTrips.slice(0, 6).map((trip) => (
                  <li key={trip.id} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <p className="text-sm font-semibold">
                        {formatRoute(trip)} · #{trip.displayId}
                      </p>
                      <p className="text-[12px] text-[var(--slate)]">{getCustomer(trip.accountId)?.name}</p>
                    </div>
                    <Badge tone={trip.needsApproval ? "amber" : "sky"}>
                      {trip.needsApproval ? "Approve" : trip.pipelineStage}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="surface rounded-xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Retail proposals</h2>
              <Link href="/proposals" className="text-[12px] text-[var(--sky-deep)]">
                Manage
              </Link>
            </div>
            {proposals.length === 0 ? (
              <p className="mt-8 text-center text-sm text-[var(--slate)]">No proposals created yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--line-soft)]">
                {proposals.slice(0, 6).map((proposal) => (
                  <li key={proposal.id} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <p className="text-sm font-semibold">{proposal.title}</p>
                      <p className="text-[12px] text-[var(--slate)]">
                        {proposal.customerName} · GP {money(proposal.grossProfit)}
                      </p>
                    </div>
                    <Badge tone={proposal.status === "accepted" ? "emerald" : "sky"}>{proposal.status}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}

function Metric({ label, value, detail }) {
  return (
    <article className="surface rounded-xl p-4">
      <p className="text-[12px] font-medium text-[var(--slate)]">{label}</p>
      <p className="font-display mt-2 text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-[12px] text-[var(--slate)]">{detail}</p>
    </article>
  );
}
