import { useState } from 'react';
import { Camera, CheckCircle2, ImagePlus, Wrench } from 'lucide-react';
import { usePortalData } from '@/context/PortalDataContext';
import { useToast } from '@/hooks/useToast';
import { PriorityBadge, StatusBadge } from '@/components/dashboard/StatusBadge';
import ConfirmDialog from '@/components/dashboard/ConfirmDialog';
import EmptyState from '@/components/dashboard/EmptyState';

export default function WorkProgressPage() {
  const { complaints, updateComplaintStatus } = usePortalData();
  const { showToast } = useToast();

  const [notes, setNotes] = useState({});
  const [photos, setPhotos] = useState({});
  const [resolveTarget, setResolveTarget] = useState(null);

  const activeJobs = complaints.filter(
    (c) => c.status === 'IN_PROGRESS' || c.status === 'ON_HOLD' || c.status === 'ASSIGNED'
  );

  const handlePhotoChange = (ticketId, file) => {
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setPhotos((prev) => ({
      ...prev,
      [ticketId]: { file, previewUrl, name: file.name },
    }));
  };

  const handleUpdateProgress = async (ticketId, status) => {
    const note = notes[ticketId]?.trim();
    if (!note) {
      showToast({
        type: 'warning',
        title: 'Add Progress Note',
        message: 'Describe the work done or reason for status change.',
      });
      return;
    }

    await updateComplaintStatus(ticketId, {
      status,
      message: note,
      completionPhoto: photos[ticketId]?.previewUrl || null,
    });
    showToast({
      type: 'success',
      title: `Ticket ${ticketId} Updated`,
      message: `Status changed to ${status.replace('_', ' ')}.`,
    });
  };

  const handleConfirmResolve = async () => {
    if (!resolveTarget) return;
    const note =
      notes[resolveTarget.id]?.trim() || 'Maintenance work completed and verified on-site.';
    await updateComplaintStatus(resolveTarget.id, {
      status: 'RESOLVED',
      message: note,
      completionPhoto: photos[resolveTarget.id]?.previewUrl || null,
    });
    showToast({
      type: 'success',
      title: `${resolveTarget.id} Marked Resolved`,
      message: 'Student has been notified and can now submit feedback.',
    });
    setResolveTarget(null);
  };

  if (activeJobs.length === 0) {
    return (
      <EmptyState
        icon={CheckCircle2}
        title="No active maintenance jobs"
        description="Accept newly assigned tasks or wait for new dispatches from Admin."
      />
    );
  }

  return (
    <div className="space-y-5">
      {activeJobs.map((job) => {
        const photoData = photos[job.id];
        return (
          <div
            key={job.id}
            className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-brand-primary dark:text-rose-300">
                    {job.id}
                  </span>
                  <PriorityBadge priority={job.priority} />
                  <StatusBadge status={job.status} />
                </div>
                <h3 className="mt-1.5 font-display text-base font-bold text-slate-900 dark:text-white">
                  {job.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {job.locationLabel} · Student: {job.studentName}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-200/70 pt-4 dark:border-white/10 lg:grid-cols-3">
              <div className="space-y-2 lg:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Work Progress / Resolution Notes
                </label>
                <textarea
                  rows={3}
                  value={notes[job.id] || ''}
                  onChange={(e) => setNotes((p) => ({ ...p, [job.id]: e.target.value }))}
                  placeholder="e.g. Replaced capacitor and verified fan speed regulator safety..."
                  className="w-full rounded-xl border border-slate-300/80 bg-white/85 p-3 text-xs text-slate-900 outline-none focus:border-brand-primary dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
                />

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleUpdateProgress(job.id, 'IN_PROGRESS')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-500/20 dark:text-amber-300"
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    <span>Save In Progress</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateProgress(job.id, 'ON_HOLD')}
                    className="rounded-xl border border-slate-300/80 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
                  >
                    Put On Hold
                  </button>
                  <button
                    type="button"
                    onClick={() => setResolveTarget(job)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Mark as Resolved</span>
                  </button>
                </div>
              </div>

              {/* Completion Photo Upload */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Upload Completion Photo
                </label>
                <label className="flex h-28 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-3 text-center transition hover:border-brand-primary/50 dark:border-white/20 dark:bg-white/5">
                  {photoData ? (
                    <img
                      src={photoData.previewUrl}
                      alt={photoData.name}
                      className="h-full w-full rounded-xl object-cover"
                    />
                  ) : (
                    <>
                      <ImagePlus className="h-6 w-6 text-brand-primary dark:text-rose-300" />
                      <span className="mt-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                        Attach after-repair photo
                      </span>
                      <span className="text-[10px] text-slate-400">
                        <Camera className="mr-1 inline h-3 w-3" />
                        /tickets/:id/attachments/
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handlePhotoChange(job.id, e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>
          </div>
        );
      })}

      <ConfirmDialog
        isOpen={Boolean(resolveTarget)}
        onClose={() => setResolveTarget(null)}
        onConfirm={handleConfirmResolve}
        title={`Mark ${resolveTarget?.id} as Resolved?`}
        message="This updates the ticket status to RESOLVED via PATCH /tickets/:id/status/, notifies the student, and unlocks student feedback ratings."
        confirmLabel="Mark Resolved"
        variant="primary"
      />
    </div>
  );
}
