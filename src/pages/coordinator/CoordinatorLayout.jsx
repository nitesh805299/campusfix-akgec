import { Outlet, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  ClipboardList,
  LayoutDashboard,
  UserCircle,
} from 'lucide-react';
import PortalShell from '@/components/layout/PortalShell';
import { usePortalData } from '@/context/PortalDataContext';

const TITLES = {
  '/coordinator': {
    title: 'Coordinator Overview',
    subtitle: 'Departmental queue summary, SLA health & technician workload',
  },
  '/coordinator/queue': {
    title: 'Department Ticket Queue',
    subtitle: 'Triage priority/category, assign technicians, escalate & review',
  },
  '/coordinator/analytics': {
    title: 'Department & Technician Analytics',
    subtitle: 'Coordinated department resolution times & technician performance',
  },
  '/coordinator/notifications': {
    title: 'Notifications',
    subtitle: 'New departmental tickets, escalations & internal comments',
  },
  '/coordinator/profile': {
    title: 'Profile',
    subtitle: 'Manage your account details and password',
  },
};

export default function CoordinatorLayout() {
  const { pathname } = useLocation();
  const { tickets, unreadCount } = usePortalData();

  const triageCount = tickets.filter((t) =>
    ['SUBMITTED', 'REOPENED'].includes(t.status)
  ).length;

  const navItems = [
    { to: '/coordinator', end: true, label: 'Overview', icon: LayoutDashboard },
    { to: '/coordinator/queue', label: 'Department Queue', icon: ClipboardList, badge: triageCount || null },
    { to: '/coordinator/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/coordinator/notifications', label: 'Notifications', icon: Bell, badge: unreadCount || null },
    { to: '/coordinator/profile', label: 'Profile', icon: UserCircle },
  ];

  const meta = TITLES[pathname] || TITLES['/coordinator'];

  return (
    <PortalShell
      navItems={navItems}
      pageTitle={meta.title}
      pageSubtitle={meta.subtitle}
      notificationsPath="/coordinator/notifications"
      unreadCount={unreadCount}
    >
      <Outlet />
    </PortalShell>
  );
}
