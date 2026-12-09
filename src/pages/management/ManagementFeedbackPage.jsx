import { Star } from 'lucide-react';
import { usePortalData } from '@/context/PortalDataContext';
import EmptyState from '@/components/dashboard/EmptyState';

export default function ManagementFeedbackPage() {
  const { complaints } = usePortalData();
  const ratedTickets = complaints.filter((c) => Boolean(c.feedback));

  if (ratedTickets.length === 0) {
    return (
      <EmptyState
        icon={Star}
        title="No student feedback yet"
        description="Ratings submitted by AKGEC students for resolved tickets will appear here."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {ratedTickets.map((t) => (
        <div
          key={t.id}
          className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-brand-primary dark:text-rose-300">
              {t.id}
            </span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`h-4 w-4 ${
                    s <= t.feedback.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>

          <h3 className="mt-2 font-display text-sm font-bold text-slate-900 dark:text-white">
            {t.title}
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {t.locationLabel} · Student: {t.studentName}
          </p>

          <p className="mt-3 rounded-xl bg-slate-100/80 p-3 text-xs italic text-slate-700 dark:bg-white/5 dark:text-slate-200">
            "{t.feedback.comment}"
          </p>
        </div>
      ))}
    </div>
  );
}
