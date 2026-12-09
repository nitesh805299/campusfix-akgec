import { Outlet, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  ClipboardList,
  FolderCog,
  GraduationCap,
  LayoutDashboard,
  Settings,
  UserCheck,
  UserCog,
} from 'lucide-react';
import PortalShell from '@/components/layout/PortalShell';
import { usePortalData } from '@/context/PortalDataContext';

const ADMIN_PAGE_TITLES = {
  '/admin': {
    title: 'Admin Dashboard',
    subtitle: 'Central campus maintenance KPIs & operations overview for AKGEC',
  },
  '/admin/students': {
    title: 'Student Management',
    subtitle: 'Verify & manage registered AKGEC student accounts',
  },
  '/admin/staff': {
    title: 'Management Staff Management',
    subtitle: 'Manage technicians, supervisors, roles & active duty status',
  },
  '/admin/complaints': {
    title: 'Complaint Management',
    subtitle: 'Monitor the full ticket queue filtered by priority & status',
  },
  '/admin/categories': {
    title: 'Complaint Categories & Locations',
    subtitle: 'Configure AKGEC maintenance categories, SLAs & campus blocks',
  },
  '/admin/assign': {
    title: 'Assign Complaints',
    subtitle: 'Dispatch unassigned campus tickets to maintenance staff',
  },
  '/admin/reports': {
    title: 'Reports and Analytics',
    subtitle: 'Resolution velocity, SLA compliance & department workload insights',
  },
  '/admin/settings': {
    title: 'System Settings',
    subtitle: 'Single-college security policy, OAuth & API endpoint configuration',
  },
  '/admin/notifications': {
    title: 'Admin Notifications',
    subtitle: 'Critical escalations and SLA operational alerts',
  },
};

export default function AdminLayout() {
  const { pathname } = useLocation();
  const { complaints, notifications } = usePortalData();

  const unassignedCount = complaints.filter((c) => c.status === 'SUBMITTED').length;
  const unreadCount = notifications.admin.filter((n) => !n.read).length;

  const navItems = [
    { to: '/admin', end: true, label: 'Admin Dashboard', icon: LayoutDashboard },
    { to: '/admin/students', label: 'Student Management', icon: GraduationCap },
    { to: '/admin/staff', label: 'Management Staff', icon: UserCog },
    { to: '/admin/complaints', label: 'Complaint Management', icon: ClipboardList },
    { to: '/admin/categories', label: 'Categories & Blocks', icon: FolderCog },
    { to: '/admin/assign', label: 'Assign Complaints', icon: UserCheck, badge: unassignedCount || null },
    { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
    { to: '/admin/settings', label: 'System Settings', icon: Settings },
    { to: '/admin/notifications', label: 'Notifications', icon: Bell, badge: unreadCount || null },
  ];

  const meta = ADMIN_PAGE_TITLES[pathname] || ADMIN_PAGE_TITLES['/admin'];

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
