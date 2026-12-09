import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Eye, PlusCircle, Search } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { usePortalData } from '@/context/PortalDataContext';
import { PriorityBadge, StatusBadge } from '@/components/dashboard/StatusBadge';
import EmptyState from '@/components/dashboard/EmptyState';
import Modal from '@/components/dashboard/Modal';
import { AttachmentPreviewGrid } from '@/components/dashboard/AttachmentUploader';

export default function MyComplaintsPage() {
  const { user } = useAuth();
  const { complaints } = usePortalData();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedTicket, setSelectedTicket] = useState(null);

  const filtered = useMemo(() => {
    return complaints
      .filter((c) => !user?.id || c.studentId === user.id || c.studentEmail === user.email)
      .filter((c) => (statusFilter === 'ALL' ? true : c.status === statusFilter))
      .filter((c) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          c.id.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.locationLabel.toLowerCase().includes(q) ||
          c.categoryName.toLowerCase().includes(q)
        );
      });
  }, [complaints, user, statusFilter, search]);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Ticket ID, title, category, or AKGEC block..."
            className="w-full rounded-xl border border-slate-300/80 bg-white/85 py-2 pl-10 pr-3.5 text-xs text-slate-900 outline-none focus:border-brand-primary dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'SUBMITTED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${
                statusFilter === st
                  ? 'bg-brand-primary text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/15'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Table / Empty */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No matching complaints"
          description="Try clearing your filter or register a new campus maintenance complaint."
          action={
            <Link
              to="/student/register"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Register Complaint</span>
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/85 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3.5">Ticket</th>
                  <th className="px-4 py-3.5">Issue &amp; Location</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Priority</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
                {filtered.map((t) => (
                  <tr key={t.id} className="transition hover:bg-slate-50/70 dark:hover:bg-white/5">
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono font-bold text-brand-primary dark:text-rose-300">
                      {t.id}
                    </td>
                    <td className="max-w-xs px-4 py-3.5">
                      <p className="truncate font-semibold text-slate-900 dark:text-white">
                        {t.title}
                      </p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {t.locationLabel}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-600 dark:text-slate-300">
                      {t.categoryName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedTicket(t)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
                        >
                          <Eye className="h-3 w-3" />
                          <span>Details</span>
                        </button>
                        <Link
                          to={`/student/tracking?ticket=${t.id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-brand-primary/10 px-2.5 py-1 text-[11px] font-semibold text-brand-primary hover:bg-brand-primary/20 dark:text-rose-300"
                        >
                          <Activity className="h-3 w-3" />
                          <span>Track</span>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedTicket)}
        onClose={() => setSelectedTicket(null)}
        title={selectedTicket?.id || 'Complaint Details'}
        subtitle={selectedTicket?.locationLabel}
      >
        {selectedTicket && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={selectedTicket.status} />
              <PriorityBadge priority={selectedTicket.priority} />
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                {selectedTicket.categoryName}
              </span>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 dark:text-white">{selectedTicket.title}</h4>
              <p className="mt-1.5 leading-relaxed text-slate-600 dark:text-slate-300">
                {selectedTicket.description}
              </p>
            </div>
            <div className="rounded-xl bg-slate-100/80 p-3 dark:bg-white/5">
              <span className="text-slate-500 dark:text-slate-400">Assigned Technician: </span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {selectedTicket.assigneeName || 'Pending Admin Assignment'}
              </span>
            </div>
            {selectedTicket.attachments?.length > 0 && (
              <div>
                <p className="mb-2 font-semibold text-slate-800 dark:text-slate-200">
                  Uploaded Attachments ({selectedTicket.attachments.length})
                </p>
                <AttachmentPreviewGrid attachments={selectedTicket.attachments} />
              </div>
            )}
            {selectedTicket.completionNotes && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-emerald-900 dark:text-emerald-200">
                <p className="font-semibold">Resolution Notes</p>
                <p className="mt-1">{selectedTicket.completionNotes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
