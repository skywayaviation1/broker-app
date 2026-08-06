"use client";

import { useState } from "react";
import { CheckCircle2, Mail, ShieldCheck, Users } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { LoadingState } from "@/components/EmptyState";
import { useWorkspace } from "@/components/WorkspaceProvider";

const tabs = ["Integrations", "Team & permissions", "Inbound addresses", "Audit log"];

export default function SettingsPage() {
  const { loading, tenant, integrations, brokers, mailboxes, auditEvents } = useWorkspace();
  const [tab, setTab] = useState(tabs[0]);

  if (loading) {
    return (
      <AppShell title="Tenant settings">
        <LoadingState />
      </AppShell>
    );
  }

  return (
    <AppShell title="Tenant settings" subtitle={`${tenant.name} · live multi-user access, integrations, and compliance controls.`}>
      <div className="surface fade-in overflow-hidden rounded-xl">
        <nav className="scroll-thin flex overflow-x-auto border-b border-[var(--line)] px-4">
          {tabs.map((item) => (
            <button
              key={item}
              onClick={() => setTab(item)}
              className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium ${
                tab === item ? "border-[var(--sky)] text-[var(--sky-deep)]" : "border-transparent text-[var(--slate)]"
              }`}
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="p-5">
          {tab === "Integrations" && (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {integrations.map((integration) => (
                <article key={integration.id} className="rounded-xl border border-[var(--line)] p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-semibold">{integration.name}</p>
                      <p className="text-[12px] text-[var(--slate)]">{integration.type}</p>
                    </div>
                    <Badge tone={integration.status === "connected" ? "emerald" : "neutral"}>{integration.status}</Badge>
                  </div>
                  <p className="mt-4 text-sm">{integration.account}</p>
                </article>
              ))}
            </div>
          )}
          {tab === "Team & permissions" && (
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--paper)] text-[11px] uppercase tracking-[.08em] text-[var(--slate)]">
                <tr>
                  <th className="px-4 py-2">User</th>
                  <th className="px-4 py-2">Role</th>
                  <th className="px-4 py-2">Team</th>
                  <th className="px-4 py-2">Access</th>
                </tr>
              </thead>
              <tbody>
                {brokers.map((member) => (
                  <tr key={member.id} className="border-t border-[var(--line-soft)]">
                    <td className="px-4 py-3">
                      <p className="font-medium">{member.name}</p>
                      <p className="text-[11px] text-[var(--slate)]">{member.email}</p>
                    </td>
                    <td className="px-4 py-3">{member.role}</td>
                    <td className="px-4 py-3">{member.team}</td>
                    <td className="px-4 py-3">{member.access}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {tab === "Inbound addresses" && (
            <div className="max-w-3xl space-y-3">
              <Address icon={Mail} label="Tenant forwarding address" value={tenant.inboundAddress} detail="Forward any company mailbox without OAuth." />
              {mailboxes.map((mailbox) => (
                <Address
                  key={mailbox.id}
                  icon={mailbox.provider === "forwarding" ? ShieldCheck : Mail}
                  label={`${mailbox.provider} · ${mailbox.connectionType}`}
                  value={mailbox.mailbox}
                  detail={`Visibility: ${mailbox.visibility} · ${mailbox.status}`}
                />
              ))}
            </div>
          )}
          {tab === "Audit log" && (
            <ul className="divide-y divide-[var(--line-soft)]">
              {auditEvents.map((event) => (
                <li key={event.id} className="grid gap-2 py-3 text-sm sm:grid-cols-[180px_150px_1fr]">
                  <span className="text-[var(--slate)]">{new Date(event.at).toLocaleString()}</span>
                  <span className="font-medium">{event.actor}</span>
                  <span>
                    <strong>{event.action}</strong> · {event.subject}
                    <span className="block text-[12px] text-[var(--slate)]">{event.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AppShell>
  );
}

function Address({ icon: Icon, label, value, detail }) {
  return (
    <div className="flex gap-3 rounded-xl border border-[var(--line)] p-4">
      <span className="rounded-md bg-[var(--sky-soft)] p-2">
        <Icon className="h-4 w-4 text-[var(--sky-deep)]" />
      </span>
      <div>
        <p className="text-[12px] font-medium text-[var(--slate)]">{label}</p>
        <p className="mt-1 font-mono text-sm">{value}</p>
        <p className="mt-1 text-[12px] text-[var(--slate)]">{detail}</p>
      </div>
    </div>
  );
}
