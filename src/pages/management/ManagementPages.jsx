import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardCheck, Clock, Wrench } from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import { PriorityBadge, StatusBadge } from '@/components/dashboard/StatusBadge';
import TicketQueueTable from '@/components/dashboard/TicketQueueTable';
import TicketWorkbenchModal from '@/components/dashboard/TicketWorkbenchModal';
import NotificationsView from '@/components/dashboard/NotificationsView';
import ProfileView from '@/components/dashboard/ProfileView';
import { usePortalData } from '@/context/PortalDataContext';

export function ManagementDashboardPage() {
  const { tickets, analyticsSummary } = usePortalData();
  const [activeId, setActiveId] = useState(null);

  const summary = analyticsSummary || {
    total_tickets: tickets.length,
    active_tickets: tickets.filter((t) => !['RESOLVED', 'CLOSED'].includes(t.status)).length,
    resolved_tickets: tickets.filter((t) => t.status === 'RESOLVED').length,
    overdue_tickets: 0,
  };

  const assignedList = tickets.filter((t) => t.status === 'ASSIGNED');

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Assigned Total" value={summary.total_tickets ?? 0} icon={ClipboardCheck} />
        <StatCard title="Awaiting Start" value={assignedList.length} icon={Clock} accent="amber" />
        <StatCard title="Active Jobs" value={summary.active_tickets ?? 0} icon={Wrench} accent="sky" />
        <StatCard
          title="Resolved"
          value={summary.resolved_tickets ?? 0}
          subtitle={`${summary.overdue_tickets ?? 0} overdue`}
          icon={CheckCircle2}
          accent="emerald"
        />
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/90">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
              Assigned Work Orders
            </h2>
            <p className="text-xs text-zinc-500">Click any ticket to start work, post internal notes, or resolve.</p>
          </div>
          <Link
            to="/management/queue"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline dark:text-rose-400"
          >
            <span>Open Full Queue</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="space-y-2.5">
          {tickets.slice(0, 5).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveId(t.id)}
              className="flex w-full flex-col justify-between gap-2 rounded-lg border border-zinc-200 p-3.5 text-left transition hover:border-brand-primary dark:border-zinc-800 dark:hover:border-rose-500/60 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-brand-primary dark:text-rose-400">
                    {t.ticket_code || t.id}
                  </span>
                  <PriorityBadge priority={t.priority} />
                  <StatusBadge status={t.status} />
                </div>
                <p className="mt-1 text-xs font-semibold text-zinc-900 dark:text-white">{t.title}</p>
                <p className="text-[11px] text-zinc-500">{t.locationLabel || t.location_name}</p>
              </div>
              <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">Open →</span>
            </button>
          ))}
        </div>
      </div>

      <TicketWorkbenchModal
        ticketId={activeId}
        isOpen={Boolean(activeId)}
        onClose={() => setActiveId(null)}
      />
    </div>
  );
}

export function ManagementQueuePage() {
  const { tickets } = usePortalData();
  return <TicketQueueTable tickets={tickets} emptyTitle="No assigned tickets" />;
}

export function ManagementNotificationsPage() {
  return <NotificationsView />;
}

export function ManagementProfilePage() {
  return <ProfileView />;
}
