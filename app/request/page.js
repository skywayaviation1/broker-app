"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, PlaneTakeoff } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";

const initial = {
  tripType: "round_trip",
  origin: "",
  destination: "",
  departure: "",
  returnDate: "",
  passengers: "2",
  notes: "",
  name: "",
  email: "",
};

export default function RequestPage() {
  const { refresh } = useWorkspace();
  const [form, setForm] = useState(initial);
  const [submitted, setSubmitted] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const departureDate = form.departure ? form.departure.slice(0, 10) : new Date().toISOString().slice(0, 10);
    const legs = [
      {
        origin: { rawValue: form.origin, resolvedAirport: form.origin.length === 4 ? form.origin.toUpperCase() : null },
        destination: {
          rawValue: form.destination,
          resolvedAirport: form.destination.length === 4 ? form.destination.toUpperCase() : null,
        },
        departureDate,
        departureWindow: { start: null, end: null, precision: "unknown" },
        passengerCount: Number(form.passengers) || 1,
      },
    ];
    if (form.tripType !== "one_way" && form.returnDate) {
      legs.push({
        origin: {
          rawValue: form.destination,
          resolvedAirport: form.destination.length === 4 ? form.destination.toUpperCase() : null,
        },
        destination: {
          rawValue: form.origin,
          resolvedAirport: form.origin.length === 4 ? form.origin.toUpperCase() : null,
        },
        departureDate: form.returnDate.slice(0, 10),
        departureWindow: { start: null, end: null, precision: "unknown" },
        passengerCount: Number(form.passengers) || 1,
      });
    }

    const response = await fetch("/api/intake", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "idempotency-key": `portal-${form.email}-${Date.now()}`,
      },
      body: JSON.stringify({
        source: "customer_portal",
        requester: { name: form.name, email: form.email },
        legs,
        returnRequired: form.tripType !== "one_way",
        notes: form.notes,
        consent: true,
      }),
    });
    setSaving(false);
    if (!response.ok) {
      setError("Could not submit request. Check required fields and try again.");
      return;
    }
    const result = await response.json();
    await refresh();
    setSubmitted(result.trip);
  }

  if (submitted) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5">
        <div className="surface max-w-lg rounded-2xl p-8 text-center shadow-xl">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[var(--emerald)]" />
          <h1 className="font-display mt-5 text-3xl font-semibold">Request received</h1>
          <p className="mt-3 text-[var(--slate)]">
            Your {form.origin} to {form.destination} request created Trip {submitted.displayId}. A broker has been assigned and will review options.
          </p>
          <Link href="/portal" className="mt-6 inline-block rounded-md bg-[var(--ink)] px-4 py-2.5 text-sm text-white">
            Return to portal
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-5 py-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/portal" className="inline-flex items-center gap-1.5 text-sm text-[var(--slate)]">
          <ArrowLeft className="h-4 w-4" />
          Client portal
        </Link>
        <div className="mt-6">
          <div className="flex items-center gap-3">
            <span className="rounded-md bg-[var(--ink)] p-2 text-white">
              <PlaneTakeoff className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-lg font-semibold">Skyway Charter</p>
              <p className="text-[11px] text-[var(--slate)]">Private flight request</p>
            </div>
          </div>
          <h1 className="font-display mt-7 text-4xl font-semibold">Where can we take you?</h1>
          <p className="mt-2 text-[var(--slate)]">This creates a live trip in the brokerage operating system.</p>
        </div>

        <form onSubmit={submit} className="surface mt-7 space-y-5 rounded-2xl p-6 shadow-lg">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Your name" name="name" value={form.name} onChange={update} required />
            <Field label="Email" name="email" type="email" value={form.email} onChange={update} required />
            <Field label="From" name="origin" value={form.origin} onChange={update} placeholder="Airport or city" required />
            <Field label="To" name="destination" value={form.destination} onChange={update} placeholder="Airport or city" required />
            <Field label="Departure" name="departure" value={form.departure} onChange={update} type="datetime-local" required />
            {form.tripType !== "one_way" && (
              <Field label="Return" name="returnDate" value={form.returnDate} onChange={update} type="datetime-local" />
            )}
            <Field label="Passengers" name="passengers" value={form.passengers} onChange={update} type="number" min="1" required />
          </div>
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-medium text-[var(--slate)]">Notes</span>
            <textarea
              name="notes"
              value={form.notes}
              onChange={update}
              rows={4}
              className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--sky)]"
            />
          </label>
          <label className="flex items-start gap-2 text-[12px] text-[var(--slate)]">
            <input type="checkbox" required className="mt-0.5" />I consent to being contacted about this request.
          </label>
          {error && <p className="text-sm text-[var(--rose)]">{error}</p>}
          <button disabled={saving} type="submit" className="w-full rounded-md bg-[var(--ink)] py-3 text-sm font-semibold text-white">
            {saving ? "Submitting…" : "Submit flight request"}
          </button>
        </form>
      </div>
    </main>
  );
}

function Field({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12px] font-medium text-[var(--slate)]">{label}</span>
      <input {...props} className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--sky)]" />
    </label>
  );
}
