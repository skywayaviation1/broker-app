"use client";

import { useState } from "react";
import { CheckCircle2, Mail, Plus, ShieldCheck, Users } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { integrations, teamMembers, auditEvents } from "@/lib/system-data";
import { tenant } from "@/lib/seed";

const tabs = ["Integrations", "Team & permissions", "Inbound addresses", "Audit log"];

export default function SettingsPage() {
  const [tab, setTab] = useState(tabs[0]);
  const [notice, setNotice] = useState("");
  function act(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2500);
  }

  return (
    <AppShell title="Tenant settings" subtitle={`${tenant.name} · multi-user access, integrations, and compliance controls.`}>
      <div className="surface fade-in overflow-hidden rounded-xl">
        <nav className="scroll-thin flex overflow-x-auto border-b border-[var(--line)] px-4">
          {tabs.map((item) => <button key={item} onClick={() => setTab(item)} className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium ${tab === item ? "border-[var(--sky)] text-[var(--sky-deep)]" : "border-transparent text-[var(--slate)]"}`}>{item}</button>)}
        </nav>
        <div className="p-5">
          {tab === "Integrations" && (
            <section>
              <div className="mb-4 flex items-center justify-between"><div><h2 className="font-display text-lg font-semibold">Connected systems</h2><p className="text-sm text-[var(--slate)]">OAuth credentials are encrypted and isolated by tenant.</p></div><button onClick={() => act("Integration catalog opened")} className="inline-flex items-center gap-1.5 rounded-md bg-[var(--ink)] px-3 py-2 text-sm text-white"><Plus className="h-4 w-4" />Connect</button></div>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {integrations.map((integration) => <article key={integration.id} className="rounded-xl border border-[var(--line)] p-4"><div className="flex items-start justify-between"><div className="flex items-center gap-2"><span className="rounded-md bg-[var(--sky-soft)] p-2"><CheckCircle2 className="h-4 w-4 text-[var(--sky-deep)]" /></span><div><p className="text-sm font-semibold">{integration.name}</p><p className="text-[12px] text-[var(--slate)]">{integration.type}</p></div></div><Badge tone={integration.status === "connected" ? "emerald" : integration.status === "attention" ? "amber" : "sky"}>{integration.status}</Badge></div><p className="mt-4 text-sm">{integration.account}</p><p className="mt-1 text-[11px] text-[var(--slate)]">Last sync: {integration.lastSync}</p><button onClick={() => act(`${integration.name} connection settings opened`)} className="mt-3 text-[12px] font-medium text-[var(--sky-deep)]">Manage connection →</button></article>)}
              </div>
            </section>
          )}
          {tab === "Team & permissions" && (
            <section>
              <div className="mb-4 flex items-center justify-between"><div><h2 className="font-display text-lg font-semibold">Users and access</h2><p className="text-sm text-[var(--slate)]">Private, trip-shared, team-shared, company-shared, metadata-only, and restricted visibility.</p></div><button onClick={() => act("User invitation created")} className="inline-flex items-center gap-1.5 rounded-md bg-[var(--ink)] px-3 py-2 text-sm text-white"><Users className="h-4 w-4" />Invite user</button></div>
              <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-[var(--paper)] text-[11px] uppercase tracking-[.08em] text-[var(--slate)]"><tr><th className="px-4 py-2">User</th><th className="px-4 py-2">Role</th><th className="px-4 py-2">Team</th><th className="px-4 py-2">Message access</th><th className="px-4 py-2">Status</th></tr></thead><tbody>{teamMembers.map((member) => <tr key={member.id} className="border-t border-[var(--line-soft)]"><td className="px-4 py-3"><p className="font-medium">{member.name}</p><p className="text-[11px] text-[var(--slate)]">{member.email}</p></td><td className="px-4 py-3">{member.role}</td><td className="px-4 py-3">{member.team}</td><td className="px-4 py-3">{member.access}</td><td className="px-4 py-3"><Badge tone="emerald">{member.status}</Badge></td></tr>)}</tbody></table></div>
            </section>
          )}
          {tab === "Inbound addresses" && (
            <section className="max-w-3xl">
              <h2 className="font-display text-lg font-semibold">Email ingestion</h2>
              <p className="text-sm text-[var(--slate)]">Use full API connections, forwarding, or trip-specific BCC capture.</p>
              <div className="mt-5 space-y-3">
                <Address icon={Mail} label="Tenant forwarding address" value={tenant.inboundAddress} detail="Forward any company mailbox without OAuth." />
                <Address icon={Mail} label="Shared mailbox connection" value="charter@flyskyway.com" detail="Microsoft 365 · company-shared visibility." />
                <Address icon={Mail} label="Operator quote inbox" value="quotes@flyskyway.com" detail="Approved operators · attachment extraction enabled." />
                <Address icon={ShieldCheck} label="Trip BCC pattern" value="trip-{trip-number}@inbound.brokersuite.com" detail="Links communication directly to the matching trip." />
              </div>
            </section>
          )}
          {tab === "Audit log" && (
            <section>
              <h2 className="font-display text-lg font-semibold">Immutable activity log</h2>
              <p className="text-sm text-[var(--slate)]">Sensitive message access, AI writes, corrections, payments, and exports.</p>
              <ul className="mt-5 divide-y divide-[var(--line-soft)]">{auditEvents.map((event) => <li key={event.id} className="grid gap-2 py-3 text-sm sm:grid-cols-[180px_150px_1fr]"><span className="text-[var(--slate)]">{new Date(event.at).toLocaleString()}</span><span className="font-medium">{event.actor}</span><span><strong>{event.action}</strong> · {event.subject}<span className="block text-[12px] text-[var(--slate)]">{event.detail}</span></span></li>)}</ul>
            </section>
          )}
        </div>
      </div>
      {notice && <div className="fixed bottom-5 right-5 rounded-lg bg-[var(--ink)] px-4 py-3 text-sm text-white shadow-xl">{notice}</div>}
    </AppShell>
  );
}

function Address({ icon: Icon, label, value, detail }) {
  return <div className="flex gap-3 rounded-xl border border-[var(--line)] p-4"><span className="rounded-md bg-[var(--sky-soft)] p-2"><Icon className="h-4 w-4 text-[var(--sky-deep)]" /></span><div><p className="text-[12px] font-medium text-[var(--slate)]">{label}</p><p className="mt-1 font-mono text-sm">{value}</p><p className="mt-1 text-[12px] text-[var(--slate)]">{detail}</p></div></div>;
}
