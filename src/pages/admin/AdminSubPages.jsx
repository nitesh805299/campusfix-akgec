import { Download } from 'lucide-react';
import TicketQueueTable from '@/components/dashboard/TicketQueueTable';
import CommonAreaBoard from '@/components/dashboard/CommonAreaBoard';
import NotificationsView from '@/components/dashboard/NotificationsView';
import ProfileView from '@/components/dashboard/ProfileView';
import { CoordinatorAnalyticsPage } from '@/pages/coordinator/CoordinatorPages';
import { usePortalData } from '@/context/PortalDataContext';
import { useToast } from '@/hooks/useToast';

export function AdminQueuePage() {
  const { tickets, queueMeta, fetchQueue } = usePortalData();
  return (
    <TicketQueueTable
      tickets={tickets}
      emptyTitle="No tickets in campus queue"
      showOverdueFilter
      queueMeta={queueMeta}
      onFetchQueue={fetchQueue}
    />
  );
}

export function AdminCommonAreaPage() {
  return <CommonAreaBoard />;
}

export function AdminReportsPage() {
  const { tickets } = usePortalData();
  const { showToast } = useToast();

  const handleExportCsv = () => {
    const header = 'Ticket Code,Title,Category,Location,Priority,Status,Assignee\n';
    const rows = tickets
      .map(
        (t) =>
          `"${t.ticket_code || t.id}","${String(t.title || '').replace(/"/g, '""')}","${
            t.categoryName || ''
          }","${t.locationLabel || ''}","${t.priority}","${t.status}","${
            t.assigneeName || 'Unassigned'
          }"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'campusfix-akgec-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast({ type: 'success', title: 'CSV Downloaded' });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export CSV</span>
        </button>
      </div>
      <CoordinatorAnalyticsPage />
    </div>
  );
}

export function AdminNotificationsPage() {
  return <NotificationsView />;
}

export function AdminProfilePage() {
  return <ProfileView />;
}
