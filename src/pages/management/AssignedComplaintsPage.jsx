import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { usePortalData } from '@/context/PortalDataContext';
import { PriorityBadge, StatusBadge } from '@/components/dashboard/StatusBadge';
import EmptyState from '@/components/dashboard/EmptyState';

export default function AssignedComplaintsPage() {
  const { complaints } = usePortalData();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const list = useMemo(() => {
    return complaints
      .filter((c) => c.assigneeId || c.status !== 'SUBMITTED')
      .filter((c) => (statusFilter === 'ALL' ? true : c.status === statusFilter))
      .filter((c) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          c.id.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.locationLabel.toLowerCase().includes(q)
        );
      });
  }, [complaints, statusFilter, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assigned tasks by ticket ID or block..."
            className="w-full rounded-xl border border-slate-300/80 bg-white/85 py-2 pl-10 pr-3.5 text-xs text-slate-900 outline-none dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['ALL', 'ASSIGNED', 'IN_PROGRESS', 'ON_HOLD', 'RESOLVED'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${
                statusFilter === st
                  ? 'bg-brand-primary text-white'
                  : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState title="No assigned tasks found" description="Try another status filter." />
      ) : (
        <div className="space-y-3">
          {list.map((t) => (
            <div
              key={t.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-brand-primary dark:text-rose-300">
                    {t.id}
                  </span>
                  <PriorityBadge priority={t.priority} />
                  <StatusBadge status={t.status} />
                </div>
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  {t.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.locationLabel} · Assigned to {t.assigneeName || 'Maintenance Team'}
                </p>
              </div>
              <Link
                to="/management/progress"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-primary/15 px-3.5 py-2 text-xs font-semibold text-brand-primary transition hover:bg-brand-primary/25 dark:text-rose-300"
              >
                <span>Update Progress</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
