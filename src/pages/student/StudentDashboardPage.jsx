import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FilePlus2,
  ListChecks,
  Star,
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
import TicketWorkbenchModal from '@/components/dashboard/TicketWorkbenchModal';
import { useAuth } from '@/hooks/useAuth';
import { usePortalData } from '@/context/PortalDataContext';

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const { tickets, analyticsSummary } = usePortalData();
  const [activeTicketId, setActiveTicketId] = useState(null);

  const summary = analyticsSummary || {
    total_tickets: tickets.length,
    active_tickets: tickets.filter((t) => !['RESOLVED', 'CLOSED'].includes(t.status)).length,
    resolved_tickets: tickets.filter((t) => t.status === 'RESOLVED').length,
    closed_tickets: tickets.filter((t) => t.status === 'CLOSED').length,
    avg_resolution_hours: 0,
    avg_feedback_rating: 0,
    by_status: {},
  };

  const statusChartData = Object.entries(summary.by_status || {}).map(([k, v]) => ({
    name: k.replace(/_/g, ' '),
    count: v,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/90 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brand-primary dark:text-rose-400">
            {user?.employee_student_id} · {user?.user_type}
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-zinc-950 dark:text-white">
            Welcome, {user?.fullName}
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Submit campus facility tickets, inspect activity logs, and track resolution SLAs.
          </p>
        </div>

        <Link
          to="/student/register"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-primary-hover"
        >
          <FilePlus2 className="h-4 w-4" />
          <span>New Complaint</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Tickets"
          value={summary.total_tickets ?? 0}
          subtitle="Submitted by you"
          icon={ListChecks}
          accent="primary"
        />
        <StatCard
          title="Active Tickets"
          value={summary.active_tickets ?? 0}
          subtitle={`${summary.overdue_tickets ?? 0} overdue SLA`}
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Resolved / Closed"
          value={(summary.resolved_tickets ?? 0) + (summary.closed_tickets ?? 0)}
          subtitle={`Avg ${(summary.avg_resolution_hours ?? 0).toFixed(1)}h resolution`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Avg Rating"
          value={summary.avg_feedback_rating ? `${Number(summary.avg_feedback_rating).toFixed(1)}★` : '—'}
          subtitle="Post-resolution feedback"
          icon={Star}
          accent="sky"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/90 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
                Tickets by Status
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Live breakdown from <code className="font-mono">/analytics/summary/</code>
              </p>
            </div>
            <Link
              to="/student/complaints"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline dark:text-rose-400"
            >
              <span>All tickets</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={statusChartData.length ? statusChartData : [{ name: 'No Data', count: 0 }]}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(113,113,122,0.2)" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#71717a' }} />
                <YAxis tick={{ fontSize: 10, fill: '#71717a' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #27272a',
                    backgroundColor: '#09090b',
                    color: '#fafafa',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Tickets" fill="#9e1b32" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/90">
          <h3 className="mb-3 font-display text-sm font-bold text-zinc-950 dark:text-white">
            Recent Tickets
          </h3>
          <div className="space-y-2.5">
            {tickets.slice(0, 4).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTicketId(t.id)}
                className="w-full rounded-lg border border-zinc-200 p-3 text-left transition hover:border-brand-primary dark:border-zinc-800 dark:hover:border-rose-500/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-brand-primary dark:text-rose-400">
                    {t.ticket_code || t.id}
                  </span>
                  <StatusBadge status={t.status} />
                </div>
                <p className="mt-1 truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {t.title}
                </p>
                <div className="mt-1 flex items-center justify-between text-[10px] text-zinc-500">
                  <span className="truncate">{t.locationLabel || t.location_name}</span>
                  <PriorityBadge priority={t.priority} />
                </div>
              </button>
            ))}
            {tickets.length === 0 && (
              <p className="py-8 text-center text-xs text-zinc-500">No complaints submitted yet.</p>
            )}
          </div>
        </div>
      </div>

      <TicketWorkbenchModal
        ticketId={activeTicketId}
        isOpen={Boolean(activeTicketId)}
        onClose={() => setActiveTicketId(null)}
      />
    </div>
  );
}
