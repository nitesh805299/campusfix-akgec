const STATUS_CONFIG = {
  SUBMITTED: {
    label: 'Submitted',
    classes: 'border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300',
    dot: 'bg-sky-500',
  },
  UNDER_REVIEW: {
    label: 'Under Review',
    classes: 'border-violet-500/25 bg-violet-500/10 text-violet-700 dark:text-violet-300',
    dot: 'bg-violet-500',
  },
  ASSIGNED: {
    label: 'Assigned',
    classes: 'border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
    dot: 'bg-indigo-500',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    classes: 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300',
    dot: 'bg-amber-500',
  },
  ON_HOLD: {
    label: 'On Hold',
    classes: 'border-orange-500/25 bg-orange-500/10 text-orange-700 dark:text-orange-300',
    dot: 'bg-orange-500',
  },
  RESOLVED: {
    label: 'Resolved',
    classes: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
  CLOSED: {
    label: 'Closed',
    classes: 'border-zinc-400/30 bg-zinc-500/10 text-zinc-700 dark:text-zinc-300',
    dot: 'bg-zinc-400',
  },
  REOPENED: {
    label: 'Reopened',
    classes: 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300',
    dot: 'bg-rose-500',
  },
};

const PRIORITY_CONFIG = {
  CRITICAL: 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300',
  HIGH: 'border-orange-500/35 bg-orange-500/10 text-orange-700 dark:text-orange-300',
  MEDIUM: 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  LOW: 'border-zinc-400/30 bg-zinc-500/10 text-zinc-700 dark:text-zinc-300',
};

export function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.SUBMITTED;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${cfg.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const key = String(priority || 'MEDIUM').toUpperCase();
  const classes = PRIORITY_CONFIG[key] || PRIORITY_CONFIG.MEDIUM;
  return (
    <span
      className={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${classes}`}
    >
      {key}
    </span>
  );
}
