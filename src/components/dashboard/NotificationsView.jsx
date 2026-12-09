import { Bell, CheckCheck, CircleDot } from 'lucide-react';
import EmptyState from './EmptyState';

export default function NotificationsView({
  items = [],
  onMarkRead,
  onMarkAllRead,
}) {
  const unreadCount = items.filter((n) => !n.read).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary/15 text-brand-primary dark:text-rose-300">
            <Bell className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Notifications Center
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {unreadCount > 0
                ? `${unreadCount} unread alert${unreadCount > 1 ? 's' : ''}`
                : 'All caught up!'}
            </p>
          </div>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300/80 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="Ticket status updates, assignments, and feedback alerts will appear here."
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className={`flex items-start justify-between gap-4 rounded-2xl border p-4 backdrop-blur-xl transition ${
                item.read
                  ? 'border-slate-200/70 bg-white/70 dark:border-white/10 dark:bg-slate-900/55'
                  : 'border-brand-primary/30 bg-white/95 shadow-soft-card dark:border-brand-primary/40 dark:bg-slate-900/85'
              }`}
            >
              <div className="flex items-start gap-3">
                <CircleDot
                  className={`mt-1 h-4 w-4 shrink-0 ${
                    item.read
                      ? 'text-slate-400'
                      : 'text-brand-primary dark:text-rose-400'
                  }`}
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    {!item.read && (
                      <span className="rounded-full bg-brand-primary/15 px-2 py-0.5 text-[10px] font-bold text-brand-primary dark:text-rose-300">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.message}
                  </p>
                  <p className="mt-1.5 text-[11px] text-slate-400">{item.time}</p>
                </div>
              </div>

              {!item.read && (
                <button
                  type="button"
                  onClick={() => onMarkRead(item.id)}
                  className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
