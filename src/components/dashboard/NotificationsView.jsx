import { useState } from 'react';
import { Bell, CheckCheck, CircleDot } from 'lucide-react';
import { usePortalData } from '@/context/PortalDataContext';
import EmptyState from './EmptyState';

const NOTIFICATION_TYPES = [
  'TICKET_CREATED',
  'TICKET_ASSIGNED',
  'STATUS_CHANGED',
  'COMMENT_ADDED',
  'TICKET_ESCALATED',
  'FEEDBACK_RECEIVED',
  'GENERAL',
];

export default function NotificationsView() {
  const {
    notifications,
    notificationsMeta,
    unreadCount,
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = usePortalData();

  const [readFilter, setReadFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const applyFilters = (nextRead, nextType, nextPage = 1) => {
    setReadFilter(nextRead);
    setTypeFilter(nextType);
    setPage(nextPage);
    const params = { page: nextPage, page_size: 30 };
    if (nextRead === 'READ') params.is_read = true;
    if (nextRead === 'UNREAD') params.is_read = false;
    if (nextType !== 'ALL') params.notification_type = nextType;
    fetchNotifications(params).catch(() => {});
  };

  const visibleNotifications = notifications.filter((item) => {
    const isRead = Boolean(item.is_read ?? item.read);
    if (readFilter === 'READ' && !isRead) return false;
    if (readFilter === 'UNREAD' && isRead) return false;
    if (typeFilter !== 'ALL' && item.notification_type !== typeFilter) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/90">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
            <Bell className="h-4 w-4 text-brand-primary dark:text-rose-400" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
              Notifications
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {unreadCount > 0 ? `${unreadCount} unread notification(s)` : 'All notifications read'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={readFilter}
            onChange={(e) => applyFilters(e.target.value, typeFilter)}
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
          >
            <option value="ALL">All Status</option>
            <option value="UNREAD">Unread</option>
            <option value="READ">Read</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => applyFilters(readFilter, e.target.value)}
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
          >
            <option value="ALL">All Types</option>
            {NOTIFICATION_TYPES.map((nt) => (
              <option key={nt} value={nt}>
                {nt.replace(/_/g, ' ')}
              </option>
            ))}
          </select>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span>Mark all read</span>
            </button>
          )}
        </div>
      </div>

      {visibleNotifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="Ticket activity events, assignments, escalations, and feedback alerts appear here."
        />
      ) : (
        <div className="space-y-2.5">
          {visibleNotifications.map((item) => {
            const isRead = Boolean(item.is_read ?? item.read);
            return (
              <div
                key={item.id}
                className={`flex items-start justify-between gap-4 rounded-xl border p-4 transition ${
                  isRead
                    ? 'border-zinc-200 bg-white/70 dark:border-zinc-800/80 dark:bg-zinc-900/50'
                    : 'border-brand-primary/35 bg-white dark:border-rose-500/40 dark:bg-zinc-900'
                }`}
              >
                <div className="flex items-start gap-3">
                  <CircleDot
                    className={`mt-1 h-4 w-4 shrink-0 ${
                      isRead ? 'text-zinc-400' : 'text-brand-primary dark:text-rose-400'
                    }`}
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xs font-bold text-zinc-950 dark:text-white">
                        {item.title}
                      </h3>
                      {item.ticket_code && (
                        <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                          {item.ticket_code}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">{item.message}</p>
                    <p className="mt-1.5 font-mono text-[10px] text-zinc-400">
                      {item.created_at || item.time}
                    </p>
                  </div>
                </div>

                {!isRead && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(item.id)}
                    className="shrink-0 rounded-lg border border-zinc-200 px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    Mark read
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {notificationsMeta && (notificationsMeta.next || notificationsMeta.previous) && (
        <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-900/90">
          <span className="text-zinc-500">
            Page {page} · {notificationsMeta.count} notification(s)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!notificationsMeta.previous}
              onClick={() => applyFilters(readFilter, typeFilter, page - 1)}
              className="rounded-lg border border-zinc-200 px-3 py-1 font-semibold text-zinc-700 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-200"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={!notificationsMeta.next}
              onClick={() => applyFilters(readFilter, typeFilter, page + 1)}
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
