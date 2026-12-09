import { Outlet, useLocation } from 'react-router-dom';
import {
  Activity,
  Bell,
  FolderKanban,
  History,
  LayoutDashboard,
  ListChecks,
  PlusCircle,
  Star,
  UserCircle,
} from 'lucide-react';
import PortalShell from '@/components/layout/PortalShell';
import { usePortalData } from '@/context/PortalDataContext';

const PAGE_TITLES = {
  '/student': {
    title: 'Student Dashboard',
    subtitle: 'Track campus maintenance requests & submit new issues at AKGEC',
  },
  '/student/register': {
    title: 'Register New Complaint',
    subtitle: 'Log an electrical, IT, plumbing, HVAC, or hostel issue with duplicate check',
  },
  '/student/categories': {
    title: 'Complaint Categories',
    subtitle: 'Explore official AKGEC maintenance wings & SLA resolution targets',
  },
  '/student/complaints': {
    title: 'My Complaints',
    subtitle: 'Filter and manage all complaints submitted from your AKGEC account',
  },
  '/student/tracking': {
    title: 'Complaint Status Tracking',
    subtitle: 'Real-time step-by-step progress timeline & technician updates',
  },
  '/student/history': {
    title: 'Complaint History',
    subtitle: 'Archive of resolved and closed campus maintenance tickets',
  },
  '/student/feedback': {
    title: 'Feedback and Ratings',
    subtitle: 'Rate resolved maintenance work to help improve AKGEC campus services',
  },
  '/student/notifications': {
    title: 'Notifications',
    subtitle: 'Status transitions, technician assignments, and resolution alerts',
  },
  '/student/profile': {
    title: 'Student Profile',
    subtitle: 'Manage your AKGEC roll details, mobile number, and account password',
  },
};

export default function StudentLayout() {
  const { pathname } = useLocation();
  const { complaints, notifications } = usePortalData();

  const unreadCount = notifications.student.filter((n) => !n.read).length;
  const activeCount = complaints.filter(
    (c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED'
  ).length;

  const navItems = [
    { to: '/student', end: true, label: 'Student Dashboard', icon: LayoutDashboard },
    { to: '/student/register', label: 'Register Complaint', icon: PlusCircle },
    { to: '/student/categories', label: 'Complaint Categories', icon: FolderKanban },
    { to: '/student/complaints', label: 'My Complaints', icon: ListChecks, badge: activeCount || null },
    { to: '/student/tracking', label: 'Status Tracking', icon: Activity },
    { to: '/student/history', label: 'Complaint History', icon: History },
    { to: '/student/feedback', label: 'Feedback & Ratings', icon: Star },
    { to: '/student/notifications', label: 'Notifications', icon: Bell, badge: unreadCount || null },
    { to: '/student/profile', label: 'Student Profile', icon: UserCircle },
  ];

  const meta = PAGE_TITLES[pathname] || PAGE_TITLES['/student'];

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
