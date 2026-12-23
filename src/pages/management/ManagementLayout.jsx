import { Outlet, useLocation } from 'react-router-dom';
import { Bell, ClipboardCheck, LayoutDashboard, UserCircle } from 'lucide-react';
import PortalShell from '@/components/layout/PortalShell';
import { usePortalData } from '@/context/PortalDataContext';

const TITLES = {
  '/management': {
    title: 'Operations Dashboard',
    subtitle: 'Assigned work orders, active repairs & resolution velocity',
  },
  '/management/queue': {
    title: 'Assigned Ticket Queue',
    subtitle: 'Update status (In Progress, On Hold, Resolved), add notes & upload photos',
  },
  '/management/notifications': {
    title: 'Notifications',
    subtitle: 'New assignments, reopen alerts & student feedback notifications',
  },
  '/management/profile': {
    title: 'Staff Profile',
    subtitle: 'Manage your profile details, avatar & password',
  },
};

export default function ManagementLayout() {
  const { pathname } = useLocation();
  const { tickets, unreadCount } = usePortalData();

  const assignedPending = tickets.filter((t) => t.status === 'ASSIGNED').length;

  const navItems = [
    { to: '/management', end: true, label: 'Dashboard', icon: LayoutDashboard },
    { to: '/management/queue', label: 'Assigned Queue', icon: ClipboardCheck, badge: assignedPending || null },
    { to: '/management/notifications', label: 'Notifications', icon: Bell, badge: unreadCount || null },
    { to: '/management/profile', label: 'Profile', icon: UserCircle },
  ];

  const meta = TITLES[pathname] || TITLES['/management'];

  return (
    <PortalShell
      navItems={navItems}
      pageTitle={meta.title}
      pageSubtitle={meta.subtitle}
      notificationsPath="/management/notifications"
      unreadCount={unreadCount}
    >
      <Outlet />
    </PortalShell>
  );
}
