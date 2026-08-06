"use client";

import { useState } from "react";
import { Mail, Plus, ShieldCheck } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { LoadingState } from "@/components/EmptyState";
import { Modal, Field, SelectField, PrimaryButton, SecondaryButton } from "@/components/Modal";
import { useAction, Toast } from "@/components/useAction";
import { useWorkspace } from "@/components/WorkspaceProvider";

const tabs = ["Integrations", "Team & permissions", "Inbound addresses", "Audit log"];

export default function SettingsPage() {
  const { loading, tenant, integrations, brokers, mailboxes, auditEvents } = useWorkspace();
  const { run, pending, toast, error } = useAction();
  const [tab, setTab] = useState(tabs[0]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invite, setInvite] = useState({ name: "", email: "", role: "broker", team: "", access: "team_shared" });

  async function inviteUser(event) {
    event.preventDefault();
    const result = await run("/api/users", {
      body: { ...invite, team: invite.team || undefined },
      successMessage: "User invited",
    });
    if (result.ok) {
      setInviteOpen(false);
      setInvite({ name: "", email: "", role: "broker", team: "", access: "team_shared" });
    }
  }

  if (loading) {
    return (
      <AppShell title="Tenant settings">
        <LoadingState />
      </AppShell>
    );
  }

  return (
    <AppShell title="Tenant settings" subtitle={`${tenant.name} · access, integrations, and compliance controls.`}>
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
            <section>
              <div className="mb-4">
                <h2 className="font-display text-lg font-semibold">Connected systems</h2>
                <p className="text-sm text-[var(--slate)]">
                  Marking a system connected records the state here. Live OAuth requires tenant credentials.
                </p>
              </div>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {integrations.map((integration) => (
                  <article key={integration.id} className="rounded-xl border border-[var(--line)] p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold">{integration.name}</p>
                        <p className="text-[12px] text-[var(--slate)]">{integration.type}</p>
                      </div>
                      <Badge tone={integration.status === "connected" ? "emerald" : integration.status === "attention" ? "amber" : "neutral"}>
                        {integration.status}
                      </Badge>
                    </div>
                    <p className="mt-3 text-sm">{integration.account}</p>
                    {integration.lastSync && (
                      <p className="mt-1 text-[11px] text-[var(--slate)]">Last sync: {integration.lastSync}</p>
                    )}
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() =>
                        run("/api/integrations", {
                          method: "PATCH",
                          body: {
                            id: integration.id,
                            status: integration.status === "connected" ? "disconnected" : "connected",
                          },
                          successMessage:
                            integration.status === "connected"
                              ? `${integration.name} disconnected`
                              : `${integration.name} connected`,
                        })
                      }
                      className="mt-3 text-[12px] font-medium text-[var(--sky-deep)]"
                    >
                      {integration.status === "connected" ? "Disconnect" : "Connect"} →
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}

          {tab === "Team & permissions" && (
            <section>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold">Users and access</h2>
                  <p className="text-sm text-[var(--slate)]">
                    Private, trip-shared, team-shared, company-shared, metadata-only, and restricted visibility.
                  </p>
                </div>
                <PrimaryButton onClick={() => setInviteOpen(true)}>
                  <span className="inline-flex items-center gap-1.5">
                    <Plus className="h-4 w-4" />
                    Invite user
                  </span>
                </PrimaryButton>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[var(--paper)] text-[11px] uppercase tracking-[.08em] text-[var(--slate)]">
                    <tr>
                      <th className="px-4 py-2">User</th>
                      <th className="px-4 py-2">Role</th>
                      <th className="px-4 py-2">Team</th>
                      <th className="px-4 py-2">Message access</th>
                      <th className="px-4 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {brokers.map((member) => (
                      <tr key={member.id} className="border-t border-[var(--line-soft)]">
                        <td className="px-4 py-3">
                          <p className="font-medium">{member.name}</p>
                          <p className="text-[11px] text-[var(--slate)]">{member.email}</p>
                        </td>
                        <td className="px-4 py-3 capitalize">{member.role}</td>
                        <td className="px-4 py-3">{member.team || "—"}</td>
                        <td className="px-4 py-3">{(member.access || "").replaceAll("_", " ")}</td>
                        <td className="px-4 py-3">
                          <Badge tone={member.status === "active" ? "emerald" : "amber"}>{member.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === "Inbound addresses" && (
            <section className="max-w-3xl space-y-3">
              <h2 className="font-display text-lg font-semibold">Email ingestion</h2>
              <p className="text-sm text-[var(--slate)]">
                Use API connections, forwarding, or trip-specific BCC capture. Messages post to
                <code className="mx-1 rounded bg-[var(--paper)] px-1.5 py-0.5 text-[12px]">/api/webhooks/inbound-email</code>.
              </p>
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
            </section>
          )}

          {tab === "Audit log" && (
            <section>
              <h2 className="font-display text-lg font-semibold">Activity log</h2>
              <ul className="mt-4 divide-y divide-[var(--line-soft)]">
                {auditEvents.map((event) => (
                  <li key={event.id} className="grid gap-2 py-3 text-sm sm:grid-cols-[180px_140px_1fr]">
                    <span className="text-[var(--slate)]">{new Date(event.at).toLocaleString()}</span>
                    <span className="font-medium">{event.actor}</span>
                    <span>
                      <strong>{event.action}</strong> · {event.subject}
                      {event.detail && <span className="block text-[12px] text-[var(--slate)]">{event.detail}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite user"
        footer={
          <>
            <SecondaryButton type="button" onClick={() => setInviteOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" form="invite-form" disabled={pending}>
              {pending ? "Inviting…" : "Send invite"}
            </PrimaryButton>
          </>
        }
      >
        <form id="invite-form" onSubmit={inviteUser} className="space-y-3">
          <Field label="Name" required value={invite.name} onChange={(event) => setInvite({ ...invite, name: event.target.value })} />
          <Field label="Email" type="email" required value={invite.email} onChange={(event) => setInvite({ ...invite, email: event.target.value })} />
          <div className="grid gap-3 sm:grid-cols-2">
            <SelectField label="Role" value={invite.role} onChange={(event) => setInvite({ ...invite, role: event.target.value })}>
              <option value="broker">Broker</option>
              <option value="manager">Manager</option>
              <option value="operations">Operations</option>
              <option value="finance">Finance</option>
              <option value="admin">Admin</option>
              <option value="viewer">Viewer</option>
            </SelectField>
            <SelectField label="Message access" value={invite.access} onChange={(event) => setInvite({ ...invite, access: event.target.value })}>
              <option value="team_shared">Team shared</option>
              <option value="company_shared">Company shared</option>
              <option value="trip_shared">Trip shared</option>
              <option value="metadata_only">Metadata only</option>
              <option value="restricted">Restricted</option>
              <option value="private">Private</option>
            </SelectField>
          </div>
          <Field label="Team" value={invite.team} onChange={(event) => setInvite({ ...invite, team: event.target.value })} placeholder="Naples Sales" />
          {error && <p className="text-sm text-[var(--rose)]">{error}</p>}
        </form>
      </Modal>

      <Toast message={toast} />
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
