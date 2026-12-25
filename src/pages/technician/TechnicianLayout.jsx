import { Outlet, useLocation } from 'react-router-dom';
import { Bell, LayoutDashboard, UserCircle, Wrench } from 'lucide-react';
import PortalShell from '@/components/layout/PortalShell';
import { usePortalData } from '@/context/PortalDataContext';

const TITLES = {
  '/technician': {
    title: 'Technician Dashboard',
    subtitle: 'Assigned repair orders, SLA status & field resolution velocity',
  },
  '/technician/queue': {
    title: 'Field Work Orders',
    subtitle: 'Update status (In Progress, On Hold, Resolved), add notes & upload photos',
  },
  '/technician/notifications': {
    title: 'Notifications',
    subtitle: 'New repair dispatches, reopen alerts & feedback notifications',
  },
  '/technician/profile': {
    title: 'Technician Profile',
    subtitle: 'Manage your profile details, avatar & password',
  },
};

export default function TechnicianLayout() {
  const { pathname } = useLocation();
  const { tickets, unreadCount } = usePortalData();

  const assignedPending = tickets.filter((t) => t.status === 'ASSIGNED').length;

  const navItems = [
    { to: '/technician', end: true, label: 'Dashboard', icon: LayoutDashboard },
    { to: '/technician/queue', label: 'Work Orders', icon: Wrench, badge: assignedPending || null },
    { to: '/technician/notifications', label: 'Notifications', icon: Bell, badge: unreadCount || null },
    { to: '/technician/profile', label: 'Profile', icon: UserCircle },
  ];

  const meta = TITLES[pathname] || TITLES['/technician'];

  return (
    <PortalShell
      navItems={navItems}
      pageTitle={meta.title}
      pageSubtitle={meta.subtitle}
      notificationsPath="/technician/notifications"
      unreadCount={unreadCount}
    >
      <Outlet />
    </PortalShell>
  );
}
