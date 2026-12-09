import { Download } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePortalData } from '@/context/PortalDataContext';
import { useToast } from '@/hooks/useToast';

export default function ReportsAnalyticsPage() {
  const { complaints, monthlyAnalytics } = usePortalData();
  const { showToast } = useToast();

  const handleExportCsv = () => {
    const header = 'ID,Title,Category,Location,Priority,Status,Assignee\n';
    const rows = complaints
      .map(
        (c) =>
          `"${c.id}","${c.title.replace(/"/g, '""')}","${c.categoryName}","${c.locationLabel}","${c.priority}","${c.status}","${c.assigneeName || 'Unassigned'}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'campusfix-akgec-complaints-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast({
      type: 'success',
      title: 'Report Exported',
      message: 'Downloaded campusfix-akgec-complaints-report.csv.',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
        <div>
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            AKGEC Campus Maintenance Analytics
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            6-month ticket throughput &amp; mean resolution time (hours)
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-primary to-rose-700 px-4 py-2 text-xs font-semibold text-white"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export CSV Report</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
          <h3 className="mb-4 font-display text-sm font-bold text-slate-900 dark:text-white">
            Submitted vs. Resolved Tickets
          </h3>
          <div className="h-72 w-full">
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
                <Bar dataKey="submitted" name="Submitted" fill="#e1314e" radius={[6, 6, 0, 0]} />
                <Bar dataKey="resolved" name="Resolved" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
          <h3 className="mb-4 font-display text-sm font-bold text-slate-900 dark:text-white">
            Average Resolution Time (Hours)
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyAnalytics}>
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
                <Line
                  type="monotone"
                  dataKey="avgHours"
                  name="Avg Hours"
                  stroke="#f59e0b"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
