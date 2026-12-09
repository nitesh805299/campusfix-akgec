import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock3,
  FilePlus2,
  ListChecks,
  Star,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StatCard from '@/components/dashboard/StatCard';
import { PriorityBadge, StatusBadge } from '@/components/dashboard/StatusBadge';
import { useAuth } from '@/hooks/useAuth';
import { usePortalData } from '@/context/PortalDataContext';

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const { complaints, notifications, monthlyAnalytics } = usePortalData();

  const myComplaints = useMemo(
    () =>
      complaints.filter(
        (c) => !user?.id || c.studentId === user.id || c.studentEmail === user.email
      ),
    [complaints, user]
  );

  const openCount = myComplaints.filter(
    (c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED'
  ).length;
  const inProgressCount = myComplaints.filter((c) => c.status === 'IN_PROGRESS').length;
  const resolvedCount = myComplaints.filter(
    (c) => c.status === 'RESOLVED' || c.status === 'CLOSED'
  ).length;
  const pendingFeedback = myComplaints.filter(
    (c) => c.status === 'RESOLVED' && !c.feedback
  ).length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200/80 bg-gradient-to-r from-brand-primary/10 via-white/85 to-amber-500/10 p-6 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:from-brand-primary/20 dark:via-slate-900/80 dark:to-amber-500/10 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-primary dark:text-rose-300">
            AKGEC Student Helpdesk
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
            Hello, {user?.fullName || 'Student'}
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            {user?.department || 'AKGEC Engineering'} · {user?.currentYear || '3rd Year'} (
            {user?.studentRollNo || 'AKGEC23045'})
          </p>
        </div>

        <Link
          to="/student/register"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-primary to-rose-700 px-5 py-3 text-xs font-semibold text-white shadow-lg shadow-brand-primary/25 transition hover:brightness-110"
        >
          <FilePlus2 className="h-4 w-4" />
          <span>Register New Complaint</span>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="My Total Complaints"
          value={myComplaints.length}
          subtitle="All submitted tickets"
          icon={ListChecks}
          accent="primary"
          delay={0.02}
        />
        <StatCard
          title="Active / Open"
          value={openCount}
          subtitle={`${inProgressCount} actively in progress`}
          icon={Clock3}
          accent="amber"
          delay={0.06}
        />
        <StatCard
          title="Resolved Issues"
          value={resolvedCount}
          subtitle="Verified campus fixes"
          icon={CheckCircle2}
          accent="emerald"
          delay={0.1}
        />
        <StatCard
          title="Pending Feedback"
          value={pendingFeedback}
          subtitle="Resolved tickets to rate"
          icon={Star}
          accent="sky"
          delay={0.14}
        />
      </div>

      {/* Chart + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Campus Resolution Velocity
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Monthly AKGEC maintenance volume vs. resolved tickets
              </p>
            </div>
            <Link
              to="/student/tracking"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline dark:text-rose-300"
            >
              <span>Live Tracking</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyAnalytics} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="stuSubmitted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#e1314e" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#e1314e" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="stuResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid rgba(148,163,184,0.25)',
                    backgroundColor: 'rgba(15,23,42,0.92)',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="submitted"
                  name="Submitted"
                  stroke="#e1314e"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#stuSubmitted)"
                />
                <Area
                  type="monotone"
                  dataKey="resolved"
                  name="Resolved"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#stuResolved)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Alerts */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Recent Updates
            </h3>
            <Link
              to="/student/notifications"
              className="text-xs font-semibold text-brand-primary hover:underline dark:text-rose-300"
            >
              View all
            </Link>
          </div>

          <div className="space-y-3">
            {notifications.student.slice(0, 3).map((n) => (
              <div
                key={n.id}
                className="rounded-xl border border-slate-200/70 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-white/5"
              >
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{n.title}</p>
                <p className="mt-1 line-clamp-2 text-[11px] text-slate-600 dark:text-slate-300">
                  {n.message}
                </p>
                <p className="mt-1.5 text-[10px] text-slate-400">{n.time}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Complaints */}
      <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Recent Complaints
          </h3>
          <Link
            to="/student/complaints"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline dark:text-rose-300"
          >
            <span>All complaints</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="space-y-3">
          {myComplaints.slice(0, 4).map((ticket) => (
            <div
              key={ticket.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/70 bg-slate-50/70 p-4 transition hover:border-brand-primary/30 dark:border-white/10 dark:bg-white/5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-brand-primary dark:text-rose-300">
                    {ticket.id}
                  </span>
                  <PriorityBadge priority={ticket.priority} />
                  <StatusBadge status={ticket.status} />
                </div>
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                  {ticket.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {ticket.locationLabel} · {ticket.categoryName}
                </p>
              </div>

              <Link
                to={`/student/tracking?ticket=${ticket.id}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-300/80 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
              >
                <Activity className="h-3.5 w-3.5" />
                <span>Track</span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
