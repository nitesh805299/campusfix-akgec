import { ArrowBigUp, MapPin } from 'lucide-react';
import { usePortalData } from '@/context/PortalDataContext';
import { useToast } from '@/hooks/useToast';
import { PriorityBadge, StatusBadge } from './StatusBadge';
import EmptyState from './EmptyState';

export default function CommonAreaBoard() {
  const { commonAreaTickets, toggleCommonAreaUpvote } = usePortalData();
  const { showToast } = useToast();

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

  if (commonAreaTickets.length === 0) {
    return (
      <EmptyState
        title="No common-area tickets right now"
        description="Common-area campus issues flagged during triage will appear here for community upvoting."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {commonAreaTickets.map((t) => (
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
  );
}
