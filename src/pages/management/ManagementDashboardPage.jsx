import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Inbox,
  Wrench,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StatCard from '@/components/dashboard/StatCard';
import { PriorityBadge, StatusBadge } from '@/components/dashboard/StatusBadge';
import { usePortalData } from '@/context/PortalDataContext';

export default function ManagementDashboardPage() {
  const { complaints, monthlyAnalytics } = usePortalData();

  const assignedTickets = complaints.filter((c) => c.assigneeId || c.status !== 'SUBMITTED');
  const newTasks = complaints.filter((c) => c.status === 'ASSIGNED');
  const inProgress = complaints.filter((c) => c.status === 'IN_PROGRESS');
  const resolved = complaints.filter((c) => c.status === 'RESOLVED' || c.status === 'CLOSED');

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Assigned Complaints"
          value={assignedTickets.length}
          subtitle="Active & historical queue"
          icon={ClipboardCheck}
          accent="primary"
          delay={0.02}
        />
        <StatCard
          title="New Tasks"
          value={newTasks.length}
          subtitle="Awaiting Accept / Reject"
          icon={Inbox}
          accent="amber"
          delay={0.06}
        />
        <StatCard
          title="In Progress"
          value={inProgress.length}
          subtitle="On-site repair underway"
          icon={Wrench}
          accent="sky"
          delay={0.1}
        />
        <StatCard
          title="Resolved Tasks"
          value={resolved.length}
          subtitle="Completed with verification"
          icon={CheckCircle2}
          accent="emerald"
          delay={0.14}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Monthly Resolution Output
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Completed maintenance jobs across AKGEC blocks
              </p>
            </div>
            <Link
              to="/management/progress"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline dark:text-rose-300"
            >
              <span>Update Work</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyAnalytics}>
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
                <Bar dataKey="resolved" name="Resolved Jobs" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Quick Technician Actions
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Jump directly to pending task acceptance or completion photo uploads.
            </p>
            <div className="mt-4 space-y-2.5">
              <Link
                to="/management/new-tasks"
                className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs font-semibold text-amber-800 transition hover:bg-amber-500/20 dark:text-amber-300"
              >
                <span className="inline-flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Review {newTasks.length} New Task(s)
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/management/progress"
                className="flex items-center justify-between rounded-xl border border-brand-primary/30 bg-brand-primary/10 px-4 py-3 text-xs font-semibold text-brand-primary transition hover:bg-brand-primary/20 dark:text-rose-300"
              >
                <span className="inline-flex items-center gap-2">
                  <Camera className="h-4 w-4" />
                  Upload Photos &amp; Resolve
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-slate-100/80 p-3 text-[11px] text-slate-600 dark:bg-white/5 dark:text-slate-300">
            Synced with <code className="font-mono">/tickets/queue/</code>,{' '}
            <code className="font-mono">/tickets/:id/status/</code> &amp;{' '}
            <code className="font-mono">/tickets/:id/attachments/</code>.
          </div>
        </div>
      </div>

      {/* Active Queue List */}
      <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
        <h2 className="mb-4 font-display text-sm font-bold text-slate-900 dark:text-white">
          Current Assigned Queue
        </h2>
        <div className="space-y-3">
          {assignedTickets.slice(0, 4).map((t) => (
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
                  {t.locationLabel} · Assigned to {t.assigneeName || 'Team'}
                </p>
              </div>
              <Link
                to="/management/progress"
                className="shrink-0 rounded-xl border border-slate-300/80 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-white dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
              >
                Manage Task
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
