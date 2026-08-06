"use client";

import { useState } from "react";
import { CalendarDays, CheckCircle2, FileText, MapPin, PlaneTakeoff, Plus, UserRound } from "lucide-react";
import { Badge } from "@/components/ui";
import { customerPortal } from "@/lib/system-data";

export default function CustomerPortalPage() {
  const [notice, setNotice] = useState("");
  const booking = customerPortal.upcomingTrip;
  function act(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2500);
  }

  return (
    <main className="min-h-screen">
      <header className="border-b border-[var(--line)] bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <div><p className="font-display text-lg font-semibold">Skyway Charter</p><p className="text-[11px] text-[var(--slate)]">Private client portal</p></div>
          <div className="flex items-center gap-2 text-sm"><span className="hidden sm:inline">John Harper</span><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--ink)] text-white"><UserRound className="h-4 w-4" /></span></div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-sm text-[var(--slate)]">Welcome back, John</p><h1 className="font-display text-3xl font-semibold">Your travel, organized.</h1></div>
          <a href="/request" className="inline-flex items-center gap-1.5 rounded-md bg-[var(--ink)] px-4 py-2.5 text-sm text-white"><Plus className="h-4 w-4" />Request a flight</a>
        </div>

        <section className="mt-7 overflow-hidden rounded-2xl bg-[var(--ink)] text-white shadow-xl">
          <div className="grid md:grid-cols-[1.2fr_.8fr]">
            <div className="p-7">
              <div className="flex items-center gap-2"><Badge tone="emerald">Confirmed</Badge><span className="text-[12px] text-[#b9c7d3]">Trip {booking.tripId.replace("trip_", "")}</span></div>
              <p className="font-display mt-5 text-3xl font-semibold">{booking.route}</p>
              <p className="mt-2 text-[#c5d0dc]">{new Date(booking.departure).toLocaleString()}</p>
              <div className="mt-7 grid grid-cols-2 gap-4 text-sm">
                <div><p className="text-[11px] uppercase tracking-[.1em] text-[#91a4b5]">Aircraft</p><p className="mt-1 font-medium">{booking.aircraft}</p><p className="text-[#b9c7d3]">{booking.tail}</p></div>
                <div><p className="text-[11px] uppercase tracking-[.1em] text-[#91a4b5]">Passengers</p><p className="mt-1 font-medium">{booking.passengers.complete} confirmed</p><p className="text-[#b9c7d3]">Manifest complete</p></div>
              </div>
            </div>
            <div className="flex min-h-64 items-center justify-center bg-gradient-to-br from-[#215d73] via-[#87a9b8] to-[#d4e0e5]">
              <PlaneTakeoff className="h-16 w-16 text-white/80" />
            </div>
          </div>
        </section>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <PortalCard icon={MapPin} label="Live itinerary" detail="FBO, map, crew, and flight status" action="View itinerary" onClick={() => act("Live itinerary opened")} />
          <PortalCard icon={UserRound} label="Passenger details" detail="3 of 3 travelers complete" action="Manage passengers" onClick={() => act("Secure passenger form opened")} />
          <PortalCard icon={FileText} label="Documents" detail={`${customerPortal.documents.length} trip documents`} action="View documents" onClick={() => act("Document center opened")} />
        </div>

        <section className="surface mt-5 rounded-xl p-5">
          <h2 className="font-display text-lg font-semibold">Requests & trips</h2>
          <ul className="mt-3 divide-y divide-[var(--line-soft)]">
            {customerPortal.requests.map((request) => <li key={request.id} className="flex items-center justify-between gap-3 py-3"><div className="flex items-center gap-3"><CalendarDays className="h-4 w-4 text-[var(--sky)]" /><div><p className="text-sm font-semibold">{request.route}</p><p className="text-[12px] text-[var(--slate)]">{request.departure}</p></div></div><Badge tone={request.status === "Booked" ? "emerald" : "sky"}>{request.status}</Badge></li>)}
          </ul>
        </section>
      </div>
      {notice && <div className="fixed bottom-5 right-5 rounded-lg bg-[var(--ink)] px-4 py-3 text-sm text-white shadow-xl">{notice}</div>}
    </main>
  );
}

function PortalCard({ icon: Icon, label, detail, action, onClick }) {
  return <article className="surface rounded-xl p-5"><span className="inline-flex rounded-md bg-[var(--sky-soft)] p-2 text-[var(--sky-deep)]"><Icon className="h-4 w-4" /></span><h2 className="font-display mt-4 text-lg font-semibold">{label}</h2><p className="mt-1 text-sm text-[var(--slate)]">{detail}</p><button onClick={onClick} className="mt-4 text-sm font-medium text-[var(--sky-deep)]">{action} →</button></article>;
}
