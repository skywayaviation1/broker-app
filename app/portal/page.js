"use client";

import Link from "next/link";
import { CalendarDays, FileText, MapPin, PlaneTakeoff, Plus, UserRound } from "lucide-react";
import { Badge } from "@/components/ui";
import { LoadingState } from "@/components/EmptyState";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { formatRoute } from "@/lib/format";

export default function CustomerPortalPage() {
  const { loading, tenant, bookings, trips, getCustomer } = useWorkspace();

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <LoadingState label="Loading portal…" />
      </main>
    );
  }

  const upcoming = bookings[0] || null;
  const requests = trips.slice(0, 5);

  return (
    <main className="min-h-screen">
      <header className="border-b border-[var(--line)] bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <div>
            <p className="font-display text-lg font-semibold">{tenant.name}</p>
            <p className="text-[11px] text-[var(--slate)]">Private client portal</p>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--ink)] text-white">
            <UserRound className="h-4 w-4" />
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm text-[var(--slate)]">Client portal</p>
            <h1 className="font-display text-3xl font-semibold">Your travel, organized.</h1>
          </div>
          <Link href="/request" className="inline-flex items-center gap-1.5 rounded-md bg-[var(--ink)] px-4 py-2.5 text-sm text-white">
            <Plus className="h-4 w-4" />
            Request a flight
          </Link>
        </div>

        {upcoming ? (
          <section className="mt-7 overflow-hidden rounded-2xl bg-[var(--ink)] text-white shadow-xl">
            <div className="grid md:grid-cols-[1.2fr_.8fr]">
              <div className="p-7">
                <Badge tone="emerald">Confirmed</Badge>
                <p className="font-display mt-5 text-3xl font-semibold">{upcoming.route}</p>
                <p className="mt-2 text-[#c5d0dc]">{new Date(upcoming.departure).toLocaleString()}</p>
              </div>
              <div className="flex min-h-64 items-center justify-center bg-gradient-to-br from-[#215d73] via-[#87a9b8] to-[#d4e0e5]">
                <PlaneTakeoff className="h-16 w-16 text-white/80" />
              </div>
            </div>
          </section>
        ) : (
          <section className="surface mt-7 rounded-2xl p-8 text-center">
            <p className="font-display text-xl font-semibold">No upcoming booked trips</p>
            <p className="mt-2 text-sm text-[var(--slate)]">Submit a request to create a live opportunity in the brokerage inbox.</p>
          </section>
        )}

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <PortalCard icon={MapPin} label="Live itinerary" detail="Available after booking confirmation" />
          <PortalCard icon={UserRound} label="Passenger details" detail="Secure passenger forms" />
          <PortalCard icon={FileText} label="Documents" detail="Contracts and receipts" />
        </div>

        <section className="surface mt-5 rounded-xl p-5">
          <h2 className="font-display text-lg font-semibold">Requests & trips</h2>
          {requests.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--slate)]">No requests yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--line-soft)]">
              {requests.map((trip) => (
                <li key={trip.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3">
                    <CalendarDays className="h-4 w-4 text-[var(--sky)]" />
                    <div>
                      <p className="text-sm font-semibold">{formatRoute(trip)}</p>
                      <p className="text-[12px] text-[var(--slate)]">
                        {trip.legs[0]?.departureDate} · {getCustomer(trip.accountId)?.name || "Customer"}
                      </p>
                    </div>
                  </div>
                  <Badge tone={trip.status === "booked" ? "emerald" : "sky"}>{trip.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

function PortalCard({ icon: Icon, label, detail }) {
  return (
    <article className="surface rounded-xl p-5">
      <span className="inline-flex rounded-md bg-[var(--sky-soft)] p-2 text-[var(--sky-deep)]">
        <Icon className="h-4 w-4" />
      </span>
      <h2 className="font-display mt-4 text-lg font-semibold">{label}</h2>
      <p className="mt-1 text-sm text-[var(--slate)]">{detail}</p>
    </article>
  );
}
