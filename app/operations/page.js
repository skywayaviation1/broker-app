"use client";

import { useState } from "react";
import { AlertTriangle, Car, CheckCircle2, Clock, PlaneTakeoff, Utensils } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { bookings } from "@/lib/system-data";
import { money } from "@/lib/data";

export default function OperationsPage() {
  const [selectedId, setSelectedId] = useState(bookings[1].id);
  const [notice, setNotice] = useState("");
  const selected = bookings.find((booking) => booking.id === selectedId);

  function act(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2500);
  }

  return (
    <AppShell title="Booked trip operations" subtitle="Passenger readiness, vendor services, flight status, recovery, and operator payables.">
      <div className="surface fade-in grid min-h-[650px] overflow-hidden rounded-xl lg:grid-cols-[360px_1fr]">
        <aside className="border-r border-[var(--line)]">
          <header className="border-b border-[var(--line)] px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[.1em] text-[var(--slate)]">Upcoming bookings</p>
          </header>
          {bookings.map((booking) => (
            <button key={booking.id} onClick={() => setSelectedId(booking.id)} className={`w-full border-b border-[var(--line-soft)] p-4 text-left ${selectedId === booking.id ? "bg-[var(--sky-soft)]" : "hover:bg-[var(--paper)]"}`}>
              <div className="flex justify-between gap-2">
                <p className="font-semibold">{booking.route}</p>
                <Badge tone={booking.status === "attention" ? "amber" : "emerald"}>{booking.status}</Badge>
              </div>
              <p className="mt-1 text-sm text-[var(--slate)]">{booking.customer}</p>
              <p className="mt-2 text-[12px]">{new Date(booking.departure).toLocaleString()}</p>
            </button>
          ))}
        </aside>

        <main className="scroll-thin overflow-y-auto p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[.1em] text-[var(--slate)]">Trip {selected.tripId.replace("trip_", "")}</p>
              <h2 className="font-display text-2xl font-semibold">{selected.route}</h2>
              <p className="text-sm text-[var(--slate)]">{selected.customer} · {new Date(selected.departure).toLocaleString()}</p>
            </div>
            <button onClick={() => act("Customer itinerary notification drafted for broker review")} className="rounded-md bg-[var(--ink)] px-3 py-2 text-sm text-white">Notify customer</button>
          </div>

          {selected.status === "attention" && (
            <div className="mt-5 flex gap-3 rounded-xl border border-[var(--amber)]/30 bg-[var(--amber-soft)] p-4 text-[var(--amber)]">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">Recovery workflow open</p>
                <p className="mt-1 text-sm">Operator schedule changed by 45 minutes. Confirm revised schedule, evaluate customer impact, and send notification.</p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => act("Revised schedule accepted; timeline updated")} className="rounded-md bg-white px-3 py-1.5 text-sm">Accept schedule</button>
                  <button onClick={() => act("Recovery sourcing RFQ created")} className="rounded-md bg-white px-3 py-1.5 text-sm">Source recovery</button>
                </div>
              </div>
            </div>
          )}

          <section className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatusCard icon={PlaneTakeoff} label="Aircraft" value={`${selected.aircraft} · ${selected.tail}`} state={selected.operator} />
            <StatusCard icon={CheckCircle2} label="Passengers" value={`${selected.passengers.complete}/${selected.passengers.total} complete`} state={selected.passengers.complete === selected.passengers.total ? "Ready" : "Missing details"} warning={selected.passengers.complete !== selected.passengers.total} />
            <StatusCard icon={Utensils} label="Catering" value={selected.catering} state="Vendor order" warning={selected.catering === "pending"} />
            <StatusCard icon={Car} label="Ground transport" value={selected.groundTransport} state="Customer service" warning={selected.groundTransport === "requested"} />
          </section>

          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <section className="rounded-xl border border-[var(--line)] p-5">
              <h3 className="font-display text-lg font-semibold">Operational timeline</h3>
              <ol className="mt-4 space-y-4">
                <Timeline at="Now" title="Flight monitoring active" detail={`Aircraft ${selected.tail} · status ${selected.flightStatus.replaceAll("_", " ")}`} />
                <Timeline at="-1h" title="Operator confirmation received" detail={`${selected.operator} confirmed crew, aircraft, and FBO.`} />
                <Timeline at="-5h" title="Passenger manifest updated" detail={`${selected.passengers.complete} of ${selected.passengers.total} passenger records complete.`} />
                <Timeline at="Aug 5" title="Booking converted" detail="Signed contract and cleared payment attached." />
              </ol>
            </section>

            <section className="rounded-xl border border-[var(--line)] p-5">
              <h3 className="font-display text-lg font-semibold">Trip economics</h3>
              <dl className="mt-4 space-y-2 text-sm">
                <Row label="Customer paid" value={money(selected.customerPaid)} />
                <Row label="Operator payable" value={money(selected.operatorPayable)} />
                <Row label="Gross profit" value={money(selected.customerPaid - selected.operatorPayable)} />
                <Row label="Broker commission" value={money(selected.commission)} />
                <Row label="Payable status" value={selected.status === "confirmed" ? "Scheduled after flight" : "On hold — recovery"} />
              </dl>
              <button onClick={() => act("Operator confirmation package opened")} className="mt-4 w-full rounded-md border border-[var(--line)] py-2 text-sm">View operator confirmation</button>
            </section>
          </div>
        </main>
      </div>
      {notice && <div className="fixed bottom-5 right-5 rounded-lg bg-[var(--ink)] px-4 py-3 text-sm text-white shadow-xl">{notice}</div>}
    </AppShell>
  );
}

function StatusCard({ icon: Icon, label, value, state, warning }) {
  return <article className="rounded-xl border border-[var(--line)] p-4"><div className="flex items-center gap-2"><Icon className={`h-4 w-4 ${warning ? "text-[var(--amber)]" : "text-[var(--emerald)]"}`} /><p className="text-[11px] font-semibold uppercase tracking-[.08em] text-[var(--slate)]">{label}</p></div><p className="mt-3 text-sm font-semibold capitalize">{value}</p><p className={`mt-1 text-[12px] ${warning ? "text-[var(--amber)]" : "text-[var(--slate)]"}`}>{state}</p></article>;
}
function Timeline({ at, title, detail }) {
  return <li className="flex gap-3"><span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--sky-soft)]"><Clock className="h-3.5 w-3.5 text-[var(--sky-deep)]" /></span><div><p className="text-sm font-semibold">{title} <span className="font-normal text-[var(--slate)]">· {at}</span></p><p className="text-[12px] text-[var(--slate)]">{detail}</p></div></li>;
}
function Row({ label, value }) {
  return <div className="flex justify-between gap-3 border-b border-[var(--line-soft)] py-1.5 last:border-0"><dt className="text-[var(--slate)]">{label}</dt><dd className="text-right font-medium capitalize">{value}</dd></div>;
}
