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
  '/student': {
    title: 'Student Overview',
    subtitle: 'Your submitted campus tickets, SLA status & resolution metrics',
  },
  '/student/register': {
    title: 'Register New Complaint',
    subtitle: 'Submit facility issues with duplicate detection & evidence upload',
  },
  '/student/complaints': {
    title: 'My Complaints',
    subtitle: 'Track activity timeline, comment, escalate, close, reopen & rate',
  },
  '/student/common-area': {
    title: 'Common-Area Issues',
    subtitle: 'Upvote shared campus issues to prioritize maintenance',
  },
  '/student/categories': {
    title: 'Complaint Categories',
    subtitle: 'Browse active maintenance categories and department ownership',
  },
  '/student/notifications': {
    title: 'Notifications',
    subtitle: 'Real-time updates on ticket assignments, status changes & comments',
  },
  '/student/profile': {
    title: 'Profile & Security',
    subtitle: 'Manage your display photo, avatar, name, phone & password',
  },
};

export default function StudentLayout() {
  const { pathname } = useLocation();
  const { tickets, unreadCount } = usePortalData();

  const activeCount = tickets.filter(
    (t) => !['RESOLVED', 'CLOSED'].includes(t.status)
  ).length;

  const navItems = [
    { to: '/student', end: true, label: 'Overview', icon: LayoutDashboard },
    { to: '/student/register', label: 'New Complaint', icon: PlusCircle },
    { to: '/student/complaints', label: 'My Complaints', icon: ListChecks, badge: activeCount || null },
    { to: '/student/common-area', label: 'Common Area', icon: ArrowBigUp },
    { to: '/student/categories', label: 'Categories', icon: FolderKanban },
    { to: '/student/notifications', label: 'Notifications', icon: Bell, badge: unreadCount || null },
    { to: '/student/profile', label: 'Profile', icon: UserCircle },
  ];

  const meta = TITLES[pathname] || TITLES['/student'];

  return (
    <PortalShell
      navItems={navItems}
      pageTitle={meta.title}
      pageSubtitle={meta.subtitle}
      notificationsPath="/student/notifications"
      unreadCount={unreadCount}
    >
      <Outlet />
    </PortalShell>
  );
}
