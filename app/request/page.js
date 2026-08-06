"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, PlaneTakeoff } from "lucide-react";

const initial = { tripType: "round_trip", origin: "", destination: "", departure: "", returnDate: "", passengers: "2", notes: "" };

export default function RequestPage() {
  const [form, setForm] = useState(initial);
  const [submitted, setSubmitted] = useState(false);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function submit(event) {
    event.preventDefault();
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5">
        <div className="surface max-w-lg rounded-2xl p-8 text-center shadow-xl">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[var(--emerald)]" />
          <h1 className="font-display mt-5 text-3xl font-semibold">Request received</h1>
          <p className="mt-3 text-[var(--slate)]">Your {form.origin} to {form.destination} request created Trip 18493. Jake Morgan has been assigned and will review options.</p>
          <div className="mt-5 rounded-lg bg-[var(--sky-soft)] p-4 text-left text-sm">
            <p className="font-semibold">What happens next</p>
            <p className="mt-1 text-[var(--slate)]">Your request is in the same brokerage workflow as email and phone inquiries. You’ll see quotes and updates in your portal.</p>
          </div>
          <Link href="/portal" className="mt-6 inline-block rounded-md bg-[var(--ink)] px-4 py-2.5 text-sm text-white">Return to portal</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-5 py-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/portal" className="inline-flex items-center gap-1.5 text-sm text-[var(--slate)]"><ArrowLeft className="h-4 w-4" />Client portal</Link>
        <div className="mt-6">
          <div className="flex items-center gap-3"><span className="rounded-md bg-[var(--ink)] p-2 text-white"><PlaneTakeoff className="h-5 w-5" /></span><div><p className="font-display text-lg font-semibold">Skyway Charter</p><p className="text-[11px] text-[var(--slate)]">Private flight request</p></div></div>
          <h1 className="font-display mt-7 text-4xl font-semibold">Where can we take you?</h1>
          <p className="mt-2 text-[var(--slate)]">One-way, round trip, multi-city, helicopter, group, cargo, medical, or recurring travel.</p>
        </div>

        <form onSubmit={submit} className="surface mt-7 space-y-5 rounded-2xl p-6 shadow-lg">
          <fieldset>
            <legend className="mb-2 text-[12px] font-semibold uppercase tracking-[.08em] text-[var(--slate)]">Trip type</legend>
            <div className="flex flex-wrap gap-2">
              {["one_way", "round_trip", "multi_city", "open_return"].map((type) => <label key={type} className={`cursor-pointer rounded-md border px-3 py-2 text-sm ${form.tripType === type ? "border-[var(--sky)] bg-[var(--sky-soft)] text-[var(--sky-deep)]" : "border-[var(--line)]"}`}><input type="radio" className="sr-only" name="tripType" value={type} checked={form.tripType === type} onChange={update} />{type.replaceAll("_", " ")}</label>)}
            </div>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="From" name="origin" value={form.origin} onChange={update} placeholder="Airport or city" required />
            <Field label="To" name="destination" value={form.destination} onChange={update} placeholder="Airport or city" required />
            <Field label="Departure" name="departure" value={form.departure} onChange={update} type="datetime-local" required />
            {form.tripType !== "one_way" && <Field label="Return" name="returnDate" value={form.returnDate} onChange={update} type="datetime-local" />}
            <Field label="Passengers" name="passengers" value={form.passengers} onChange={update} type="number" min="1" required />
            <Field label="Aircraft preference" name="aircraftPreference" value={form.aircraftPreference || ""} onChange={update} placeholder="No preference" />
          </div>
          <label className="block"><span className="mb-1.5 block text-[12px] font-medium text-[var(--slate)]">Baggage, pets, catering, transportation, accessibility, or other notes</span><textarea name="notes" value={form.notes} onChange={update} rows={4} className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--sky)]" placeholder="Tell your broker what matters for this trip…" /></label>
          <label className="flex items-start gap-2 text-[12px] text-[var(--slate)]"><input type="checkbox" required className="mt-0.5" />I consent to Skyway Charter contacting me about this request and acknowledge its privacy policy.</label>
          <button type="submit" className="w-full rounded-md bg-[var(--ink)] py-3 text-sm font-semibold text-white">Submit flight request</button>
        </form>
      </div>
    </main>
  );
}

function Field({ label, ...props }) {
  return <label className="block"><span className="mb-1.5 block text-[12px] font-medium text-[var(--slate)]">{label}</span><input {...props} className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--sky)]" /></label>;
}
