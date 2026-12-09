import { motion } from 'framer-motion';

const ACCENT_MAP = {
  primary: 'from-brand-primary/20 to-rose-500/5 text-brand-primary dark:text-rose-300 border-brand-primary/20',
  emerald: 'from-emerald-500/20 to-emerald-500/5 text-emerald-600 dark:text-emerald-300 border-emerald-500/20',
  amber: 'from-amber-500/20 to-amber-500/5 text-amber-600 dark:text-amber-300 border-amber-500/20',
  sky: 'from-sky-500/20 to-sky-500/5 text-sky-600 dark:text-sky-300 border-sky-500/20',
  indigo: 'from-indigo-500/20 to-indigo-500/5 text-indigo-600 dark:text-indigo-300 border-indigo-500/20',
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
  const accentStyle = ACCENT_MAP[accent] || ACCENT_MAP.primary;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      transition={{ duration: 0.32, delay }}
      className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl transition-shadow duration-300 hover:border-brand-primary/30 hover:shadow-lg dark:border-white/10 dark:bg-slate-900/75"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
        </div>
        {Icon && (
          <motion.div
            whileHover={{ rotate: 6, scale: 1.06 }}
            transition={{ type: 'spring', stiffness: 320, damping: 18 }}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${accentStyle}`}
          >
            <Icon className="h-5 w-5" />
          </motion.div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          <span className="truncate text-slate-600 dark:text-slate-400">{subtitle}</span>
          {trend && (
            <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
              {trend}
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
}
