export function CardSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl border border-slate-200/80 bg-white/80 p-5 dark:border-white/10 dark:bg-slate-900/70"
        >
          <div className="flex items-start justify-between">
            <div className="space-y-3">
              <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-8 w-16 rounded bg-slate-200 dark:bg-slate-700" />
            </div>
            <div className="h-11 w-11 rounded-xl bg-slate-200 dark:bg-slate-700" />
          </div>
          <div className="mt-4 h-3 w-32 rounded bg-slate-200 dark:bg-slate-700" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="animate-pulse space-y-3 rounded-2xl border border-slate-200/80 bg-white/80 p-5 dark:border-white/10 dark:bg-slate-900/70">
      <div className="h-5 w-44 rounded bg-slate-200 dark:bg-slate-700" />
      <div className="space-y-2.5 pt-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-12 w-full rounded-xl bg-slate-100 dark:bg-slate-800/80" />
        ))}
      </div>
    </div>
  );
}
