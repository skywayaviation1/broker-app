"use client";

import { useState } from "react";
import { Bot, Play, Plus, Power, Sparkles } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { automationRules } from "@/lib/system-data";

export default function AutomationPage() {
  const [rules, setRules] = useState(automationRules);
  const [notice, setNotice] = useState("");

  function toggle(id) {
    setRules((current) => current.map((rule) => rule.id === id ? { ...rule, enabled: !rule.enabled } : rule));
  }

  function act(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2500);
  }

  return (
    <AppShell
      title="Brokerage automation"
      subtitle="Tenant-controlled rules with human approval gates for customer and operator communication."
      actions={<button onClick={() => act("Rule builder opened with WHEN / AND / THEN steps")} className="inline-flex items-center gap-1.5 rounded-md bg-[var(--ink)] px-3 py-2 text-sm text-white"><Plus className="h-4 w-4" />New rule</button>}
    >
      <div className="fade-in grid gap-4 xl:grid-cols-[1fr_340px]">
        <section className="surface overflow-hidden rounded-xl">
          <header className="border-b border-[var(--line)] px-5 py-4">
            <h2 className="font-display text-lg font-semibold">Active rules</h2>
            <p className="text-[12px] text-[var(--slate)]">No-code controls for inbox, sourcing, service, and recovery.</p>
          </header>
          <ul>
            {rules.map((rule) => (
              <li key={rule.id} className="flex flex-wrap items-center gap-4 border-b border-[var(--line-soft)] px-5 py-4 last:border-0">
                <button onClick={() => toggle(rule.id)} className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${rule.enabled ? "bg-[var(--emerald-soft)] text-[var(--emerald)]" : "bg-[var(--line-soft)] text-[var(--slate)]"}`} aria-label={`Toggle ${rule.name}`}><Power className="h-4 w-4" /></button>
                <div className="min-w-[240px] flex-1">
                  <div className="flex items-center gap-2"><p className="text-sm font-semibold">{rule.name}</p><Badge tone={rule.enabled ? "emerald" : "neutral"}>{rule.enabled ? "enabled" : "paused"}</Badge></div>
                  <p className="mt-1 text-[12px] text-[var(--slate)]"><strong>WHEN</strong> {rule.trigger}</p>
                  <p className="text-[12px] text-[var(--slate)]"><strong>THEN</strong> {rule.action}</p>
                </div>
                <div className="text-right"><p className="font-semibold tabular-nums">{rule.runs}</p><p className="text-[11px] text-[var(--slate)]">runs</p></div>
                <button onClick={() => act(`${rule.name} tested against the latest 25 messages`)} className="inline-flex items-center gap-1 rounded-md border border-[var(--line)] px-2.5 py-1.5 text-[12px]"><Play className="h-3 w-3" />Test</button>
              </li>
            ))}
          </ul>
        </section>

        <aside className="space-y-4">
          <section className="surface rounded-xl p-5">
            <div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-[var(--sky)]" /><h2 className="font-display text-lg font-semibold">AI guardrails</h2></div>
            <dl className="mt-4 space-y-3 text-sm">
              <Guard label="Customer messages" value="Broker approval required" />
              <Guard label="Operator outreach" value="Broker approval required" />
              <Guard label="Draft trip creation" value="Automatic" />
              <Guard label="Quote extraction" value="Automatic + confidence review" />
              <Guard label="Payments" value="Finance approval required" />
              <Guard label="Recovery changes" value="Manager approval required" />
            </dl>
          </section>
          <section className="rounded-xl bg-[var(--ink)] p-5 text-white">
            <Bot className="h-5 w-5 text-[#9fd0e3]" />
            <h2 className="font-display mt-3 text-lg font-semibold">Automation report</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#c5d0dc]">215 messages structured this month. 38 trips created, 64 quotes extracted, and 19 duplicate requests prevented.</p>
            <p className="mt-4 text-2xl font-semibold">31.6 hours</p>
            <p className="text-[12px] text-[#9baaba]">Estimated broker time returned</p>
          </section>
        </aside>
      </div>
      {notice && <div className="fixed bottom-5 right-5 rounded-lg bg-[var(--ink)] px-4 py-3 text-sm text-white shadow-xl">{notice}</div>}
    </AppShell>
  );
}

function Guard({ label, value }) {
  return <div className="border-b border-[var(--line-soft)] pb-2 last:border-0"><dt className="text-[var(--slate)]">{label}</dt><dd className="mt-0.5 font-medium">{value}</dd></div>;
}
