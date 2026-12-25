import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Wrench } from 'lucide-react';
import TicketQueueTable from '@/components/dashboard/TicketQueueTable';
import CommonAreaBoard from '@/components/dashboard/CommonAreaBoard';
import NotificationsView from '@/components/dashboard/NotificationsView';
import ProfileView from '@/components/dashboard/ProfileView';
import { PriorityBadge } from '@/components/dashboard/StatusBadge';
import { usePortalData } from '@/context/PortalDataContext';

export function MyComplaintsPage({ basePath = '/student' }) {
  const { tickets, fetchMyTickets } = usePortalData();
  return (
    <TicketQueueTable
      tickets={tickets}
      emptyTitle="No complaints submitted yet"
      emptyDescription="Submit your first campus maintenance complaint to track it here."
      onFetchQueue={fetchMyTickets}
      emptyAction={
        <Link
          to={`${basePath}/register`}
          className="rounded-lg bg-brand-primary px-4 py-2 text-xs font-semibold text-white"
        >
          New Complaint
        </Link>
      }
    />
  );
}

export function StudentCommonAreaPage() {
  return <CommonAreaBoard />;
}

export function StudentCategoriesPage({ basePath = '/student' }) {
  const { categories } = usePortalData();
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {categories
        .filter((c) => c.is_active !== false)
        .map((cat) => (
          <div
            key={cat.id}
            className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/90"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
                  <Wrench className="h-4 w-4 text-brand-primary" />
                </div>
                <PriorityBadge priority={cat.default_priority || 'MEDIUM'} />
              </div>
              <h3 className="mt-3 font-display text-sm font-bold text-zinc-950 dark:text-white">
                {cat.name}
              </h3>
              {cat.description && (
                <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{cat.description}</p>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs dark:border-zinc-800">
              {cat.evidence_required ? (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" /> Evidence Required
                </span>
              ) : (
                <span className="text-zinc-400">Optional evidence</span>
              )}
              <Link
                to={`${basePath}/register?category=${cat.id}`}
                className="inline-flex items-center gap-1 font-semibold text-brand-primary hover:underline dark:text-rose-400"
              >
                <span>Report</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
    </div>
  );
}

export function StudentNotificationsPage() {
  return <NotificationsView />;
}

export function StudentProfilePage() {
  return <ProfileView />;
}
