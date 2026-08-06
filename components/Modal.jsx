"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

export function Modal({ open, onClose, title, children, footer }) {
  useEffect(() => {
    if (!open) return undefined;
    function onKey(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="surface w-full max-w-lg rounded-xl shadow-2xl">
        <header className="flex items-center justify-between border-b border-[var(--line)] px-5 py-3.5">
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded p-1 text-[var(--slate)] hover:bg-[var(--line-soft)]">
            <X className="h-4 w-4" />
          </button>
        </header>
        <div className="scroll-thin max-h-[70vh] overflow-y-auto px-5 py-4">{children}</div>
        {footer && <footer className="flex justify-end gap-2 border-t border-[var(--line)] px-5 py-3">{footer}</footer>}
      </div>
    </div>
  );
}

export function Field({ label, hint, ...props }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-[12px] font-medium text-[var(--slate)]">{label}</span>
      <input
        className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--sky)]"
        {...props}
      />
      {hint && <span className="mt-1 block text-[11px] text-[var(--slate)]">{hint}</span>}
    </label>
  );
}

export function SelectField({ label, children, ...props }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-[12px] font-medium text-[var(--slate)]">{label}</span>
      <select
        className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--sky)]"
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function TextareaField({ label, ...props }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-[12px] font-medium text-[var(--slate)]">{label}</span>
      <textarea
        className="w-full rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--sky)]"
        {...props}
      />
    </label>
  );
}

export function PrimaryButton({ children, ...props }) {
  return (
    <button
      className="rounded-md bg-[var(--ink)] px-3 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
      {...props}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({ children, ...props }) {
  return (
    <button
      className="rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm font-medium text-[var(--ink-soft)] transition-colors hover:bg-[var(--paper)] disabled:opacity-40"
      {...props}
    >
      {children}
    </button>
  );
}
