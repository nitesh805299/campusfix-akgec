import { Outlet, useLocation } from 'react-router-dom';
import { Bell, ClipboardCheck, LayoutDashboard, UserCircle } from 'lucide-react';
import PortalShell from '@/components/layout/PortalShell';
import { usePortalData } from '@/context/PortalDataContext';

const TITLES = {
  '/staff': {
    title: 'Staff Dashboard',
    subtitle: 'Assigned campus service requests, status workflow & resolution tracking',
  },
  '/staff/queue': {
    title: 'Assigned Ticket Queue',
    subtitle: 'Start assigned work, record holds, upload evidence & mark tickets resolved',
  },
  '/staff/notifications': {
    title: 'Notifications',
    subtitle: 'New assignments, reopen alerts & reporter feedback notifications',
  },
  '/staff/profile': {
    title: 'Staff Profile',
    subtitle: 'Manage your profile details, avatar & password',
  },
};

export default function StaffLayout() {
  const { pathname } = useLocation();
  const { tickets, unreadCount } = usePortalData();

  const assignedPending = tickets.filter((t) => t.status === 'ASSIGNED').length;

  const navItems = [
    { to: '/staff', end: true, label: 'Dashboard', icon: LayoutDashboard },
    { to: '/staff/queue', label: 'Assigned Queue', icon: ClipboardCheck, badge: assignedPending || null },
    { to: '/staff/notifications', label: 'Notifications', icon: Bell, badge: unreadCount || null },
    { to: '/staff/profile', label: 'Profile', icon: UserCircle },
  ];

  const meta = TITLES[pathname] || TITLES['/staff'];

  return (
    <PortalShell
      navItems={navItems}
      pageTitle={meta.title}
      pageSubtitle={meta.subtitle}
      notificationsPath="/staff/notifications"
      unreadCount={unreadCount}
    >
      <Outlet />
    </PortalShell>
  );
}
