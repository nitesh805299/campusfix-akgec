import { useMemo, useState } from 'react';
import { CheckCircle2, Search, ShieldOff } from 'lucide-react';
import { usePortalData } from '@/context/PortalDataContext';
import { useToast } from '@/hooks/useToast';
import ConfirmDialog from '@/components/dashboard/ConfirmDialog';

export default function StudentManagementPage() {
  const { students, toggleStudentActive } = usePortalData();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.universityRollNo.toLowerCase().includes(q) ||
        s.studentRollNo.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q)
    );
  }, [students, query]);

  const handleConfirmToggle = async () => {
    if (!confirmTarget) return;
    await toggleStudentActive(confirmTarget.id);
    showToast({
      type: 'success',
      title: 'Student Status Updated',
      message: `${confirmTarget.fullName} is now ${
        confirmTarget.isActive ? 'deactivated' : 'active'
      }.`,
    });
    setConfirmTarget(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search students by name, @akgec.ac.in email, roll number, or branch..."
            className="w-full rounded-xl border border-slate-300/80 bg-white/85 py-2 pl-10 pr-3.5 text-xs text-slate-900 outline-none focus:border-brand-primary dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
          />
        </div>
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Showing {filtered.length} of {students.length} students
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/85 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3.5">Student</th>
                <th className="px-4 py-3.5">Roll Numbers</th>
                <th className="px-4 py-3.5">Department / Year</th>
                <th className="px-4 py-3.5">Tickets</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-white/5">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900 dark:text-white">{s.fullName}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{s.email}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[11px]">
                    <p className="text-slate-800 dark:text-slate-200">{s.studentRollNo}</p>
                    <p className="text-slate-400">AKTU: {s.universityRollNo}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-800 dark:text-slate-200">{s.department}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {s.year} · {s.semester}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-white">
                    {s.totalComplaints}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        s.isActive
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {s.isActive ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <ShieldOff className="h-3 w-3" />
                      )}
                      {s.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setConfirmTarget(s)}
                      className="rounded-lg border border-slate-300/80 px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
                    >
                      {s.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleConfirmToggle}
        title={confirmTarget?.isActive ? 'Deactivate Student Account?' : 'Activate Student Account?'}
        message={`This calls PATCH /users/${confirmTarget?.id}/status/ to ${
          confirmTarget?.isActive ? 'deactivate' : 're-activate'
        } ${confirmTarget?.fullName}.`}
        confirmLabel={confirmTarget?.isActive ? 'Deactivate' : 'Activate'}
        variant={confirmTarget?.isActive ? 'danger' : 'primary'}
      />
    </div>
  );
}
