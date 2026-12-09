import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, UserCheck } from 'lucide-react';
import { usePortalData } from '@/context/PortalDataContext';
import { PriorityBadge, StatusBadge } from '@/components/dashboard/StatusBadge';
import EmptyState from '@/components/dashboard/EmptyState';

export default function AdminComplaintsPage() {
  const { complaints } = usePortalData();
  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState('ALL');
  const [status, setStatus] = useState('ALL');

  const filtered = useMemo(() => {
    return complaints
      .filter((c) => (priority === 'ALL' ? true : c.priority === priority))
      .filter((c) => (status === 'ALL' ? true : c.status === status))
      .filter((c) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          c.id.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.studentName.toLowerCase().includes(q) ||
          c.locationLabel.toLowerCase().includes(q)
        );
      });
  }, [complaints, priority, status, search]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search queue by ticket ID, student, title, or block..."
            className="w-full rounded-xl border border-slate-300/80 bg-white/85 py-2 pl-10 pr-3.5 text-xs text-slate-900 outline-none focus:border-brand-primary dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
          />
        </div>

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="rounded-xl border border-slate-300/80 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-white/15 dark:bg-slate-950 dark:text-slate-200"
        >
          <option value="ALL">All Priorities</option>
          <option value="CRITICAL">CRITICAL</option>
          <option value="HIGH">HIGH</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="LOW">LOW</option>
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-slate-300/80 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-white/15 dark:bg-slate-950 dark:text-slate-200"
        >
          <option value="ALL">All Statuses</option>
          <option value="SUBMITTED">SUBMITTED</option>
          <option value="ASSIGNED">ASSIGNED</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="RESOLVED">RESOLVED</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No tickets in queue" description="Adjust priority or status filters." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/85 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3.5">Ticket</th>
                  <th className="px-4 py-3.5">Complaint &amp; Location</th>
                  <th className="px-4 py-3.5">Reporter</th>
                  <th className="px-4 py-3.5">Priority</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Assignee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
                {filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70 dark:hover:bg-white/5">
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono font-bold text-brand-primary dark:text-rose-300">
                      {t.id}
                    </td>
                    <td className="max-w-xs px-4 py-3.5">
                      <p className="truncate font-semibold text-slate-900 dark:text-white">{t.title}</p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {t.locationLabel}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700 dark:text-slate-300">
                      {t.studentName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      {t.assigneeName ? (
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {t.assigneeName}
                        </span>
                      ) : (
                        <Link
                          to="/admin/assign"
                          className="inline-flex items-center gap-1 rounded-lg bg-brand-primary/15 px-2.5 py-1 text-[11px] font-semibold text-brand-primary dark:text-rose-300"
                        >
                          <UserCheck className="h-3 w-3" />
                          <span>Assign</span>
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
