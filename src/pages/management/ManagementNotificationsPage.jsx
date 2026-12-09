import NotificationsView from '@/components/dashboard/NotificationsView';
import { usePortalData } from '@/context/PortalDataContext';

export default function ManagementNotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = usePortalData();
  return (
    <NotificationsView
      items={notifications.management}
      onMarkRead={(id) => markNotificationRead('management', id)}
      onMarkAllRead={() => markAllNotificationsRead('management')}
    />
  );
}
