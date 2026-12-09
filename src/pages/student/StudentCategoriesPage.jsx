import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ShieldCheck, Wrench } from 'lucide-react';
import { usePortalData } from '@/context/PortalDataContext';
import { PriorityBadge } from '@/components/dashboard/StatusBadge';

export default function StudentCategoriesPage() {
  const { categories } = usePortalData();

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {categories
        .filter((c) => c.isActive)
        .map((cat) => (
          <div
            key={cat.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-brand-primary/30 dark:border-white/10 dark:bg-slate-900/75"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary/15 text-brand-primary dark:text-rose-300">
                  <Wrench className="h-5 w-5" />
                </div>
                <PriorityBadge priority={cat.defaultPriority} />
              </div>

              <h3 className="mt-4 font-display text-base font-bold text-slate-900 dark:text-white">
                {cat.name}
              </h3>
              <p className="mt-0.5 text-xs font-semibold text-brand-primary dark:text-rose-300">
                {cat.department}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {cat.description}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-200/70 pt-3.5 text-xs dark:border-white/10">
              <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  SLA: {cat.slaHours}h
                </span>
                {cat.evidenceRequired && (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Photo rec.
                  </span>
                )}
              </div>

              <Link
                to={`/student/register?category=${cat.id}`}
                className="inline-flex items-center gap-1 font-semibold text-brand-primary hover:underline dark:text-rose-300"
              >
                <span>Report</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
    </div>
  );
}
