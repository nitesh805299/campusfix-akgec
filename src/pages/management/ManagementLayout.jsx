import { Outlet, useLocation } from 'react-router-dom';
import {
  Bell,
  Camera,
  ClipboardCheck,
  Inbox,
  LayoutDashboard,
  MessageSquareHeart,
  UserCircle,
} from 'lucide-react';
import PortalShell from '@/components/layout/PortalShell';
import { usePortalData } from '@/context/PortalDataContext';

const MGMT_PAGE_TITLES = {
  '/management': {
    title: 'Management Dashboard',
    subtitle: 'Technician dispatch summary, active jobs & completion SLA metrics',
  },
  '/management/assigned': {
    title: 'Assigned Complaints',
    subtitle: 'All maintenance tickets assigned to your engineering wing',
  },
  '/management/new-tasks': {
    title: 'New Tasks',
    subtitle: 'Review newly dispatched complaints — Accept or Reject with reason',
  },
  '/management/progress': {
    title: 'Work Progress & Completion Photos',
    subtitle: 'Log repair notes, upload completion evidence & mark tickets resolved',
  },
  '/management/feedback': {
    title: 'View Feedback',
    subtitle: 'Student ratings and post-resolution service reviews',
  },
  '/management/notifications': {
    title: 'Notifications',
    subtitle: 'New task assignments and student rating alerts',
  },
  '/management/profile': {
    title: 'Staff Profile',
    subtitle: 'Manage technician contact info and password',
  },
};

export default function ManagementLayout() {
  const { pathname } = useLocation();
  const { complaints, notifications } = usePortalData();

  const newTasksCount = complaints.filter((c) => c.status === 'ASSIGNED').length;
  const unreadCount = notifications.management.filter((n) => !n.read).length;

  const navItems = [
    { to: '/management', end: true, label: 'Management Dashboard', icon: LayoutDashboard },
    { to: '/management/assigned', label: 'Assigned Complaints', icon: ClipboardCheck },
    { to: '/management/new-tasks', label: 'New Tasks', icon: Inbox, badge: newTasksCount || null },
    { to: '/management/progress', label: 'Progress & Photos', icon: Camera },
    { to: '/management/feedback', label: 'View Feedback', icon: MessageSquareHeart },
    { to: '/management/notifications', label: 'Notifications', icon: Bell, badge: unreadCount || null },
    { to: '/management/profile', label: 'Profile', icon: UserCircle },
  ];

  const meta = MGMT_PAGE_TITLES[pathname] || MGMT_PAGE_TITLES['/management'];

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
