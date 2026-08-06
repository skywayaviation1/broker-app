"use client";

import { useState } from "react";
import { Check, Copy, Eye, FileSignature, Send } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { proposals, contracts } from "@/lib/system-data";
import { money } from "@/lib/data";

export default function ProposalsPage() {
  const [selectedId, setSelectedId] = useState(proposals[0].id);
  const [notice, setNotice] = useState("");
  const proposal = proposals.find((item) => item.id === selectedId);
  const contract = contracts.find((item) => item.proposalId === selectedId);

  function act(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2500);
  }

  return (
    <AppShell
      title="Retail proposals"
      subtitle="Branded aircraft comparisons, pricing, contracts, and customer engagement."
      actions={
        <button onClick={() => act("New proposal started from approved supplier quotes")} className="rounded-md bg-[var(--ink)] px-3 py-2 text-sm font-medium text-white">
          New proposal
        </button>
      }
    >
      <div className="surface fade-in grid min-h-[650px] overflow-hidden rounded-xl md:grid-cols-[320px_1fr]">
        <aside className="border-r border-[var(--line)]">
          <div className="border-b border-[var(--line)] px-4 py-3 text-[11px] font-semibold uppercase tracking-[.1em] text-[var(--slate)]">
            Active proposals
          </div>
          {proposals.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelectedId(item.id)}
              className={`w-full border-b border-[var(--line-soft)] p-4 text-left ${selectedId === item.id ? "bg-[var(--sky-soft)]" : "hover:bg-[var(--paper)]"}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">{item.customer}</span>
                <Badge tone={item.status === "accepted" ? "emerald" : "sky"}>{item.status}</Badge>
              </div>
              <p className="mt-1 text-[12px] text-[var(--slate)]">{item.title}</p>
              <p className="mt-2 text-sm font-medium tabular-nums">{money(item.retailTotal)}</p>
            </button>
          ))}
        </aside>

        <main className="scroll-thin overflow-y-auto p-5">
          <div className="mx-auto max-w-4xl">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[.1em] text-[var(--slate)]">{proposal.brand} · {proposal.id}</p>
                <h2 className="font-display mt-1 text-2xl font-semibold">{proposal.title}</h2>
                <p className="text-sm text-[var(--slate)]">Prepared for {proposal.customer}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => act("Secure customer preview opened")} className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] px-3 py-2 text-sm"><Eye className="h-4 w-4" /> Preview</button>
                <button onClick={() => act("Proposal link copied")} className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] px-3 py-2 text-sm"><Copy className="h-4 w-4" /> Copy link</button>
                <button onClick={() => act("Proposal queued for broker-reviewed send")} className="inline-flex items-center gap-1.5 rounded-md bg-[var(--ink)] px-3 py-2 text-sm text-white"><Send className="h-4 w-4" /> Send</button>
              </div>
            </div>

            <section className="mt-6 grid gap-3 md:grid-cols-2">
              {proposal.options.map((option) => (
                <article key={option.id} className={`rounded-xl border p-5 ${option.selected ? "border-[var(--sky)] bg-[var(--sky-soft)]/30" : "border-[var(--line)]"}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-display text-xl font-semibold">{option.aircraft}</p>
                      <p className="text-sm text-[var(--slate)]">Operated by {option.supplier}</p>
                    </div>
                    {option.selected && <Badge tone="emerald"><Check className="mr-1 h-3 w-3" />Selected</Badge>}
                  </div>
                  <div className="my-5 h-32 rounded-lg bg-gradient-to-br from-[#c7dce6] via-[#e6eff3] to-[#a8bdca] p-4">
                    <div className="flex h-full items-center justify-center font-display text-lg text-[var(--sky-deep)]">Aircraft gallery</div>
                  </div>
                  <p className="text-2xl font-semibold tabular-nums">{money(option.retail)}</p>
                  <p className="mt-1 text-[12px] text-[var(--slate)]">Retail total · taxes and standard fees included</p>
                </article>
              ))}
            </section>

            <section className="mt-5 grid gap-3 sm:grid-cols-3">
              <Stat label="Retail" value={money(proposal.retailTotal)} />
              <Stat label="Gross profit" value={money(proposal.grossProfit)} tone="emerald" />
              <Stat label="Gross margin" value={`${proposal.marginPercent}%`} />
            </section>

            <section className="mt-5 rounded-xl border border-[var(--line)] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-semibold">Contract & checkout</h3>
                  <p className="text-sm text-[var(--slate)]">{contract.template}</p>
                </div>
                <Badge tone={contract.status === "signed" ? "emerald" : "amber"}>{contract.status}</Badge>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => act("Contract generated from tenant template")} className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] px-3 py-2 text-sm"><FileSignature className="h-4 w-4" /> Generate contract</button>
                <button onClick={() => act("Secure ACH, card, and wire checkout created")} className="rounded-md border border-[var(--line)] px-3 py-2 text-sm">Create checkout</button>
              </div>
            </section>

            <section className="mt-5 rounded-xl border border-[var(--line)] p-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[.1em] text-[var(--slate)]">Customer engagement</h3>
              <ol className="mt-3 space-y-2">
                {proposal.activity.map((item) => <li key={item} className="text-sm">• {item}</li>)}
              </ol>
            </section>
          </div>
        </main>
      </div>
      {notice && <div className="fixed bottom-5 right-5 rounded-lg bg-[var(--ink)] px-4 py-3 text-sm text-white shadow-xl">{notice}</div>}
    </AppShell>
  );
}

function Stat({ label, value, tone }) {
  return <div className="rounded-lg bg-[var(--paper)] p-4"><p className="text-[11px] text-[var(--slate)]">{label}</p><p className={`mt-1 text-lg font-semibold tabular-nums ${tone === "emerald" ? "text-[var(--emerald)]" : ""}`}>{value}</p></div>;
}
