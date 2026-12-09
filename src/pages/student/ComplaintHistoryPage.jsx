import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Star } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { usePortalData } from '@/context/PortalDataContext';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import EmptyState from '@/components/dashboard/EmptyState';

export default function ComplaintHistoryPage() {
  const { user } = useAuth();
  const { complaints } = usePortalData();

  const resolvedList = useMemo(
    () =>
      complaints.filter(
        (c) =>
          (c.status === 'RESOLVED' || c.status === 'CLOSED') &&
          (!user?.id || c.studentId === user.id || c.studentEmail === user.email)
      ),
    [complaints, user]
  );

  if (resolvedList.length === 0) {
    return (
      <EmptyState
        icon={CheckCircle2}
        title="No resolved complaints yet"
        description="Resolved and closed maintenance complaints will be archived here for future reference."
      />
    );
  }

  return (
    <div className="space-y-4">
      {resolvedList.map((item) => (
        <div
          key={item.id}
          className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-brand-primary dark:text-rose-300">
                  {item.id}
                </span>
                <StatusBadge status={item.status} />
              </div>
              <h3 className="mt-1.5 font-display text-base font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {item.locationLabel} · Resolved by {item.assigneeName || 'Maintenance Wing'}
              </p>
            </div>

            {item.feedback ? (
              <div className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-600 dark:text-amber-300">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span>{item.feedback.rating}/5 Rated</span>
              </div>
            ) : (
              <Link
                to="/student/feedback"
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary/15 px-3.5 py-2 text-xs font-semibold text-brand-primary transition hover:bg-brand-primary/25 dark:text-rose-300"
              >
                <Star className="h-3.5 w-3.5" />
                <span>Rate Resolution</span>
              </Link>
            )}
          </div>

          {item.completionNotes && (
            <p className="mt-3 rounded-xl bg-slate-100/80 px-3.5 py-2.5 text-xs text-slate-700 dark:bg-white/5 dark:text-slate-300">
              <strong className="font-semibold">Resolution Summary:</strong> {item.completionNotes}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
