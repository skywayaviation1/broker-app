"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, MessageSquare, PlaneTakeoff, Plus, Search, UserPlus, X } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge, ConfidenceBar, UrgencyPill } from "@/components/ui";
import { EmptyState, LoadingState } from "@/components/EmptyState";
import { Modal, Field, SelectField, TextareaField, PrimaryButton, SecondaryButton } from "@/components/Modal";
import { useAction, Toast } from "@/components/useAction";
import { useWorkspace } from "@/components/WorkspaceProvider";
import {
  actionLabel,
  classificationLabel,
  filterMessages,
  formatRoute,
  inboxCounts,
  inboxFilters,
  latestQuoteVersion,
  money,
  slaLabel,
} from "@/lib/format";

export default function InboxPage() {
  const { loading, messages, trips, brokers, getTrip, getCustomer, getBroker, getQuote, getQuotesForTrip } = useWorkspace();
  const { run, pending, toast, error } = useAction();
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [query, setQuery] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [composeOpen, setComposeOpen] = useState(false);
  const [compose, setCompose] = useState({
    fromName: "",
    fromEmail: "",
    subject: "",
    body: "",
    tripId: "",
    mailbox: "charter@flyskyway.com",
  });

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const counts = useMemo(() => inboxCounts(messages), [messages]);
  const filtered = useMemo(() => {
    const base = filterMessages(messages, filter);
    const search = query.trim().toLowerCase();
    const searched = search
      ? base.filter((message) =>
          [message.fromName, message.fromEmail, message.subject, message.preview]
            .filter(Boolean)
            .some((value) => value.toLowerCase().includes(search))
        )
      : base;
    return searched.sort((a, b) => new Date(b.receivedAt) - new Date(a.receivedAt));
  }, [messages, filter, query]);

  const selected = messages.find((message) => message.id === selectedId) || filtered[0] || null;

  async function logMessage(event) {
    event.preventDefault();
    const result = await run("/api/messages", {
      body: { ...compose, tripId: compose.tripId || undefined },
      successMessage: "Message captured and classified",
    });
    if (result.ok) {
      setComposeOpen(false);
      setCompose({
        fromName: "",
        fromEmail: "",
        subject: "",
        body: "",
        tripId: "",
        mailbox: "charter@flyskyway.com",
      });
      if (result.payload?.message?.id) setSelectedId(result.payload.message.id);
    }
  }

  function patchMessage(id, patch, message) {
    return run("/api/messages", { method: "PATCH", body: { id, ...patch }, successMessage: message });
  }

  async function approveTrip(message) {
    if (message.tripId) {
      await run("/api/trips", {
        method: "PATCH",
        body: { id: message.tripId, needsApproval: false, status: "sourcing", pipelineStage: "sourcing" },
      });
    }
    await patchMessage(message.id, { requiredAction: "begin_sourcing", read: true }, "Approved — ready for sourcing");
  }

  if (loading) {
    return (
      <AppShell title="Brokerage inbox">
        <LoadingState />
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Brokerage inbox"
      subtitle="Every message becomes a structured brokerage record."
      actions={
        <PrimaryButton onClick={() => setComposeOpen(true)}>
          <span className="inline-flex items-center gap-1.5">
            <Plus className="h-4 w-4" />
            Log message
          </span>
        </PrimaryButton>
      }
    >
      <div className="surface fade-in flex min-h-[calc(100vh-9.5rem)] overflow-hidden rounded-xl">
        <aside className="hidden w-[220px] shrink-0 border-r border-[var(--line)] bg-[color-mix(in_srgb,var(--paper)_70%,white)] lg:block">
          <div className="p-3">
            <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--slate)]">
              Command center
            </p>
            <ul className="space-y-0.5">
              {inboxFilters.map((item) => {
                const count = counts[item.countKey] ?? 0;
                const active = filter === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setFilter(item.id)}
                      className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                        active
                          ? "bg-white text-[var(--ink)] shadow-sm ring-1 ring-[var(--line)]"
                          : "text-[var(--ink-soft)] hover:bg-white/70"
                      }`}
                    >
                      <span className="truncate pr-2">{item.label}</span>
                      <span className={`tabular-nums text-[11px] ${count > 0 ? "text-[var(--sky-deep)]" : "text-[var(--radar)]"}`}>
                        {count}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        <section className="flex w-full min-w-0 flex-col border-r border-[var(--line)] md:w-[42%] lg:w-[38%]">
          <div className="flex items-center gap-2 border-b border-[var(--line)] px-3 py-2.5">
            <Search className="h-3.5 w-3.5 text-[var(--slate)]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--radar)]"
              placeholder="Search sender, subject, or text…"
              aria-label="Search inbox"
            />
            <select
              className="rounded border border-[var(--line)] bg-white px-2 py-1 text-[12px] lg:hidden"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              {inboxFilters.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="scroll-thin flex-1 overflow-y-auto">
            {filtered.length === 0 ? (
              <EmptyState
                title={messages.length === 0 ? "Inbox is empty" : "No messages match"}
                body={
                  messages.length === 0
                    ? "Connect a mailbox, forward email to your tenant address, or log a message manually to see AI classification and trip creation."
                    : "Try a different filter or clear your search."
                }
                actionLabel={messages.length === 0 ? "Log message" : undefined}
                onAction={messages.length === 0 ? () => setComposeOpen(true) : undefined}
              />
            ) : (
              <ul>
                {filtered.map((message) => {
                  const active = selected?.id === message.id;
                  const trip = getTrip(message.tripId);
                  const broker = getBroker(message.brokerId);
                  return (
                    <li key={message.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(message.id);
                          if (!message.read) patchMessage(message.id, { read: true });
                        }}
                        className={`w-full border-b border-[var(--line-soft)] px-3 py-3 text-left transition-colors ${
                          active ? "bg-[var(--sky-soft)]/60" : "hover:bg-[var(--paper)]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              {!message.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--sky)]" />}
                              <p className={`truncate text-[13px] ${message.read ? "font-medium text-[var(--ink-soft)]" : "font-semibold text-[var(--ink)]"}`}>
                                {message.fromName}
                              </p>
                            </div>
                            <p className="mt-0.5 truncate text-[13px] text-[var(--ink)]">{message.subject}</p>
                            <p className="mt-0.5 truncate text-[12px] text-[var(--slate)]">{message.preview}</p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-[11px] tabular-nums text-[var(--slate)]">{slaLabel(message.receivedAt, now)}</p>
                            <div className="mt-1">
                              <UrgencyPill value={message.urgency} />
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <Badge tone="sky">{classificationLabel(message.classification)}</Badge>
                          {trip && <Badge>Trip {trip.displayId}</Badge>}
                          {broker && <Badge>{broker.name.split(" ")[0]}</Badge>}
                          {message.requiredAction !== "none" && <Badge tone="amber">{actionLabel(message.requiredAction)}</Badge>}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        <section className="hidden min-w-0 flex-1 md:flex md:flex-col">
          {selected ? (
            <div className="scroll-thin slide-in flex h-full flex-col overflow-y-auto p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--slate)]">{selected.mailbox}</p>
              <h2 className="font-display mt-1 text-xl font-semibold">{selected.subject}</h2>
              <p className="mt-1 text-sm text-[var(--ink-soft)]">
                {selected.fromName} &lt;{selected.fromEmail}&gt;
              </p>
              <div className="mt-3 flex items-center gap-3">
                <span className="text-[11px] text-[var(--slate)]">Classification confidence</span>
                <ConfidenceBar value={selected.classificationConfidence} />
              </div>

              <div className="mt-4 rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--sky-deep)]">AI summary</p>
                <p className="mt-1.5 text-sm leading-relaxed">{selected.aiSummary || "No summary available."}</p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {selected.classification === "new_retail_request" && selected.requiredAction !== "begin_sourcing" && (
                  <PrimaryButton disabled={pending} onClick={() => approveTrip(selected)}>
                    <span className="inline-flex items-center gap-1.5">
                      <Check className="h-4 w-4" />
                      Approve & begin sourcing
                    </span>
                  </PrimaryButton>
                )}
                {selected.classification !== "unrelated" && (
                  <SecondaryButton
                    disabled={pending}
                    onClick={() =>
                      patchMessage(
                        selected.id,
                        { classification: "unrelated", requiredAction: "none" },
                        "Marked as non-trip email"
                      )
                    }
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <X className="h-4 w-4" />
                      Mark non-trip
                    </span>
                  </SecondaryButton>
                )}
                {!selected.brokerId &&
                  brokers.slice(0, 1).map((broker) => (
                    <SecondaryButton
                      key={broker.id}
                      disabled={pending}
                      onClick={() => patchMessage(selected.id, { brokerId: broker.id }, `Assigned to ${broker.name}`)}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <UserPlus className="h-4 w-4" />
                        Assign {broker.name.split(" ")[0]}
                      </span>
                    </SecondaryButton>
                  ))}
                {selected.draftReply && selected.requiredAction !== "none" && (
                  <SecondaryButton
                    disabled={pending}
                    onClick={() => patchMessage(selected.id, { requiredAction: "none" }, "Marked handled")}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <MessageSquare className="h-4 w-4" />
                      Mark handled
                    </span>
                  </SecondaryButton>
                )}
                {selected.tripId && (
                  <Link
                    href={`/trips/${selected.tripId}`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm font-medium"
                  >
                    <PlaneTakeoff className="h-4 w-4" />
                    Open trip
                  </Link>
                )}
              </div>

              <div className="mt-5 grid gap-4 xl:grid-cols-2">
                <Panel title="Linked records">
                  <Row label="Classification" value={classificationLabel(selected.classification)} />
                  <Row label="Customer" value={getCustomer(selected.accountId)?.name || "—"} />
                  <Row
                    label="Trip"
                    value={
                      getTrip(selected.tripId)
                        ? `${getTrip(selected.tripId).displayId} · ${formatRoute(getTrip(selected.tripId))}`
                        : "Unlinked"
                    }
                  />
                  <Row label="Broker" value={getBroker(selected.brokerId)?.name || "Unassigned"} />
                  <Row label="Required action" value={actionLabel(selected.requiredAction)} />
                </Panel>

                {selected.draftReply && (
                  <Panel title="Draft reply (broker sends)">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">{selected.draftReply}</p>
                    <p className="mt-2 text-[11px] text-[var(--slate)]">
                      No customer-facing message is sent automatically.
                    </p>
                  </Panel>
                )}

                <Panel title="Original message">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--ink-soft)]">{selected.body}</p>
                </Panel>

                {selected.quoteId && getQuote(selected.quoteId) && (
                  <Panel title="Quote">
                    <QuoteSummary quote={getQuote(selected.quoteId)} />
                  </Panel>
                )}

                {selected.tripId && getQuotesForTrip(selected.tripId).length > 0 && (
                  <Panel title="Quotes on this trip">
                    <ul className="space-y-2 text-sm">
                      {getQuotesForTrip(selected.tripId).map((quote) => (
                        <li key={quote.id} className="flex justify-between gap-3">
                          <span>
                            {quote.aircraftType} · {quote.supplierName}
                          </span>
                          <span className="tabular-nums font-medium">{money(latestQuoteVersion(quote).operatorCost)}</span>
                        </li>
                      ))}
                    </ul>
                  </Panel>
                )}
              </div>
            </div>
          ) : (
            <EmptyState title="Select a message" body="Open any message to see the AI summary, linked trip, and available actions." />
          )}
        </section>
      </div>

      <Modal
        open={composeOpen}
        onClose={() => setComposeOpen(false)}
        title="Log a message"
        footer={
          <>
            <SecondaryButton type="button" onClick={() => setComposeOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" form="compose-form" disabled={pending}>
              {pending ? "Classifying…" : "Capture & classify"}
            </PrimaryButton>
          </>
        }
      >
        <form id="compose-form" onSubmit={logMessage} className="space-y-3">
          <p className="rounded-md bg-[var(--sky-soft)] px-3 py-2 text-[12px] text-[var(--sky-deep)]">
            Capture a phone call, forwarded email, or chat. The system classifies it and links it to a trip.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="From name" required value={compose.fromName} onChange={(event) => setCompose({ ...compose, fromName: event.target.value })} />
            <Field label="From email" type="email" required value={compose.fromEmail} onChange={(event) => setCompose({ ...compose, fromEmail: event.target.value })} />
          </div>
          <Field label="Subject" required value={compose.subject} onChange={(event) => setCompose({ ...compose, subject: event.target.value })} />
          <TextareaField
            label="Message"
            rows={5}
            required
            value={compose.body}
            onChange={(event) => setCompose({ ...compose, body: event.target.value })}
            placeholder="I need a jet from Naples to White Plains Friday morning for six passengers…"
          />
          <SelectField label="Link to trip (optional)" value={compose.tripId} onChange={(event) => setCompose({ ...compose, tripId: event.target.value })}>
            <option value="">Not linked</option>
            {trips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.displayId} · {formatRoute(trip)}
              </option>
            ))}
          </SelectField>
          {error && <p className="text-sm text-[var(--rose)]">{error}</p>}
        </form>
      </Modal>

      <Toast message={toast} />
    </AppShell>
  );
}

function QuoteSummary({ quote }) {
  const version = latestQuoteVersion(quote);
  return (
    <div>
      <p className="font-semibold">
        {quote.aircraftType} · {quote.supplierName}
      </p>
      <p className="mt-1 text-lg font-semibold tabular-nums">{money(version.operatorCost)}</p>
      <ul className="mt-3 space-y-1.5">
        {Object.entries(version.fields || {}).map(([key, field]) => (
          <li key={key} className="flex items-center justify-between gap-3">
            <span className="text-[12px] capitalize">{key}</span>
            <ConfidenceBar value={field?.confidence ?? 0} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Panel({ title, children }) {
  return (
    <div className="rounded-lg border border-[var(--line)] bg-white p-4">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--slate)]">{title}</p>
      {children}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-[var(--line-soft)] py-1.5 text-sm last:border-0">
      <span className="text-[var(--slate)]">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}
