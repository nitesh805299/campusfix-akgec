import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
  GraduationCap,
  UserCheck,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StatCard from '@/components/dashboard/StatCard';
import { PriorityBadge, StatusBadge } from '@/components/dashboard/StatusBadge';
import { usePortalData } from '@/context/PortalDataContext';

const PIE_COLORS = ['#e1314e', '#f59e0b', '#0ea5e9', '#10b981', '#8b5cf6', '#64748b'];

export default function AdminDashboardPage() {
  const { students, complaints, categories, monthlyAnalytics } = usePortalData();

  const totalStudents = students.length;
  const totalComplaints = complaints.length;
  const pendingComplaints = complaints.filter(
    (c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED'
  ).length;
  const resolvedComplaints = complaints.filter(
    (c) => c.status === 'RESOLVED' || c.status === 'CLOSED'
  ).length;

  const categoryBreakdown = categories.map((cat) => ({
    name: cat.name.split('&')[0].trim(),
    value: complaints.filter((c) => c.categoryId === cat.id).length || 1,
  }));

  const unassigned = complaints.filter((c) => c.status === 'SUBMITTED');

  return (
    <div className="space-y-6">
      {/* 4 Required KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Students"
          value={totalStudents}
          subtitle={`${students.filter((s) => s.isActive).length} active AKGEC accounts`}
          icon={GraduationCap}
          accent="sky"
          delay={0.02}
        />
        <StatCard
          title="Total Complaints"
          value={totalComplaints}
          subtitle="All-time campus tickets"
          icon={ClipboardList}
          accent="primary"
          delay={0.06}
        />
        <StatCard
          title="Pending Complaints"
          value={pendingComplaints}
          subtitle={`${unassigned.length} awaiting assignment`}
          icon={Clock3}
          accent="amber"
          delay={0.1}
        />
        <StatCard
          title="Resolved Complaints"
          value={resolvedComplaints}
          subtitle="92% within SLA window"
          icon={CheckCircle2}
          accent="emerald"
          delay={0.14}
        />
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Monthly Complaint Volume
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Submitted vs. resolved across AKGEC blocks
              </p>
            </div>
            <Link
              to="/admin/reports"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline dark:text-rose-300"
            >
              <span>Full reports</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyAnalytics} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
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
                <Bar dataKey="submitted" name="Submitted" fill="#e1314e" radius={[6, 6, 0, 0]} />
                <Bar dataKey="resolved" name="Resolved" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Category Split
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Distribution by maintenance wing
          </p>
          <div className="mt-2 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryBreakdown}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={4}
                >
                  {categoryBreakdown.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid rgba(148,163,184,0.25)',
                    backgroundColor: 'rgba(15,23,42,0.92)',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {categoryBreakdown.slice(0, 4).map((c, idx) => (
              <span
                key={c.name}
                className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                />
                {c.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Unassigned Complaints Quick Queue */}
      <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Complaints Awaiting Assignment
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              High-priority issues needing immediate technician dispatch
            </p>
          </div>
          <Link
            to="/admin/assign"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary px-3.5 py-2 text-xs font-semibold text-white"
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>Assign Queue</span>
          </Link>
        </div>

        <div className="space-y-3">
          {(unassigned.length > 0 ? unassigned : complaints.slice(0, 3)).map((t) => (
            <div
              key={t.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-brand-primary dark:text-rose-300">
                    {t.id}
                  </span>
                  <PriorityBadge priority={t.priority} />
                  <StatusBadge status={t.status} />
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                  {t.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.studentName} · {t.locationLabel}
                </p>
              </div>
              <Link
                to="/admin/assign"
                className="shrink-0 rounded-xl border border-slate-300/80 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
              >
                {t.assigneeName ? `Assigned: ${t.assigneeName}` : 'Assign Staff'}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
