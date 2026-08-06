"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { Check, MessageSquare, Search, PlaneTakeoff, UserPlus, X } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge, ConfidenceBar, UrgencyPill } from "@/components/ui";
import { EmptyState, LoadingState } from "@/components/EmptyState";
import { useWorkspace } from "@/components/WorkspaceProvider";
import {
  actionLabel,
  classificationLabel,
  filterMessages,
  formatRoute,
  inboxCounts,
  inboxFilters,
  money,
  slaLabel,
  latestQuoteVersion,
} from "@/lib/format";

export default function InboxPage() {
  const workspace = useWorkspace();
  const { loading, messages, refresh, getTrip, getCustomer, getBroker, getQuote, getQuotesForTrip, brokers } = workspace;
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
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const counts = useMemo(() => inboxCounts(messages), [messages]);
  const filtered = useMemo(
    () => filterMessages(messages, filter).sort((a, b) => new Date(b.receivedAt) - new Date(a.receivedAt)),
    [messages, filter]
  );
  const selected = messages.find((m) => m.id === selectedId) || filtered[0] || null;

  async function patchMessage(id, patch) {
    await fetch("/api/messages", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    await refresh();
  }

  async function approveTrip(message) {
    if (message.tripId) {
      await fetch("/api/trips", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          id: message.tripId,
          needsApproval: false,
          status: "sourcing",
          pipelineStage: "sourcing",
        }),
      });
    }
    await patchMessage(message.id, { requiredAction: "begin_sourcing", read: true });
    setToast("Trip approved for sourcing");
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
      subtitle="Live transaction ingestion — no demo messages. Connect email or submit requests to populate."
    >
      <div className="surface fade-in flex min-h-[calc(100vh-9.5rem)] overflow-hidden rounded-xl">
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
              className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--radar)]"
              placeholder="Search sender, trip, route…"
              aria-label="Search inbox"
            />
          </div>
          <div className="scroll-thin flex-1 overflow-y-auto">
            {filtered.length === 0 ? (
              <EmptyState
                title="Inbox is empty"
                body="Forward or connect mailboxes, or create a request from the customer portal. Every message becomes a structured brokerage record."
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
                        onClick={() => {
                          setSelectedId(msg.id);
                          patchMessage(msg.id, { read: true });
                        }}
                        className={`w-full border-b border-[var(--line-soft)] px-3 py-3 text-left transition-colors ${
                          active ? "bg-[var(--sky-soft)]/60" : "hover:bg-[var(--paper)]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              {!msg.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--sky)]" />}
                              <p className={`truncate text-[13px] ${msg.read ? "font-medium text-[var(--ink-soft)]" : "font-semibold text-[var(--ink)]"}`}>
                                {msg.fromName}
                              </p>
                            </div>
                            <p className="mt-0.5 truncate text-[13px] text-[var(--ink)]">{msg.subject}</p>
                            <p className="mt-0.5 truncate text-[12px] text-[var(--slate)]">{msg.preview}</p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-[11px] tabular-nums text-[var(--slate)]">{slaLabel(msg.receivedAt, now)}</p>
                            <div className="mt-1">
                              <UrgencyPill value={msg.urgency} />
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <Badge tone="sky">{classificationLabel(msg.classification)}</Badge>
                          {trip && <Badge>Trip {trip.displayId}</Badge>}
                          {broker && <Badge>{broker.name.split(" ")[0]}</Badge>}
                          {msg.requiredAction !== "none" && <Badge tone="amber">{actionLabel(msg.requiredAction)}</Badge>}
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
              <div className="mt-4 rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--sky-deep)]">AI summary</p>
                <p className="mt-1.5 text-sm leading-relaxed">{selected.aiSummary || "No summary yet."}</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {selected.classification === "new_retail_request" && (
                  <button onClick={() => approveTrip(selected)} className="inline-flex items-center gap-1.5 rounded-md bg-[var(--ink)] px-3 py-1.5 text-[13px] font-medium text-white">
                    <Check className="h-3.5 w-3.5" /> Approve & create
                  </button>
                )}
                {selected.classification === "new_retail_request" && (
                  <button onClick={() => patchMessage(selected.id, { classification: "unrelated", tripId: null, requiredAction: "none" })} className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] px-3 py-1.5 text-[13px]">
                    <X className="h-3.5 w-3.5" /> Mark non-trip
                  </button>
                )}
                {!selected.brokerId && brokers[0] && (
                  <button onClick={() => patchMessage(selected.id, { brokerId: brokers[0].id })} className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] px-3 py-1.5 text-[13px]">
                    <UserPlus className="h-3.5 w-3.5" /> Assign {brokers[0].name.split(" ")[0]}
                  </button>
                )}
                {selected.draftReply && (
                  <button onClick={() => { patchMessage(selected.id, { requiredAction: "none" }); setToast("Draft ready — broker must send manually"); }} className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] px-3 py-1.5 text-[13px]">
                    <MessageSquare className="h-3.5 w-3.5" /> Use draft reply
                  </button>
                )}
                {selected.tripId && (
                  <Link href={`/trips/${selected.tripId}`} className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] px-3 py-1.5 text-[13px]">
                    <PlaneTakeoff className="h-3.5 w-3.5" /> Open trip
                  </Link>
                )}
              </div>

              <div className="mt-5 grid gap-4 xl:grid-cols-2">
                <Panel title="Linked records">
                  <Row label="Customer" value={getCustomer(selected.accountId)?.name || "—"} />
                  <Row label="Trip" value={getTrip(selected.tripId) ? `${getTrip(selected.tripId).displayId} · ${formatRoute(getTrip(selected.tripId))}` : "Unlinked"} />
                  <Row label="Broker" value={getBroker(selected.brokerId)?.name || "Unassigned"} />
                  <Row label="Action" value={actionLabel(selected.requiredAction)} />
                </Panel>
                {selected.draftReply && (
                  <Panel title="Draft reply">
                    <pre className="whitespace-pre-wrap text-sm leading-relaxed">{selected.draftReply}</pre>
                  </Panel>
                )}
                <Panel title="Original message">
                  <pre className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--ink-soft)]">{selected.body}</pre>
                </Panel>
                {selected.quoteId && getQuote(selected.quoteId) && (
                  <Panel title="Quote">
                    {(() => {
                      const quote = getQuote(selected.quoteId);
                      const version = latestQuoteVersion(quote);
                      return (
                        <div>
                          <p className="font-semibold">{quote.aircraftType} · {quote.supplierName}</p>
                          <p className="mt-1 text-lg tabular-nums">{money(version.operatorCost)}</p>
                          <div className="mt-3 space-y-1.5">
                            {Object.entries(version.fields || {}).map(([key, field]) => (
                              <div key={key} className="flex items-center justify-between gap-3">
                                <span className="text-[12px] capitalize">{key}</span>
                                <ConfidenceBar value={field.confidence || 0} />
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()}
                  </Panel>
                )}
                {selected.tripId && getQuotesForTrip(selected.tripId).length > 0 && !selected.quoteId && (
                  <Panel title="Trip quotes">
                    <ul className="space-y-2 text-sm">
                      {getQuotesForTrip(selected.tripId).map((quote) => (
                        <li key={quote.id} className="flex justify-between">
                          <span>{quote.aircraftType}</span>
                          <span className="tabular-nums">{money(latestQuoteVersion(quote).operatorCost)}</span>
                        </li>
                      ))}
                    </ul>
                  </Panel>
                )}
              </div>
            </div>
          ) : (
            <EmptyState title="Select a message" body="Open any email to see AI summary, trip linkage, and actions." />
          )}
        </section>
      </div>
      {toast && <div className="fixed bottom-5 right-5 z-50 rounded-lg bg-[var(--ink)] px-4 py-2.5 text-sm text-white shadow-lg">{toast}</div>}
    </AppShell>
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
