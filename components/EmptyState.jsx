"use client";

export function EmptyState({
  title,
  body,
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
      <p className="font-display text-lg text-[var(--ink)]">{title}</p>
      <p className="mt-1 max-w-md text-sm text-[var(--slate)]">{body}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 rounded-md bg-[var(--ink)] px-3 py-2 text-sm font-medium text-white"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function LoadingState({ label = "Loading live workspace…" }) {
  return (
    <div className="surface flex min-h-[320px] items-center justify-center rounded-xl text-sm text-[var(--slate)]">
      {label}
    </div>
  );
}

export function LiveBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-white px-2.5 py-1 text-[11px] text-[var(--slate)]">
      <span className="live-dot h-1.5 w-1.5 rounded-full bg-[var(--emerald)]" />
      Live database
    </span>
  );
}
