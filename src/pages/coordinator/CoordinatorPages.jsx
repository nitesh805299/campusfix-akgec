import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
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
import { analyticsApi } from '@/backend';
import StatCard from '@/components/dashboard/StatCard';
import { PriorityBadge, StatusBadge } from '@/components/dashboard/StatusBadge';
import TicketQueueTable from '@/components/dashboard/TicketQueueTable';
import TicketWorkbenchModal from '@/components/dashboard/TicketWorkbenchModal';
import NotificationsView from '@/components/dashboard/NotificationsView';
import ProfileView from '@/components/dashboard/ProfileView';
import { useAuth } from '@/hooks/useAuth';
import { usePortalData } from '@/context/PortalDataContext';

export function CoordinatorDashboardPage() {
  const { tickets, analyticsSummary, departmentAnalytics } = usePortalData();
  const [activeId, setActiveId] = useState(null);

  const summary = analyticsSummary || {
    total_tickets: tickets.length,
    active_tickets: tickets.filter((t) => !['RESOLVED', 'CLOSED'].includes(t.status)).length,
    resolved_tickets: tickets.filter((t) => t.status === 'RESOLVED').length,
    overdue_tickets: 0,
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Department Tickets" value={summary.total_tickets ?? 0} icon={ClipboardList} />
        <StatCard title="Active Queue" value={summary.active_tickets ?? 0} icon={Clock} accent="amber" />
        <StatCard
          title="Overdue SLA"
          value={summary.overdue_tickets ?? 0}
          icon={AlertTriangle}
          accent="primary"
        />
        <StatCard
          title="Resolved"
          value={summary.resolved_tickets ?? 0}
          icon={CheckCircle2}
          accent="emerald"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/90 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
              Department Workload
            </h2>
            <Link
              to="/coordinator/analytics"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline dark:text-rose-400"
            >
              <span>Detailed Analytics</span>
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
          <h2 className="mb-3 font-display text-sm font-bold text-zinc-950 dark:text-white">
            Pending Triage / Dispatch
          </h2>
          <div className="space-y-2.5">
            {tickets.slice(0, 4).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveId(t.id)}
                className="w-full rounded-lg border border-zinc-200 p-3 text-left transition hover:border-brand-primary dark:border-zinc-800 dark:hover:border-rose-500/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-brand-primary dark:text-rose-400">
                    {t.ticket_code || t.id}
                  </span>
                  <StatusBadge status={t.status} />
                </div>
                <p className="mt-1 truncate text-xs font-semibold text-zinc-900 dark:text-white">
                  {t.title}
                </p>
                <div className="mt-1 flex items-center justify-between text-[10px] text-zinc-500">
                  <span className="truncate">{t.assigneeName || 'Unassigned'}</span>
                  <PriorityBadge priority={t.priority} />
                </div>
              </button>
            ))}
          </div>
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

export function CoordinatorQueuePage() {
  const { tickets, queueMeta, fetchQueue } = usePortalData();
  return (
    <TicketQueueTable
      tickets={tickets}
      emptyTitle="No departmental tickets"
      showOverdueFilter
      queueMeta={queueMeta}
      onFetchQueue={fetchQueue}
    />
  );
}

export function CoordinatorAnalyticsPage() {
  const { backendConnected, user } = useAuth();
  const { departments, departmentAnalytics, technicianAnalytics, fetchAnalyticsSummary } = usePortalData();

  const [departmentFilter, setDepartmentFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [deptRows, setDeptRows] = useState(null);
  const [techRows, setTechRows] = useState(null);

  const activeDept = deptRows || departmentAnalytics;
  const activeTech = techRows || technicianAnalytics;

  const handleFilter = async (e) => {
    e.preventDefault();
    if (!backendConnected || user?.isPreviewSession) return;
    const params = {
      ...(departmentFilter ? { department: departmentFilter } : {}),
      ...(fromDate ? { from_date: fromDate } : {}),
      ...(toDate ? { to_date: toDate } : {}),
    };
    const [d, t] = await Promise.all([
      analyticsApi.getDepartments(params),
      analyticsApi.getTechnicians(params),
      fetchAnalyticsSummary(params),
    ]);
    setDeptRows(d);
    setTechRows(t);
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleFilter}
        className="flex flex-wrap items-end gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/90"
      >
        <div>
          <label className="block text-[11px] font-semibold text-zinc-500">Department</label>
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="mt-1 rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-zinc-500">From Date</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="mt-1 rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-zinc-500">To Date</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="mt-1 rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-primary-hover"
        >
          Apply Scope
        </button>
      </form>

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/90">
        <div className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
            Department Metrics
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
              <tr>
                <th className="px-4 py-2.5">Department</th>
                <th className="px-4 py-2.5">Total</th>
                <th className="px-4 py-2.5">Active</th>
                <th className="px-4 py-2.5">Resolved</th>
                <th className="px-4 py-2.5">Overdue</th>
                <th className="px-4 py-2.5">Avg Hours</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {activeDept.map((d) => (
                <tr key={d.department_id}>
                  <td className="px-4 py-3 font-semibold text-zinc-900 dark:text-white">
                    {d.department_name}
                  </td>
                  <td className="px-4 py-3 font-mono">{d.total_tickets}</td>
                  <td className="px-4 py-3 font-mono text-amber-600">{d.active_tickets}</td>
                  <td className="px-4 py-3 font-mono text-emerald-600">{d.resolved_tickets}</td>
                  <td className="px-4 py-3 font-mono text-rose-600">{d.overdue_tickets}</td>
                  <td className="px-4 py-3 font-mono">
                    {d.avg_resolution_hours != null
                      ? `${Number(d.avg_resolution_hours).toFixed(1)}h`
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/90">
        <div className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
            Technician Performance
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
              <tr>
                <th className="px-4 py-2.5">Technician</th>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5">Total</th>
                <th className="px-4 py-2.5">Active</th>
                <th className="px-4 py-2.5">Resolved</th>
                <th className="px-4 py-2.5">Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {activeTech.map((tech) => (
                <tr key={tech.user_id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-zinc-900 dark:text-white">{tech.full_name}</p>
                    <p className="font-mono text-[10px] text-zinc-400">{tech.employee_student_id}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px]">{tech.user_type}</td>
                  <td className="px-4 py-3 font-mono">{tech.total_assigned}</td>
                  <td className="px-4 py-3 font-mono text-amber-600">{tech.active_assigned}</td>
                  <td className="px-4 py-3 font-mono text-emerald-600">{tech.resolved_count}</td>
                  <td className="px-4 py-3 font-mono">
                    {tech.avg_feedback_rating != null ? (
                      <span className="inline-flex items-center gap-1 text-amber-500">
                        <Star className="h-3 w-3 fill-amber-400" />
                        {Number(tech.avg_feedback_rating).toFixed(1)}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function CoordinatorNotificationsPage() {
  return <NotificationsView />;
}

export function CoordinatorProfilePage() {
  return <ProfileView />;
}
