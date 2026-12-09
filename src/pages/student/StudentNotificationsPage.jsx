import NotificationsView from '@/components/dashboard/NotificationsView';
import { usePortalData } from '@/context/PortalDataContext';

export default function StudentNotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = usePortalData();
  return (
    <NotificationsView
      items={notifications.student}
      onMarkRead={(id) => markNotificationRead('student', id)}
      onMarkAllRead={() => markAllNotificationsRead('student')}
    />
  );
}
