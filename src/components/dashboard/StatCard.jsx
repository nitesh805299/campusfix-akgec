import { motion } from 'framer-motion';

const ACCENT_ICON = {
  primary: 'text-brand-primary dark:text-rose-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  amber: 'text-amber-600 dark:text-amber-400',
  sky: 'text-sky-600 dark:text-sky-400',
  indigo: 'text-indigo-600 dark:text-indigo-400',
};

export default function StatCard({
  title,
  value,
  subtitle,
  trend,
  icon: Icon,
  accent = 'primary',
  delay = 0,
}) {
  const iconColor = ACCENT_ICON[accent] || ACCENT_ICON.primary;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay }}
      className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/90 dark:hover:border-zinc-700"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {title}
          </p>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight text-zinc-950 tabular-nums dark:text-white">
            {value}
          </p>
        </div>
        {Icon && (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
            <Icon className={`h-4 w-4 ${iconColor}`} />
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-zinc-100 pt-2.5 text-[11px] dark:border-zinc-800/80">
          <span className="truncate text-zinc-500 dark:text-zinc-400">{subtitle}</span>
          {trend && (
            <span className="shrink-0 font-mono font-semibold text-zinc-700 dark:text-zinc-300">
              {trend}
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
}
