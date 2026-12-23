import { Outlet, useLocation } from 'react-router-dom';
import {
  ArrowBigUp,
  BarChart3,
  Bell,
  ClipboardList,
  FolderCog,
  LayoutDashboard,
  ShieldCheck,
  UserCircle,
  Users,
} from 'lucide-react';
import PortalShell from '@/components/layout/PortalShell';
import { usePortalData } from '@/context/PortalDataContext';

const TITLES = {
  '/admin': {
    title: 'Campus Admin Overview',
    subtitle: 'Campus-wide ticket KPIs, department SLA metrics & operations',
  },
  '/admin/queue': {
    title: 'Campus Ticket Queue',
    subtitle: 'Triage, assign technicians, escalate & close resolved tickets',
  },
  '/admin/common-area': {
    title: 'Common-Area Issues',
    subtitle: 'Shared facility complaints prioritized by community upvotes',
  },
  '/admin/users': {
    title: 'User Administration',
    subtitle: 'Manage users, roles (Student/Faculty/Staff/Tech/Coordinator/Admin) & status',
  },
  '/admin/masterdata': {
    title: 'Master Data',
    subtitle: 'Manage AKGEC Departments, Campus Locations & Category hierarchy',
  },
  '/admin/sla': {
    title: 'SLA Policies',
    subtitle: 'Configure response & resolution hour targets by department and priority',
  },
  '/admin/reports': {
    title: 'Analytics & Reports',
    subtitle: 'Department & technician SLA analytics with date filtering & CSV export',
  },
  '/admin/notifications': {
    title: 'Notifications',
    subtitle: 'Campus-wide escalations and operational alerts',
  },
  '/admin/profile': {
    title: 'Admin Profile',
    subtitle: 'Manage your administrator profile & password',
  },
};

export default function AdminLayout() {
  const { pathname } = useLocation();
  const { tickets, unreadCount } = usePortalData();

  const unassignedCount = tickets.filter((t) => t.status === 'SUBMITTED').length;

  const navItems = [
    { to: '/admin', end: true, label: 'Overview', icon: LayoutDashboard },
    { to: '/admin/queue', label: 'Ticket Queue', icon: ClipboardList, badge: unassignedCount || null },
    { to: '/admin/common-area', label: 'Common Area', icon: ArrowBigUp },
    { to: '/admin/users', label: 'Users & Roles', icon: Users },
    { to: '/admin/masterdata', label: 'Master Data', icon: FolderCog },
    { to: '/admin/sla', label: 'SLA Policies', icon: ShieldCheck },
    { to: '/admin/reports', label: 'Analytics', icon: BarChart3 },
    { to: '/admin/notifications', label: 'Notifications', icon: Bell, badge: unreadCount || null },
    { to: '/admin/profile', label: 'Profile', icon: UserCircle },
  ];

  const meta = TITLES[pathname] || TITLES['/admin'];

  return (
    <PortalShell
      navItems={navItems}
      pageTitle={meta.title}
      pageSubtitle={meta.subtitle}
      notificationsPath="/admin/notifications"
      unreadCount={unreadCount}
    >
      <Outlet />
    </PortalShell>
  );
}
