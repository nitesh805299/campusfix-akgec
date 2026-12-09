import { useState } from 'react';
import { Check, Inbox, X } from 'lucide-react';
import { usePortalData } from '@/context/PortalDataContext';
import { useToast } from '@/hooks/useToast';
import { PriorityBadge, StatusBadge } from '@/components/dashboard/StatusBadge';
import EmptyState from '@/components/dashboard/EmptyState';
import Modal from '@/components/dashboard/Modal';

export default function NewTasksPage() {
  const { complaints, updateComplaintStatus } = usePortalData();
  const { showToast } = useToast();

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const newTasks = complaints.filter((c) => c.status === 'ASSIGNED');

  const handleAccept = async (task) => {
    await updateComplaintStatus(task.id, {
      status: 'IN_PROGRESS',
      message: 'Task accepted by maintenance team. On-site inspection started.',
    });
    showToast({
      type: 'success',
      title: `Task ${task.id} Accepted`,
      message: 'Status moved to IN_PROGRESS.',
    });
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    if (rejectReason.trim().length < 5) {
      showToast({
        type: 'warning',
        title: 'Provide Reason',
        message: 'Explain why this task is being rejected/re-routed.',
      });
      return;
    }

    await updateComplaintStatus(rejectTarget.id, {
      status: 'REJECTED',
      message: `Task rejected by technician: ${rejectReason.trim()}`,
    });
    showToast({
      type: 'info',
      title: `Task ${rejectTarget.id} Rejected`,
      message: 'Returned with reason note.',
    });
    setRejectTarget(null);
    setRejectReason('');
  };

  if (newTasks.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        title="No new tasks awaiting response"
        description="All newly assigned tasks have already been accepted or reviewed."
      />
    );
  }

  return (
    <div className="space-y-4">
      {newTasks.map((task) => (
        <div
          key={task.id}
          className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-brand-primary dark:text-rose-300">
                  {task.id}
                </span>
                <PriorityBadge priority={task.priority} />
                <StatusBadge status={task.status} />
              </div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {task.title}
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {task.description}
              </p>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {task.locationLabel} · Reported by {task.studentName}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleAccept(task)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Accept Task</span>
              </button>
              <button
                type="button"
                onClick={() => setRejectTarget(task)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-300"
              >
                <X className="h-3.5 w-3.5" />
                <span>Reject</span>
              </button>
            </div>
          </div>
        </div>
      ))}

      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Reject Task ${rejectTarget?.id || ''}`}
        subtitle="Provide a clear reason so Admin can re-assign to the right wing."
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <textarea
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. Issue requires Civil & Plumbing wing rather than Electrical team..."
            className="w-full rounded-xl border border-slate-300/80 bg-white/85 p-3 text-xs text-slate-900 outline-none focus:border-brand-primary dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectTarget(null)}
              className="rounded-xl border border-slate-300/80 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-white/15 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Confirm Reject
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
