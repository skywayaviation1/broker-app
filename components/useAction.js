"use client";

import { useCallback, useState } from "react";
import { useWorkspace } from "@/components/WorkspaceProvider";

/**
 * Runs a mutating API call, refreshes the live workspace, and surfaces
 * pending/toast/error state so every button gives visible feedback.
 */
export function useAction() {
  const { refresh } = useWorkspace();
  const [pending, setPending] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  const run = useCallback(
    async (path, { method = "POST", body, successMessage } = {}) => {
      setPending(true);
      setError("");
      try {
        const response = await fetch(path, {
          method,
          headers: { "content-type": "application/json" },
          body: body ? JSON.stringify(body) : undefined,
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          setError(payload.message || payload.error || "Request failed");
          return { ok: false, payload };
        }
        await refresh();
        if (successMessage) {
          setToast(successMessage);
          window.setTimeout(() => setToast(""), 3000);
        }
        return { ok: true, payload };
      } catch (err) {
        setError(err.message || "Network error");
        return { ok: false };
      } finally {
        setPending(false);
      }
    },
    [refresh]
  );

  return { run, pending, toast, error, setError, setToast };
}

export function Toast({ message, tone = "ink" }) {
  if (!message) return null;
  const background = tone === "error" ? "var(--rose)" : "var(--ink)";
  return (
    <div
      className="fixed bottom-5 right-5 z-[60] rounded-lg px-4 py-2.5 text-sm text-white shadow-xl"
      style={{ background }}
      role="status"
    >
      {message}
    </div>
  );
}
