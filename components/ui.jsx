export function Badge({ children, tone = "neutral" }) {
  const tones = {
    neutral: "bg-[var(--line-soft)] text-[var(--ink-soft)]",
    sky: "bg-[var(--sky-soft)] text-[var(--sky-deep)]",
    amber: "bg-[var(--amber-soft)] text-[var(--amber)]",
    rose: "bg-[var(--rose-soft)] text-[var(--rose)]",
    emerald: "bg-[var(--emerald-soft)] text-[var(--emerald)]",
  };
  return (
    <span
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function ConfidenceBar({ value }) {
  const pct = Math.round((value || 0) * 100);
  const tone =
    pct >= 85 ? "bg-[var(--emerald)]" : pct >= 70 ? "bg-[var(--amber)]" : "bg-[var(--rose)]";
  return (
    <div className="flex items-center gap-2 min-w-[72px]">
      <div className="h-1.5 flex-1 rounded-full bg-[var(--line-soft)] overflow-hidden">
        <div className={`h-full ${tone}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[11px] tabular-nums text-[var(--slate)] w-8">{pct}%</span>
    </div>
  );
}

export function UrgencyPill({ value }) {
  const tone = value >= 85 ? "rose" : value >= 70 ? "amber" : "neutral";
  return <Badge tone={tone}>{value}</Badge>;
}

export function EmptyState({ title, body }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
      <p className="font-display text-lg text-[var(--ink)]">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-[var(--slate)]">{body}</p>
    </div>
  );
}
