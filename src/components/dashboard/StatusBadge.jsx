const STATUS_CONFIG = {
  SUBMITTED: {
    label: 'Submitted',
    classes:
      'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:border-sky-400/30 dark:bg-sky-500/15 dark:text-sky-300',
    dot: 'bg-sky-500',
  },
  ASSIGNED: {
    label: 'Assigned',
    classes:
      'border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-300',
    dot: 'bg-indigo-500',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    classes:
      'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300',
    dot: 'bg-amber-500',
  },
  ON_HOLD: {
    label: 'On Hold',
    classes:
      'border-orange-500/30 bg-orange-500/10 text-orange-700 dark:border-orange-400/30 dark:bg-orange-500/15 dark:text-orange-300',
    dot: 'bg-orange-500',
  },
  RESOLVED: {
    label: 'Resolved',
    classes:
      'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
  CLOSED: {
    label: 'Closed',
    classes:
      'border-slate-500/30 bg-slate-500/10 text-slate-700 dark:border-slate-400/30 dark:bg-slate-500/15 dark:text-slate-300',
    dot: 'bg-slate-400',
  },
  REJECTED: {
    label: 'Rejected',
    classes:
      'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-300',
    dot: 'bg-rose-500',
  },
};

const PRIORITY_CONFIG = {
  CRITICAL:
    'border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300',
  HIGH: 'border-orange-500/40 bg-orange-500/15 text-orange-700 dark:text-orange-300',
  MEDIUM: 'border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300',
  LOW: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
};

export function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.SUBMITTED;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cfg.classes}`}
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
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${classes}`}
    >
      {key}
    </span>
  );
}
