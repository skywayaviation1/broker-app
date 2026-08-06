"use client";

import Link from "next/link";
import { AlertTriangle, ArrowUpRight, Clock, Mail, Plane, Sparkles } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { dashboardMetrics, bookings, proposals } from "@/lib/system-data";
import { messages, trips, getCustomer, formatRoute, money } from "@/lib/data";

export default function DashboardPage() {
  const urgent = messages.filter((message) => message.urgency >= 85);

  return (
    <AppShell
      title="Good morning, Jake"
      subtitle="Your brokerage command center · Thursday, August 6"
      actions={
        <Link href="/inbox" className="rounded-md bg-[var(--ink)] px-3 py-2 text-sm font-medium text-white">
          Open AI inbox
        </Link>
      }
    >
      <div className="fade-in space-y-4">
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {dashboardMetrics.map((metric) => (
            <article key={metric.label} className="surface rounded-xl p-4">
              <div className="flex items-start justify-between">
                <p className="text-[12px] font-medium text-[var(--slate)]">{metric.label}</p>
                <span className="text-[11px] font-semibold text-[var(--emerald)]">{metric.trend}</span>
              </div>
              <p className="font-display mt-2 text-2xl font-semibold">{metric.value}</p>
              <p className="mt-1 text-[12px] text-[var(--slate)]">{metric.detail}</p>
            </article>
          ))}
        </section>

        <div className="grid gap-4 xl:grid-cols-[1.3fr_.7fr]">
          <section className="surface rounded-xl">
            <header className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
              <div>
                <h2 className="font-display text-lg font-semibold">Action center</h2>
                <p className="text-[12px] text-[var(--slate)]">AI-ranked work that needs a human decision</p>
              </div>
              <Sparkles className="h-4 w-4 text-[var(--sky)]" />
            </header>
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
              <li>
                <Link href="/operations" className="flex items-start gap-3 px-5 py-3 hover:bg-[var(--paper)]">
                  <span className="mt-0.5 rounded-md bg-[var(--amber-soft)] p-2 text-[var(--amber)]">
                    <AlertTriangle className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">Schedule change · Trip 18479</span>
                    <span className="mt-0.5 block text-[12px] text-[var(--slate)]">
                      Operator changed departure by 45 minutes; customer not yet notified.
                    </span>
                  </span>
                  <Badge tone="amber">Recovery</Badge>
                </Link>
              </li>
            </ul>
          </section>

          <section className="surface rounded-xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Upcoming flights</h2>
              <Link href="/operations" className="text-[12px] text-[var(--sky-deep)]">View all</Link>
            </div>
            <ul className="mt-4 space-y-3">
              {bookings.map((booking) => (
                <li key={booking.id} className="rounded-lg border border-[var(--line-soft)] p-3">
                  <div className="flex justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">{booking.route}</p>
                      <p className="mt-0.5 text-[12px] text-[var(--slate)]">{booking.customer}</p>
                    </div>
                    <Badge tone={booking.status === "attention" ? "amber" : "emerald"}>
                      {booking.status}
                    </Badge>
                  </div>
                  <p className="mt-2 flex items-center gap-1 text-[12px] text-[var(--ink-soft)]">
                    <Clock className="h-3 w-3" />
                    {new Date(booking.departure).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="surface rounded-xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Active opportunities</h2>
              <Link href="/pipeline" className="inline-flex items-center gap-1 text-[12px] text-[var(--sky-deep)]">
                Pipeline <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
            <ul className="mt-3 divide-y divide-[var(--line-soft)]">
              {trips.map((trip) => (
                <li key={trip.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold">{formatRoute(trip)} · #{trip.displayId}</p>
                    <p className="text-[12px] text-[var(--slate)]">{getCustomer(trip.accountId)?.name}</p>
                  </div>
                  <Badge tone={trip.needsApproval ? "amber" : "sky"}>
                    {trip.needsApproval ? "Approve" : trip.pipelineStage}
                  </Badge>
                </li>
              ))}
            </ul>
          </section>

          <section className="surface rounded-xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Retail proposals</h2>
              <Link href="/proposals" className="inline-flex items-center gap-1 text-[12px] text-[var(--sky-deep)]">
                Manage <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
            <ul className="mt-3 divide-y divide-[var(--line-soft)]">
              {proposals.map((proposal) => (
                <li key={proposal.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold">{proposal.title}</p>
                    <p className="text-[12px] text-[var(--slate)]">
                      {proposal.customer} · GP {money(proposal.grossProfit)}
                    </p>
                  </div>
                  <Badge tone={proposal.status === "accepted" ? "emerald" : "sky"}>{proposal.status}</Badge>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
