import { useState } from 'react';
import { ArrowBigUp, MapPin, Search } from 'lucide-react';
import { usePortalData } from '@/context/PortalDataContext';
import { useToast } from '@/hooks/useToast';
import { PriorityBadge, StatusBadge } from './StatusBadge';
import EmptyState from './EmptyState';

export default function CommonAreaBoard() {
  const {
    commonAreaTickets,
    commonAreaMeta,
    categories,
    locations,
    departments,
    fetchCommonArea,
    toggleCommonAreaUpvote,
  } = usePortalData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [page, setPage] = useState(1);

  const runFilter = (nextPage, nextSearch, nextCat, nextLoc, nextDept) => {
    setPage(nextPage);
    const params = {
      page: nextPage,
      page_size: 30,
      ...(nextSearch.trim() ? { search: nextSearch.trim() } : {}),
      ...(nextCat ? { category: nextCat } : {}),
      ...(nextLoc ? { location: nextLoc } : {}),
      ...(nextDept ? { department: nextDept } : {}),
    };
    fetchCommonArea(params).catch(() => {});
  };

  const handleUpvote = async (ticket) => {
    try {
      await toggleCommonAreaUpvote(ticket.id, Boolean(ticket.has_upvoted));
      showToast({
        type: 'success',
        title: ticket.has_upvoted ? 'Upvote Removed' : 'Upvoted Common-Area Issue',
        message: ticket.ticket_code || ticket.id,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Upvote Failed',
        message: err.message,
      });
    }
  };

  const filtered = commonAreaTickets.filter((t) => {
    const q = search.trim().toLowerCase();
    if (categoryFilter && t.category !== categoryFilter) return false;
    if (locationFilter && t.location !== locationFilter) return false;
    if (departmentFilter && t.department !== departmentFilter) return false;
    if (!q) return true;
    return (
      String(t.ticket_code || t.id).toLowerCase().includes(q) ||
      String(t.title || '').toLowerCase().includes(q) ||
      String(t.location_name || t.locationLabel || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/90 md:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              const val = e.target.value;
              setSearch(val);
              runFilter(1, val, categoryFilter, locationFilter, departmentFilter);
            }}
            placeholder="Search common-area issues..."
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-xs text-zinc-900 outline-none focus:border-brand-primary dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => {
            const val = e.target.value;
            setCategoryFilter(val);
            runFilter(1, search, val, locationFilter, departmentFilter);
          }}
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={locationFilter}
          onChange={(e) => {
            const val = e.target.value;
            setLocationFilter(val);
            runFilter(1, search, categoryFilter, val, departmentFilter);
          }}
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
        >
          <option value="">All Locations</option>
          {locations.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label}
            </option>
          ))}
        </select>
        <select
          value={departmentFilter}
          onChange={(e) => {
            const val = e.target.value;
            setDepartmentFilter(val);
            runFilter(1, search, categoryFilter, locationFilter, val);
          }}
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
        >
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No common-area tickets right now"
          description="Common-area campus issues flagged during triage will appear here for community upvoting."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((t) => (
            <div
              key={t.id}
              className="flex items-start justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/90"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-brand-primary dark:text-rose-400">
                    {t.ticket_code || t.id}
                  </span>
                  <PriorityBadge priority={t.priority} />
                  <StatusBadge status={t.status} />
                </div>
                <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
                  {t.title}
                </h3>
                <p className="inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.location_name || t.locationLabel}</span>
                </p>
                <p className="text-[11px] text-zinc-400">
                  {t.category_name || t.categoryName} · {t.department_name || ''}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleUpvote(t)}
                className={`flex shrink-0 flex-col items-center justify-center rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  t.has_upvoted
                    ? 'border-brand-primary bg-brand-primary/10 text-brand-primary dark:text-rose-300'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-brand-primary/40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200'
                }`}
              >
                <ArrowBigUp className={`h-5 w-5 ${t.has_upvoted ? 'fill-current' : ''}`} />
                <span className="font-mono tabular-nums">{t.upvote_count ?? 0}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {commonAreaMeta && (commonAreaMeta.next || commonAreaMeta.previous) && (
        <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-900/90">
          <span className="text-zinc-500">
            Page {page} · {commonAreaMeta.count} total issue(s)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!commonAreaMeta.previous}
              onClick={() =>
                runFilter(page - 1, search, categoryFilter, locationFilter, departmentFilter)
              }
              className="rounded-lg border border-zinc-200 px-3 py-1 font-semibold text-zinc-700 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-200"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={!commonAreaMeta.next}
              onClick={() =>
                runFilter(page + 1, search, categoryFilter, locationFilter, departmentFilter)
              }
              className="rounded-lg border border-zinc-200 px-3 py-1 font-semibold text-zinc-700 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-200"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
