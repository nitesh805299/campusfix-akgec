import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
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
import TicketWorkbenchModal from '@/components/dashboard/TicketWorkbenchModal';
import { usePortalData } from '@/context/PortalDataContext';

const PIE_COLORS = ['#9e1b32', '#f59e0b', '#0ea5e9', '#10b981', '#8b5cf6', '#71717a'];

export default function AdminDashboardPage() {
  const { tickets, analyticsSummary, departmentAnalytics } = usePortalData();
  const [activeId, setActiveId] = useState(null);

  const summary = analyticsSummary || {
    total_tickets: tickets.length,
    active_tickets: tickets.filter((t) => !['RESOLVED', 'CLOSED'].includes(t.status)).length,
    resolved_tickets: tickets.filter((t) => t.status === 'RESOLVED').length,
    closed_tickets: tickets.filter((t) => t.status === 'CLOSED').length,
    overdue_tickets: 0,
    by_priority: {},
  };

  const priorityData = Object.entries(summary.by_priority || {}).map(([name, value]) => ({
    name,
    value,
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Complaints"
          value={summary.total_tickets ?? 0}
          subtitle="Campus-wide volume"
          icon={ClipboardList}
        />
        <StatCard
          title="Active Queue"
          value={summary.active_tickets ?? 0}
          subtitle={`${tickets.filter((t) => t.status === 'SUBMITTED').length} unassigned`}
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Overdue SLA"
          value={summary.overdue_tickets ?? 0}
          subtitle="Require escalation / triage"
          icon={AlertTriangle}
          accent="primary"
        />
        <StatCard
          title="Resolved & Closed"
          value={(summary.resolved_tickets ?? 0) + (summary.closed_tickets ?? 0)}
          subtitle={`Avg ${Number(summary.avg_resolution_hours || 0).toFixed(1)}h`}
          icon={CheckCircle2}
          accent="emerald"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/90 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
                Department Performance
              </h2>
              <p className="text-xs text-zinc-500">Active vs. resolved tickets across departments</p>
            </div>
            <Link
              to="/admin/reports"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline dark:text-rose-400"
            >
              <span>Full Analytics</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentAnalytics}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(113,113,122,0.2)" />
                <XAxis dataKey="department_code" tick={{ fontSize: 11, fill: '#71717a' }} />
                <YAxis tick={{ fontSize: 11, fill: '#71717a' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #27272a',
                    backgroundColor: '#09090b',
                    color: '#fafafa',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="active_tickets" name="Active" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="resolved_tickets" name="Resolved" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/90">
          <h2 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
            Priority Mix
          </h2>
          <p className="text-xs text-zinc-500">Distribution by severity</p>
          <div className="mt-2 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityData.length ? priorityData : [{ name: 'None', value: 1 }]}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={45}
                  outerRadius={72}
                  paddingAngle={4}
                >
                  {(priorityData.length ? priorityData : [{ name: 'None', value: 1 }]).map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #27272a',
                    backgroundColor: '#09090b',
                    color: '#fafafa',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/90">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
            Latest Tickets
          </h2>
          <Link
            to="/admin/queue"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline dark:text-rose-400"
          >
            <span>Open Full Queue</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="space-y-2.5">
          {tickets.slice(0, 5).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveId(t.id)}
              className="flex w-full flex-col justify-between gap-2 rounded-lg border border-zinc-200 p-3.5 text-left transition hover:border-brand-primary dark:border-zinc-800 dark:hover:border-rose-500/60 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-brand-primary dark:text-rose-400">
                    {t.ticket_code || t.id}
                  </span>
                  <PriorityBadge priority={t.priority} />
                  <StatusBadge status={t.status} />
                </div>
                <p className="mt-1 text-xs font-semibold text-zinc-900 dark:text-white">{t.title}</p>
                <p className="text-[11px] text-zinc-500">
                  {t.locationLabel || t.location_name} · Assignee: {t.assigneeName || 'Unassigned'}
                </p>
              </div>
              <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                Triage / Assign →
              </span>
            </button>
          ))}
        </div>
      </div>

      <TicketWorkbenchModal
        ticketId={activeId}
        isOpen={Boolean(activeId)}
        onClose={() => setActiveId(null)}
      />
    </div>
  );
}
