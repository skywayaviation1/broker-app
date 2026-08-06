"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import {
  Check,
  Merge,
  UserPlus,
  MessageSquare,
  Search,
  PlaneTakeoff,
  AlertTriangle,
  Paperclip,
  RefreshCw,
  X,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge, ConfidenceBar, UrgencyPill, EmptyState } from "@/components/ui";
import {
  messages as seedMessages,
  trips as seedTrips,
  filterMessages,
  inboxCounts,
  classificationLabel,
  actionLabel,
  slaLabel,
  getBroker,
  getCustomer,
  getTrip,
  getQuote,
  getQuotesForTrip,
  latestQuoteVersion,
  formatRoute,
  money,
} from "@/lib/data";
import { inboxFilters } from "@/lib/seed";

function partyLabel(msg) {
  if (msg.supplierId) return msg.fromName;
  const c = getCustomer(msg.accountId);
  return c?.name || msg.fromName;
}

export default function InboxPage() {
  const [messages, setMessages] = useState(seedMessages);
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const counts = useMemo(() => inboxCounts(messages), [messages]);
  const filtered = useMemo(() => {
    return filterMessages(messages, filter).sort(
      (a, b) => new Date(b.receivedAt) - new Date(a.receivedAt)
    );
  }, [messages, filter]);

  const selected = messages.find((m) => m.id === selectedId) || filtered[0] || null;

  useEffect(() => {
    if (selected && !filtered.find((m) => m.id === selected.id) && filtered[0]) {
      setSelectedId(filtered[0].id);
    }
  }, [filter, filtered, selected]);

  function showToast(text) {
    setToast(text);
  }

  function markRead(id) {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read: true } : m)));
  }

  function selectMessage(id) {
    setSelectedId(id);
    markRead(id);
  }

  function updateMessage(id, patch) {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }

  function approveTrip(msg) {
    updateMessage(msg.id, { requiredAction: "begin_sourcing", read: true });
    showToast(`Trip ${getTrip(msg.tripId)?.displayId || ""} approved — ready for sourcing`);
  }

  function markNonTrip(msg) {
    updateMessage(msg.id, {
      classification: "unrelated",
      tripId: null,
      requiredAction: "none",
    });
    showToast("Marked as non-trip email");
  }

  function assignBroker(msg, brokerId) {
    updateMessage(msg.id, { brokerId, requiredAction: msg.tripId ? "approve" : "approve" });
    showToast(`Assigned to ${getBroker(brokerId)?.name}`);
  }

  return (
    <AppShell
      title="Brokerage inbox"
      subtitle="AI classifies every message, creates draft trips, and attaches operator quotes."
    >
      <div className="surface fade-in flex min-h-[calc(100vh-9.5rem)] overflow-hidden rounded-xl">
        {/* Left filters */}
        <aside className="hidden w-[220px] shrink-0 border-r border-[var(--line)] bg-[color-mix(in_srgb,var(--paper)_70%,white)] lg:block">
          <div className="p-3">
            <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--slate)]">
              Command center
            </p>
            <ul className="space-y-0.5">
              {inboxFilters.map((f) => {
                const count = counts[f.countKey] ?? 0;
                const active = filter === f.id;
                return (
                  <li key={f.id}>
                    <button
                      type="button"
                      onClick={() => setFilter(f.id)}
                      className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                        active
                          ? "bg-white text-[var(--ink)] shadow-sm ring-1 ring-[var(--line)]"
                          : "text-[var(--ink-soft)] hover:bg-white/70"
                      }`}
                    >
                      <span className="truncate pr-2">{f.label}</span>
                      <span
                        className={`tabular-nums text-[11px] ${
                          count > 0 ? "text-[var(--sky-deep)]" : "text-[var(--radar)]"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* Message list */}
        <section className="flex w-full min-w-0 flex-col border-r border-[var(--line)] md:w-[42%] lg:w-[38%]">
          <div className="flex items-center gap-2 border-b border-[var(--line)] px-3 py-2.5">
            <Search className="h-3.5 w-3.5 text-[var(--slate)]" />
            <input
              className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--radar)]"
              placeholder="Search sender, trip, route…"
              aria-label="Search inbox"
            />
            <select
              className="lg:hidden rounded border border-[var(--line)] bg-white px-2 py-1 text-[12px]"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {inboxFilters.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div className="scroll-thin flex-1 overflow-y-auto">
            {filtered.length === 0 ? (
              <EmptyState
                title="No messages here"
                body="Incoming retail requests and operator quotes will land in this queue."
              />
            ) : (
              <ul>
                {filtered.map((msg) => {
                  const active = selected?.id === msg.id;
                  const trip = getTrip(msg.tripId);
                  const broker = getBroker(msg.brokerId);
                  return (
                    <li key={msg.id}>
                      <button
                        type="button"
                        onClick={() => selectMessage(msg.id)}
                        className={`w-full border-b border-[var(--line-soft)] px-3 py-3 text-left transition-colors ${
                          active ? "bg-[var(--sky-soft)]/60" : "hover:bg-[var(--paper)]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              {!msg.read && (
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--sky)]" />
                              )}
                              <p
                                className={`truncate text-[13px] ${
                                  msg.read ? "font-medium text-[var(--ink-soft)]" : "font-semibold text-[var(--ink)]"
                                }`}
                              >
                                {msg.fromName}
                              </p>
                            </div>
                            <p className="mt-0.5 truncate text-[13px] text-[var(--ink)]">{msg.subject}</p>
                            <p className="mt-0.5 truncate text-[12px] text-[var(--slate)]">{msg.preview}</p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-[11px] tabular-nums text-[var(--slate)]">
                              {slaLabel(msg.receivedAt, now)}
                            </p>
                            <div className="mt-1">
                              <UrgencyPill value={msg.urgency} />
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <Badge tone="sky">{classificationLabel(msg.classification)}</Badge>
                          {trip && <Badge>Trip {trip.displayId}</Badge>}
                          {broker && <Badge tone="neutral">{broker.name.split(" ")[0]}</Badge>}
                          {msg.requiredAction !== "none" && (
                            <Badge tone="amber">{actionLabel(msg.requiredAction)}</Badge>
                          )}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Intelligence panel */}
        <section className="hidden min-w-0 flex-1 md:flex md:flex-col">
          {selected ? (
            <IntelligencePanel
              key={selected.id}
              message={selected}
              onApprove={() => approveTrip(selected)}
              onNonTrip={() => markNonTrip(selected)}
              onAssign={(id) => assignBroker(selected, id)}
              onDraftSent={() => {
                updateMessage(selected.id, { requiredAction: "none" });
                showToast("Draft ready — broker must review before send");
              }}
              now={now}
            />
          ) : (
            <EmptyState
              title="Select a message"
              body="Open any email to see AI summary, trip linkage, extracted data, and suggested actions."
            />
          )}
        </section>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 slide-in rounded-lg border border-[var(--line)] bg-[var(--ink)] px-4 py-2.5 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </AppShell>
  );
}

function IntelligencePanel({ message, onApprove, onNonTrip, onAssign, onDraftSent, now }) {
  const trip = getTrip(message.tripId);
  const customer = getCustomer(message.accountId);
  const broker = getBroker(message.brokerId);
  const quote = getQuote(message.quoteId);
  const tripQuotes = trip ? getQuotesForTrip(trip.id) : [];

  return (
    <div className="scroll-thin slide-in flex h-full flex-col overflow-y-auto">
      <div className="border-b border-[var(--line)] px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--slate)]">
              {message.mailbox}
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-[var(--ink)]">
              {message.subject}
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              {message.fromName}{" "}
              <span className="text-[var(--slate)]">&lt;{message.fromEmail}&gt;</span>
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <ConfidenceBar value={message.classificationConfidence} />
            <p className="text-[11px] text-[var(--slate)]">
              SLA {slaLabel(message.receivedAt, now)} · Urgency {message.urgency}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--sky-deep)]">
            AI summary
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink)]">{message.aiSummary}</p>
        </div>

        {message.complianceWarnings?.length > 0 && (
          <div className="mt-3 flex gap-2 rounded-lg border border-[var(--amber)]/30 bg-[var(--amber-soft)] px-3 py-2.5 text-sm text-[var(--amber)]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="space-y-1">
              {message.complianceWarnings.map((w) => (
                <p key={w}>{w}</p>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {message.classification === "new_retail_request" && message.tripId && (
            <ActionButton icon={Check} label="Approve & create" onClick={onApprove} primary />
          )}
          {message.classification === "new_retail_request" && (
            <>
              <ActionButton icon={Merge} label="Merge with existing" onClick={() => {}} />
              <ActionButton icon={X} label="Mark non-trip" onClick={onNonTrip} />
            </>
          )}
          {!message.brokerId && (
            <ActionButton
              icon={UserPlus}
              label="Assign Jake"
              onClick={() => onAssign("brk_jake")}
            />
          )}
          {message.draftReply && (
            <ActionButton icon={MessageSquare} label="Use draft reply" onClick={onDraftSent} />
          )}
          {trip && (
            <Link
              href={`/trips/${trip.id}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-white px-3 py-1.5 text-[13px] font-medium text-[var(--ink-soft)] hover:bg-[var(--paper)]"
            >
              <PlaneTakeoff className="h-3.5 w-3.5" />
              Open trip
            </Link>
          )}
          {quote && (
            <ActionButton icon={RefreshCw} label="Request reprocess" onClick={() => {}} />
          )}
        </div>
      </div>

      <div className="grid gap-4 p-5 xl:grid-cols-2">
        <PanelCard title="Linked records">
          <MetaRow label="Classification" value={classificationLabel(message.classification)} />
          <MetaRow label="Customer" value={customer ? `${customer.name}${customer.tier === "vip" ? " · VIP" : ""}` : "—"} />
          <MetaRow label="Trip" value={trip ? `${trip.displayId} · ${formatRoute(trip)}` : "Unlinked"} />
          <MetaRow label="Broker" value={broker?.name || "Unassigned"} />
          <MetaRow label="Party" value={partyLabel(message)} />
          <MetaRow label="Required action" value={actionLabel(message.requiredAction)} />
          <MetaRow label="Visibility" value={message.visibility.replaceAll("_", " ")} />
        </PanelCard>

        {trip && (
          <PanelCard title="Draft trip">
            <MetaRow label="Route" value={formatRoute(trip)} />
            <MetaRow
              label="Departure"
              value={`${trip.legs[0].departureDate} · ${trip.legs[0].departureWindow.start}–${trip.legs[0].departureWindow.end}`}
            />
            <MetaRow label="Passengers" value={String(trip.legs[0].passengerCount)} />
            <MetaRow label="Return" value={trip.returnRequired ? trip.legs[1]?.departureDate || "Yes" : "No"} />
            <MetaRow label="Pipeline" value={trip.pipelineStage} />
            <MetaRow label="Needs approval" value={trip.needsApproval ? "Yes — before operator outreach" : "No"} />
            {trip.missingFields.length > 0 && (
              <div className="mt-2">
                <p className="text-[11px] font-medium text-[var(--slate)]">Missing information</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {trip.missingFields.map((f) => (
                    <Badge key={f} tone="amber">
                      {f.replaceAll("_", " ")}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </PanelCard>
        )}

        {message.extractedPayload && (
          <PanelCard title="Extracted payload">
            <pre className="overflow-x-auto rounded-md bg-[var(--ink)] p-3 text-[11px] leading-relaxed text-[#d5e4ec]">
              {JSON.stringify(message.extractedPayload, null, 2)}
            </pre>
          </PanelCard>
        )}

        {quote && (
          <PanelCard title="Quote intelligence">
            <QuoteDetail quote={quote} />
          </PanelCard>
        )}

        {tripQuotes.length > 0 && !quote && (
          <PanelCard title="Existing quotes on trip">
            <ul className="space-y-2">
              {tripQuotes.map((q) => {
                const v = latestQuoteVersion(q);
                return (
                  <li key={q.id} className="flex items-center justify-between text-sm">
                    <span>
                      {q.aircraftType} · {q.supplierName}
                    </span>
                    <span className="font-medium tabular-nums">{money(v.operatorCost)}</span>
                  </li>
                );
              })}
            </ul>
          </PanelCard>
        )}

        {message.draftReply && (
          <PanelCard title="Draft reply (broker sends)">
            <div className="whitespace-pre-wrap rounded-md border border-[var(--line-soft)] bg-white p-3 text-sm leading-relaxed text-[var(--ink)]">
              {message.draftReply}
            </div>
            <p className="mt-2 text-[11px] text-[var(--slate)]">
              No customer-facing message is auto-sent in the initial rollout.
            </p>
          </PanelCard>
        )}

        <PanelCard title="Original message">
          <div className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--ink-soft)]">
            {message.body}
          </div>
          {message.attachments?.length > 0 && (
            <ul className="mt-3 space-y-1">
              {message.attachments.map((a) => (
                <li
                  key={a}
                  className="inline-flex items-center gap-1.5 rounded border border-[var(--line)] bg-white px-2 py-1 text-[12px]"
                >
                  <Paperclip className="h-3 w-3" />
                  {a}
                </li>
              ))}
            </ul>
          )}
        </PanelCard>

        {message.classification === "customer_revision" && message.extractedPayload?.changes && (
          <PanelCard title="Change summary">
            <ul className="space-y-2">
              {message.extractedPayload.changes.map((c) => (
                <li key={c.field} className="flex items-center justify-between text-sm">
                  <span className="capitalize text-[var(--slate)]">{c.field.replaceAll("_", " ")}</span>
                  <span className="font-medium">
                    {c.from} → {c.to}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[12px] text-[var(--amber)]">
              Potential issue: verify aircraft capacity and whether operators must re-quote.
            </p>
          </PanelCard>
        )}
      </div>
    </div>
  );
}

function QuoteDetail({ quote }) {
  const latest = latestQuoteVersion(quote);
  const prev = quote.versions.length > 1 ? quote.versions[quote.versions.length - 2] : null;
  const retail = 35500;
  const margin = retail - latest.operatorCost;

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-semibold text-[var(--ink)]">
          {quote.aircraftType} · {quote.tailNumber}
        </p>
        <p className="text-[12px] text-[var(--slate)]">{quote.supplierName}</p>
      </div>

      <div className="flex flex-wrap gap-3 text-sm">
        <div>
          <p className="text-[11px] text-[var(--slate)]">Operator cost</p>
          <p className="font-semibold tabular-nums">{money(latest.operatorCost)}</p>
        </div>
        {prev && (
          <div>
            <p className="text-[11px] text-[var(--slate)]">Previous</p>
            <p className="tabular-nums text-[var(--slate)] line-through">{money(prev.operatorCost)}</p>
          </div>
        )}
        <div>
          <p className="text-[11px] text-[var(--slate)]">Expected GP @ retail</p>
          <p className="font-semibold tabular-nums text-[var(--emerald)]">{money(margin)}</p>
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[11px] font-medium text-[var(--slate)]">Versions</p>
        <ul className="space-y-1 text-[12px]">
          {quote.versions.map((v) => (
            <li key={v.id} className="flex justify-between rounded bg-[var(--paper)] px-2 py-1">
              <span>
                v{v.version} · {v.reason}
              </span>
              <span className="tabular-nums font-medium">{money(v.operatorCost)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <p className="mb-1.5 text-[11px] font-medium text-[var(--slate)]">Field confidence</p>
        <ul className="space-y-1.5">
          {Object.entries(latest.fields).map(([key, field]) => (
            <li key={key} className="flex items-center justify-between gap-3">
              <span className={`text-[12px] capitalize ${field.needsReview ? "text-[var(--amber)]" : "text-[var(--ink-soft)]"}`}>
                {key.replace(/([A-Z])/g, " $1")}
                {field.needsReview ? " · review" : ""}
              </span>
              <ConfidenceBar value={field.confidence} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function PanelCard({ title, children }) {
  return (
    <div className="rounded-lg border border-[var(--line)] bg-white p-4">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--slate)]">
        {title}
      </p>
      {children}
    </div>
  );
}

function MetaRow({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-[var(--line-soft)] py-1.5 text-sm last:border-0">
      <span className="text-[var(--slate)]">{label}</span>
      <span className="text-right font-medium text-[var(--ink)] capitalize">{value}</span>
    </div>
  );
}

function ActionButton({ icon: Icon, label, onClick, primary }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors ${
        primary
          ? "bg-[var(--ink)] text-white hover:bg-[var(--ink-soft)]"
          : "border border-[var(--line)] bg-white text-[var(--ink-soft)] hover:bg-[var(--paper)]"
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}
