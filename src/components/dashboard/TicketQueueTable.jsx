import { useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { PRIORITIES, TICKET_STATUSES } from '@/backend';
import { PriorityBadge, StatusBadge } from './StatusBadge';
import EmptyState from './EmptyState';
import TicketWorkbenchModal from './TicketWorkbenchModal';

export default function TicketQueueTable({
  tickets = [],
  emptyTitle = 'No tickets found',
  emptyDescription = 'Adjust search or filter criteria.',
  emptyAction = null,
  showOverdueFilter = false,
  queueMeta = null,
  onFetchQueue = null,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [activeTicketId, setActiveTicketId] = useState(null);
  const [page, setPage] = useState(1);

  const handleToggleOverdue = async () => {
    const next = !overdueOnly;
    setOverdueOnly(next);
    setPage(1);
    if (onFetchQueue) {
      await onFetchQueue({
        page: 1,
        page_size: 20,
        ...(next ? { is_overdue: true } : {}),
        ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
        ...(priorityFilter !== 'ALL' ? { priority: priorityFilter } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
      });
    }
  };

  const handlePageChange = async (nextPage) => {
    if (!onFetchQueue || nextPage < 1) return;
    setPage(nextPage);
    await onFetchQueue({
      page: nextPage,
      page_size: 20,
      ...(overdueOnly ? { is_overdue: true } : {}),
      ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
      ...(priorityFilter !== 'ALL' ? { priority: priorityFilter } : {}),
      ...(search.trim() ? { search: search.trim() } : {}),
    });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets
      .filter((t) => (statusFilter === 'ALL' ? true : t.status === statusFilter))
      .filter((t) => (priorityFilter === 'ALL' ? true : t.priority === priorityFilter))
      .filter((t) => {
        if (!overdueOnly) return true;
        if (!t.due_at || ['RESOLVED', 'CLOSED'].includes(t.status)) return false;
        return new Date(t.due_at) < new Date();
      })
      .filter((t) => {
        if (!q) return true;
        return (
          String(t.ticket_code || t.id).toLowerCase().includes(q) ||
          String(t.title || '').toLowerCase().includes(q) ||
          String(t.locationLabel || t.location_name || '').toLowerCase().includes(q) ||
          String(t.categoryName || t.category_name || '').toLowerCase().includes(q)
        );
      });
  }, [tickets, search, statusFilter, priorityFilter, overdueOnly]);

  return (
    <div className="space-y-4">
      <div
        className={`grid grid-cols-1 gap-3 rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/90 ${
          showOverdueFilter ? 'md:grid-cols-5' : 'md:grid-cols-4'
        }`}
      >
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by CF code, title, category or location..."
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-xs text-zinc-900 outline-none focus:border-brand-primary dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-700 outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
        >
          <option value="ALL">All Statuses</option>
          {TICKET_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st.replace(/_/g, ' ')}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-700 outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
        >
          <option value="ALL">All Priorities</option>
          {PRIORITIES.map((pr) => (
            <option key={pr} value={pr}>
              {pr}
            </option>
          ))}
        </select>

        {showOverdueFilter && (
          <button
            type="button"
            onClick={handleToggleOverdue}
            className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
              overdueOnly
                ? 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
            }`}
          >
            {overdueOnly ? 'Overdue Only ✓' : 'Filter Overdue'}
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
      ) : (
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/90">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-3">Ticket Code</th>
                  <th className="px-4 py-3">Issue &amp; Location</th>
                  <th className="px-4 py-3">Department / Category</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {filtered.map((t) => (
                  <tr
                    key={t.id}
                    className="transition hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono font-semibold text-brand-primary dark:text-rose-400">
                      {t.ticket_code || t.id}
                    </td>
                    <td className="max-w-xs px-4 py-3">
                      <p className="truncate font-semibold text-zinc-950 dark:text-zinc-100">
                        {t.title}
                      </p>
                      <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                        {t.locationLabel || t.location_name}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-zinc-600 dark:text-zinc-300">
                      <p className="font-medium">{t.categoryName || t.category_name}</p>
                      {t.departmentName && (
                        <p className="text-[10px] text-zinc-400">{t.departmentName}</p>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setActiveTicketId(t.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-zinc-800 transition hover:border-brand-primary hover:text-brand-primary dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:border-rose-500"
                      >
                        <span>Open</span>
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {queueMeta && (queueMeta.next || queueMeta.previous) && onFetchQueue && (
        <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-900/90">
          <span className="text-zinc-500">
            Page {page} · {queueMeta.count} total ticket(s)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!queueMeta.previous}
              onClick={() => handlePageChange(page - 1)}
              className="rounded-lg border border-zinc-200 px-3 py-1 font-semibold text-zinc-700 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-200"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={!queueMeta.next}
              onClick={() => handlePageChange(page + 1)}
              className="rounded-lg border border-zinc-200 px-3 py-1 font-semibold text-zinc-700 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-200"
            >
              Next
            </button>
          </div>
        </div>
      )}

      <TicketWorkbenchModal
        ticketId={activeTicketId}
        isOpen={Boolean(activeTicketId)}
        onClose={() => setActiveTicketId(null)}
      />
    </div>
  );
}
