import { useState } from 'react';
import { Send, UserCheck } from 'lucide-react';
import { usePortalData } from '@/context/PortalDataContext';
import { useToast } from '@/hooks/useToast';
import { PriorityBadge, StatusBadge } from '@/components/dashboard/StatusBadge';
import EmptyState from '@/components/dashboard/EmptyState';

export default function AssignComplaintsPage() {
  const { complaints, staff, assignComplaint } = usePortalData();
  const { showToast } = useToast();

  const [assignments, setAssignments] = useState({});

  const assignableTickets = complaints.filter(
    (c) => c.status === 'SUBMITTED' || c.status === 'ASSIGNED'
  );

  const handleAssign = async (ticketId) => {
    const entry = assignments[ticketId];
    if (!entry?.staffId) {
      showToast({
        type: 'warning',
        title: 'Select Staff Member',
        message: 'Choose a maintenance technician or supervisor before assigning.',
      });
      return;
    }

    await assignComplaint(ticketId, entry.staffId, entry.message);
    showToast({
      type: 'success',
      title: `Ticket ${ticketId} Assigned`,
      message: 'Dispatched via POST /tickets/:id/assign/ and notified technician.',
    });
  };

  if (assignableTickets.length === 0) {
    return (
      <EmptyState
        icon={UserCheck}
        title="All open complaints are dispatched"
        description="No unassigned or pending-dispatch tickets right now."
      />
    );
  }

  return (
    <div className="space-y-4">
      {assignableTickets.map((t) => {
        const draft = assignments[t.id] || { staffId: t.assigneeId || '', message: '' };
        return (
          <div
            key={t.id}
            className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-brand-primary dark:text-rose-300">
                    {t.id}
                  </span>
                  <PriorityBadge priority={t.priority} />
                  <StatusBadge status={t.status} />
                </div>
                <h3 className="mt-1.5 font-display text-sm font-bold text-slate-900 dark:text-white">
                  {t.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.locationLabel} · {t.categoryName} · Reported by {t.studentName}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-200/70 pt-4 dark:border-white/10 md:grid-cols-3">
              <select
                value={draft.staffId}
                onChange={(e) =>
                  setAssignments((p) => ({
                    ...p,
                    [t.id]: { ...draft, staffId: e.target.value },
                  }))
                }
                className="rounded-xl border border-slate-300/80 bg-white px-3 py-2 text-xs font-semibold text-slate-800 dark:border-white/15 dark:bg-slate-950 dark:text-white"
              >
                <option value="">Select Maintenance Staff</option>
                {staff
                  .filter((s) => s.isActive)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.department})
                    </option>
                  ))}
              </select>

              <input
                type="text"
                value={draft.message}
                onChange={(e) =>
                  setAssignments((p) => ({
                    ...p,
                    [t.id]: { ...draft, message: e.target.value },
                  }))
                }
                placeholder="Assignment instruction note..."
                className="rounded-xl border border-slate-300/80 bg-white/85 px-3 py-2 text-xs text-slate-900 outline-none dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
              />

              <button
                type="button"
                onClick={() => handleAssign(t.id)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-brand-primary to-rose-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{t.assigneeName ? 'Reassign Staff' : 'Dispatch Ticket'}</span>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
