import NotificationsView from '@/components/dashboard/NotificationsView';
import { usePortalData } from '@/context/PortalDataContext';

export default function AdminNotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = usePortalData();
  return (
    <NotificationsView
      items={notifications.admin}
      onMarkRead={(id) => markNotificationRead('admin', id)}
      onMarkAllRead={() => markAllNotificationsRead('admin')}
    />
  );
}
