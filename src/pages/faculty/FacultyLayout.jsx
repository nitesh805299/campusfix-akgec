import { Outlet, useLocation } from 'react-router-dom';
import {
  ArrowBigUp,
  Bell,
  FolderKanban,
  LayoutDashboard,
  ListChecks,
  PlusCircle,
  UserCircle,
} from 'lucide-react';
import PortalShell from '@/components/layout/PortalShell';
import { usePortalData } from '@/context/PortalDataContext';

const TITLES = {
  '/faculty': {
    title: 'Faculty Overview',
    subtitle: 'Your reported classroom, lab & campus facility issues',
  },
  '/faculty/register': {
    title: 'Report Facility Issue',
    subtitle: 'Submit classroom, lab or infrastructure complaints with duplicate check',
  },
  '/faculty/complaints': {
    title: 'My Reported Tickets',
    subtitle: 'Track activity logs, comment, escalate, close, reopen & rate resolutions',
  },
  '/faculty/common-area': {
    title: 'Common-Area Issues',
    subtitle: 'Upvote shared campus issues affecting labs, halls & corridors',
  },
  '/faculty/categories': {
    title: 'Complaint Categories',
    subtitle: 'Browse active maintenance categories and default SLA priorities',
  },
  '/faculty/notifications': {
    title: 'Notifications',
    subtitle: 'Updates on ticket assignments, status changes & comments',
  },
  '/faculty/profile': {
    title: 'Profile & Security',
    subtitle: 'Manage your faculty profile details, avatar & password',
  },
};

export default function FacultyLayout() {
  const { pathname } = useLocation();
  const { tickets, unreadCount } = usePortalData();

  const activeCount = tickets.filter(
    (t) => !['RESOLVED', 'CLOSED'].includes(t.status)
  ).length;

  const navItems = [
    { to: '/faculty', end: true, label: 'Overview', icon: LayoutDashboard },
    { to: '/faculty/register', label: 'Report Issue', icon: PlusCircle },
    { to: '/faculty/complaints', label: 'My Tickets', icon: ListChecks, badge: activeCount || null },
    { to: '/faculty/common-area', label: 'Common Area', icon: ArrowBigUp },
    { to: '/faculty/categories', label: 'Categories', icon: FolderKanban },
    { to: '/faculty/notifications', label: 'Notifications', icon: Bell, badge: unreadCount || null },
    { to: '/faculty/profile', label: 'Profile', icon: UserCircle },
  ];

  const meta = TITLES[pathname] || TITLES['/faculty'];

  return (
    <PortalShell
      navItems={navItems}
      pageTitle={meta.title}
      pageSubtitle={meta.subtitle}
      notificationsPath="/faculty/notifications"
      unreadCount={unreadCount}
    >
      <Outlet />
    </PortalShell>
  );
}
