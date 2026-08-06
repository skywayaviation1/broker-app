"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, Car, CheckCircle2, Plus, Users, Utensils } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { EmptyState, LoadingState } from "@/components/EmptyState";
import { Modal, Field, SelectField, PrimaryButton, SecondaryButton } from "@/components/Modal";
import { useAction, Toast } from "@/components/useAction";
import { useWorkspace } from "@/components/WorkspaceProvider";
import { formatRoute, money } from "@/lib/format";

export default function OperationsPage() {
  const { loading, bookings, trips, getTrip } = useWorkspace();
  const { run, pending, toast, error } = useAction();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ tripId: "", aircraft: "", tail: "", operator: "", passengersTotal: "" });

  const bookableTrips = trips.filter(
    (trip) => !bookings.some((booking) => booking.tripId === trip.id) && trip.status !== "cancelled"
  );

  async function createBooking(event) {
    event.preventDefault();
    const result = await run("/api/bookings", {
      body: {
        tripId: form.tripId,
        aircraft: form.aircraft || undefined,
        tail: form.tail || undefined,
        operator: form.operator || undefined,
        passengersTotal: form.passengersTotal ? Number(form.passengersTotal) : undefined,
      },
      successMessage: "Booking created",
    });
    if (result.ok) {
      setOpen(false);
      setForm({ tripId: "", aircraft: "", tail: "", operator: "", passengersTotal: "" });
    }
  }

  function patchBooking(id, patch, message) {
    return run("/api/bookings", { method: "PATCH", body: { id, ...patch }, successMessage: message });
  }

  if (loading) {
    return (
      <AppShell title="Booked trip operations">
        <LoadingState />
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Booked trip operations"
      subtitle="Passenger readiness, vendor services, flight status, recovery, and payables."
      actions={
        <PrimaryButton onClick={() => setOpen(true)} disabled={bookableTrips.length === 0}>
          <span className="inline-flex items-center gap-1.5">
            <Plus className="h-4 w-4" />
            New booking
          </span>
        </PrimaryButton>
      }
    >
      {bookings.length === 0 ? (
        <div className="surface rounded-xl">
          <EmptyState
            title="No booked trips"
            body={
              bookableTrips.length === 0
                ? "Create a trip first. Once a customer accepts a proposal, convert the trip into a booking here."
                : "Convert an accepted trip into a booking to manage passengers, vendors, and flight status."
            }
            actionLabel={bookableTrips.length ? "New booking" : undefined}
            onAction={bookableTrips.length ? () => setOpen(true) : undefined}
          />
        </div>
      ) : (
        <div className="fade-in space-y-3">
          {bookings.map((booking) => {
            const trip = getTrip(booking.tripId);
            const paxReady = booking.passengers.complete >= booking.passengers.total && booking.passengers.total > 0;
            return (
              <article key={booking.id} className="surface rounded-xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-semibold">{booking.route}</h2>
                      <Badge tone={booking.status === "attention" ? "amber" : booking.status === "completed" ? "neutral" : "emerald"}>
                        {booking.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-[var(--slate)]">
                      {booking.customer} · {new Date(booking.departure).toLocaleString()}
                      {trip && (
                        <>
                          {" · "}
                          <Link href={`/trips/${trip.id}`} className="text-[var(--sky-deep)] hover:underline">
                            Trip {trip.displayId}
                          </Link>
                        </>
                      )}
                    </p>
                    <p className="mt-1 text-sm text-[var(--ink-soft)]">
                      {booking.aircraft || "Aircraft TBD"}
                      {booking.tail ? ` · ${booking.tail}` : ""}
                      {booking.operator ? ` · ${booking.operator}` : ""}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <p>Paid {money(booking.customerPaid)}</p>
                    <p className="text-[var(--slate)]">Payable {money(booking.operatorPayable)}</p>
                    <p className="font-medium text-[var(--emerald)]">
                      GP {money(booking.customerPaid - booking.operatorPayable)}
                    </p>
                  </div>
                </div>

                {booking.status === "attention" && (
                  <div className="mt-4 flex gap-2 rounded-lg border border-[var(--amber)]/30 bg-[var(--amber-soft)] px-3 py-2.5 text-sm text-[var(--amber)]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>Recovery workflow open. Confirm a revised schedule or source a replacement aircraft.</p>
                  </div>
                )}

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <StatusTile
                    icon={Users}
                    label="Passengers"
                    value={`${booking.passengers.complete}/${booking.passengers.total}`}
                    warning={!paxReady}
                    action="Mark manifest complete"
                    disabled={pending || paxReady}
                    onAction={() =>
                      patchBooking(
                        booking.id,
                        { passengersComplete: booking.passengers.total },
                        "Passenger manifest complete"
                      )
                    }
                  />
                  <StatusTile
                    icon={Utensils}
                    label="Catering"
                    value={booking.catering}
                    warning={booking.catering !== "confirmed"}
                    action="Confirm catering"
                    disabled={pending || booking.catering === "confirmed"}
                    onAction={() => patchBooking(booking.id, { catering: "confirmed" }, "Catering confirmed")}
                  />
                  <StatusTile
                    icon={Car}
                    label="Ground transport"
                    value={booking.groundTransport}
                    warning={booking.groundTransport !== "confirmed"}
                    action="Confirm transport"
                    disabled={pending || booking.groundTransport === "confirmed"}
                    onAction={() => patchBooking(booking.id, { groundTransport: "confirmed" }, "Ground transport confirmed")}
                  />
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {booking.status !== "attention" && booking.status !== "completed" && (
                    <SecondaryButton
                      disabled={pending}
                      onClick={() =>
                        patchBooking(
                          booking.id,
                          { status: "attention", flightStatus: "operator_schedule_change" },
                          "Recovery workflow opened"
                        )
                      }
                    >
                      Open recovery
                    </SecondaryButton>
                  )}
                  {booking.status === "attention" && (
                    <SecondaryButton
                      disabled={pending}
                      onClick={() =>
                        patchBooking(booking.id, { status: "confirmed", flightStatus: "scheduled" }, "Schedule resolved")
                      }
                    >
                      Resolve recovery
                    </SecondaryButton>
                  )}
                  {booking.status !== "completed" && (
                    <PrimaryButton
                      disabled={pending}
                      onClick={() => patchBooking(booking.id, { status: "completed" }, "Trip completed")}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4" />
                        Mark completed
                      </span>
                    </PrimaryButton>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New booking"
        footer={
          <>
            <SecondaryButton type="button" onClick={() => setOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" form="booking-form" disabled={pending}>
              {pending ? "Creating…" : "Create booking"}
            </PrimaryButton>
          </>
        }
      >
        <form id="booking-form" onSubmit={createBooking} className="space-y-3">
          <SelectField
            label="Trip"
            required
            value={form.tripId}
            onChange={(event) => setForm({ ...form, tripId: event.target.value })}
          >
            <option value="">Select trip</option>
            {bookableTrips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.displayId} · {formatRoute(trip)}
              </option>
            ))}
          </SelectField>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Aircraft" value={form.aircraft} onChange={(event) => setForm({ ...form, aircraft: event.target.value })} placeholder="Citation CJ3+" />
            <Field label="Tail number" value={form.tail} onChange={(event) => setForm({ ...form, tail: event.target.value })} placeholder="N482HJ" />
            <Field label="Operator" value={form.operator} onChange={(event) => setForm({ ...form, operator: event.target.value })} />
            <Field
              label="Passengers"
              type="number"
              min="0"
              value={form.passengersTotal}
              onChange={(event) => setForm({ ...form, passengersTotal: event.target.value })}
            />
          </div>
          <p className="text-[12px] text-[var(--slate)]">
            Pricing is pulled from the trip’s accepted proposal when one exists.
          </p>
          {error && <p className="text-sm text-[var(--rose)]">{error}</p>}
        </form>
      </Modal>

      <Toast message={toast} />
    </AppShell>
  );
}

function StatusTile({ icon: Icon, label, value, warning, action, onAction, disabled }) {
  return (
    <div className="rounded-lg border border-[var(--line)] p-3">
      <div className="flex items-center gap-2">
        <Icon className={`h-4 w-4 ${warning ? "text-[var(--amber)]" : "text-[var(--emerald)]"}`} />
        <p className="text-[11px] font-semibold uppercase tracking-[.08em] text-[var(--slate)]">{label}</p>
      </div>
      <p className="mt-2 text-sm font-semibold capitalize">{value}</p>
      <button
        type="button"
        onClick={onAction}
        disabled={disabled}
        className="mt-2 text-[12px] font-medium text-[var(--sky-deep)] disabled:text-[var(--radar)]"
      >
        {disabled ? "Complete" : action}
      </button>
    </div>
  );
}
