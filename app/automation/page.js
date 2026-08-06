"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import { Badge } from "@/components/ui";
import { LoadingState } from "@/components/EmptyState";
import { useWorkspace } from "@/components/WorkspaceProvider";

export default function AutomationPage() {
  const { loading, automationRules, refresh } = useWorkspace();
  const [toast, setToast] = useState("");

  async function toggle(rule) {
    await fetch("/api/automation", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: rule.id, enabled: !rule.enabled }),
    });
    await refresh();
    setToast(`${rule.name} ${rule.enabled ? "paused" : "enabled"}`);
  }

  if (loading) {
    return (
      <AppShell title="Brokerage automation">
        <LoadingState />
      </AppShell>
    );
  }

  return (
    <AppShell title="Brokerage automation" subtitle="Tenant rules with human approval gates. No demo run history.">
      <div className="surface overflow-hidden rounded-xl">
        <ul>
          {automationRules.map((rule) => (
            <li key={rule.id} className="flex flex-wrap items-center gap-4 border-b border-[var(--line-soft)] px-5 py-4 last:border-0">
              <button
                onClick={() => toggle(rule)}
                className={`rounded-md px-3 py-1.5 text-sm ${
                  rule.enabled ? "bg-[var(--emerald-soft)] text-[var(--emerald)]" : "bg-[var(--line-soft)] text-[var(--slate)]"
                }`}
              >
                {rule.enabled ? "Enabled" : "Paused"}
              </button>
              <div className="min-w-[240px] flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold">{rule.name}</p>
                  <Badge>{rule.runs} runs</Badge>
                </div>
                <p className="mt-1 text-[12px] text-[var(--slate)]">
                  <strong>WHEN</strong> {rule.trigger}
                </p>
                <p className="text-[12px] text-[var(--slate)]">
                  <strong>THEN</strong> {rule.action}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      {toast && <div className="fixed bottom-5 right-5 rounded-lg bg-[var(--ink)] px-4 py-2.5 text-sm text-white">{toast}</div>}
    </AppShell>
  );
}
