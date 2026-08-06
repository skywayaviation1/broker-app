"use client";

import { useState } from "react";
import { CheckCircle2, Clock, MailPlus, Send } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { supplierRfqs } from "@/lib/system-data";
import { quotes, latestQuoteVersion, money } from "@/lib/data";

export default function SourcingPage() {
  const [rfqs, setRfqs] = useState(supplierRfqs);
  const [notice, setNotice] = useState("");

  function sendDraft(id) {
    setRfqs((current) => current.map((rfq) => rfq.id === id ? { ...rfq, status: "sent", sentAt: new Date().toISOString() } : rfq));
    setNotice("Operator RFQ sent after broker approval");
    window.setTimeout(() => setNotice(""), 2500);
  }

  return (
    <AppShell
      title="Supplier sourcing"
      subtitle="Operator outreach, response tracking, normalized quote comparison, and negotiation."
      actions={<button className="inline-flex items-center gap-1.5 rounded-md bg-[var(--ink)] px-3 py-2 text-sm text-white"><MailPlus className="h-4 w-4" />Build RFQ list</button>}
    >
      <div className="fade-in space-y-4">
        <section className="surface rounded-xl p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><p className="text-[11px] uppercase tracking-[.1em] text-[var(--slate)]">Trip 18488 · KMIA–KASE</p><h2 className="font-display text-xl font-semibold">Operator outreach</h2><p className="text-sm text-[var(--slate)]">4 passengers · Aug 12 at 09:00 · light/midsize</p></div>
            <div className="flex gap-2"><Badge tone="emerald">2 quoted</Badge><Badge>1 declined</Badge></div>
          </div>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--paper)] text-[11px] uppercase tracking-[.08em] text-[var(--slate)]"><tr><th className="px-4 py-2">Operator</th><th className="px-4 py-2">Route</th><th className="px-4 py-2">Sent</th><th className="px-4 py-2">Response</th><th className="px-4 py-2">Status</th><th className="px-4 py-2"></th></tr></thead>
              <tbody>
                {rfqs.map((rfq) => <tr key={rfq.id} className="border-t border-[var(--line-soft)]"><td className="px-4 py-3 font-medium">{rfq.operator}</td><td className="px-4 py-3">{rfq.route}</td><td className="px-4 py-3 text-[var(--slate)]">{rfq.sentAt ? new Date(rfq.sentAt).toLocaleTimeString() : "Draft"}</td><td className="px-4 py-3">{rfq.response ? `${rfq.response} min` : "—"}</td><td className="px-4 py-3"><Badge tone={rfq.status === "quoted" ? "emerald" : rfq.status === "draft" ? "amber" : "neutral"}>{rfq.status}</Badge></td><td className="px-4 py-3 text-right">{rfq.status === "draft" && <button onClick={() => sendDraft(rfq.id)} className="inline-flex items-center gap-1 rounded-md bg-[var(--ink)] px-2.5 py-1.5 text-[12px] text-white"><Send className="h-3 w-3" />Approve & send</button>}</td></tr>)}
              </tbody>
            </table>
          </div>
        </section>

        <section className="surface overflow-hidden rounded-xl">
          <header className="border-b border-[var(--line)] px-5 py-4"><h2 className="font-display text-lg font-semibold">Normalized cost comparison</h2><p className="text-[12px] text-[var(--slate)]">Original emails and attachments remain available beside extracted values.</p></header>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--paper)] text-[11px] uppercase tracking-[.08em] text-[var(--slate)]"><tr><th className="px-4 py-3">Aircraft</th><th className="px-4 py-3">Operator</th><th className="px-4 py-3">Cost</th><th className="px-4 py-3">FET</th><th className="px-4 py-3">Cancellation</th><th className="px-4 py-3">Expires</th><th className="px-4 py-3">Recommendation</th></tr></thead>
              <tbody>
                {quotes.map((quote) => {
                  const version = latestQuoteVersion(quote);
                  const fet = version.fields.fetIncluded;
                  return <tr key={quote.id} className="border-t border-[var(--line-soft)]"><td className="px-4 py-3"><p className="font-semibold">{quote.aircraftType}</p><p className="text-[11px] text-[var(--slate)]">{quote.tailNumber} · v{version.version}</p></td><td className="px-4 py-3">{quote.supplierName}</td><td className="px-4 py-3 font-semibold tabular-nums">{money(version.operatorCost)}</td><td className={`px-4 py-3 ${fet.needsReview ? "text-[var(--amber)] font-medium" : ""}`}>{fet.value === true ? "Included" : fet.value === false ? "Excluded" : "Confirm"} · {Math.round(fet.confidence * 100)}%</td><td className="px-4 py-3">{version.fields.cancellationTerms.value}</td><td className="px-4 py-3">{version.expiresAt ? new Date(version.expiresAt).toLocaleTimeString() : "—"}</td><td className="px-4 py-3">{quote.recommendToCustomer ? <Badge tone="emerald"><CheckCircle2 className="mr-1 h-3 w-3" />Show</Badge> : <Badge>Store</Badge>}</td></tr>;
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid gap-3 md:grid-cols-3">
          <Insight icon={Clock} label="Fastest response" value="Coastal · 42 min" />
          <Insight icon={CheckCircle2} label="Best current cost" value="Horizon · $29,500" />
          <Insight icon={Send} label="AI negotiation draft" value="Ask Horizon to confirm FET and preserve price for 24h." />
        </section>
      </div>
      {notice && <div className="fixed bottom-5 right-5 rounded-lg bg-[var(--ink)] px-4 py-3 text-sm text-white shadow-xl">{notice}</div>}
    </AppShell>
  );
}

function Insight({ icon: Icon, label, value }) {
  return <article className="surface rounded-xl p-4"><div className="flex items-center gap-2 text-[var(--slate)]"><Icon className="h-4 w-4" /><p className="text-[11px] font-semibold uppercase tracking-[.08em]">{label}</p></div><p className="mt-3 text-sm font-semibold">{value}</p></article>;
}
