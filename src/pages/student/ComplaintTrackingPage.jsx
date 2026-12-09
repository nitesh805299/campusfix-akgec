import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, MapPin, UserCheck, Wrench } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { usePortalData } from '@/context/PortalDataContext';
import { PriorityBadge, StatusBadge } from '@/components/dashboard/StatusBadge';
import EmptyState from '@/components/dashboard/EmptyState';
import { AttachmentPreviewGrid } from '@/components/dashboard/AttachmentUploader';

const LIFECYCLE_STEPS = ['SUBMITTED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'];

export default function ComplaintTrackingPage() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { complaints } = usePortalData();

  const myComplaints = useMemo(
    () =>
      complaints.filter(
        (c) => !user?.id || c.studentId === user.id || c.studentEmail === user.email
      ),
    [complaints, user]
  );

  const [selectedId, setSelectedId] = useState(
    searchParams.get('ticket') || myComplaints[0]?.id || ''
  );

  useEffect(() => {
    const paramId = searchParams.get('ticket');
    if (paramId) setSelectedId(paramId);
  }, [searchParams]);

  const activeTicket =
    myComplaints.find((c) => c.id === selectedId) || myComplaints[0] || null;

  if (!activeTicket) {
    return (
      <EmptyState
        title="No complaints to track"
        description="Once you register a complaint, its live step-by-step progress timeline will appear here."
      />
    );
  }

  const currentStepIndex = Math.max(
    0,
    LIFECYCLE_STEPS.indexOf(
      activeTicket.status === 'CLOSED' ? 'RESOLVED' : activeTicket.status
    )
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Ticket Selector List */}
      <div className="space-y-3">
        <h3 className="px-1 font-display text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Select Complaint
        </h3>
        {myComplaints.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSelectedId(t.id)}
            className={`w-full rounded-2xl border p-4 text-left backdrop-blur-xl transition ${
              t.id === activeTicket.id
                ? 'border-brand-primary bg-white/95 shadow-soft-card dark:border-brand-primary/60 dark:bg-slate-900/90'
                : 'border-slate-200/80 bg-white/70 hover:bg-white dark:border-white/10 dark:bg-slate-900/55 dark:hover:bg-slate-900/80'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold text-brand-primary dark:text-rose-300">
                {t.id}
              </span>
              <StatusBadge status={t.status} />
            </div>
            <p className="mt-1.5 line-clamp-1 text-xs font-semibold text-slate-900 dark:text-white">
              {t.title}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
              {t.locationLabel}
            </p>
          </button>
        ))}
      </div>

      {/* Live Timeline Detail */}
      <div className="space-y-6 lg:col-span-2">
        <div className="rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-bold text-brand-primary dark:text-rose-300">
                  {activeTicket.id}
                </span>
                <PriorityBadge priority={activeTicket.priority} />
                <StatusBadge status={activeTicket.status} />
              </div>
              <h2 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">
                {activeTicket.title}
              </h2>
            </div>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {activeTicket.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-brand-primary dark:text-rose-300" />
              {activeTicket.locationLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Wrench className="h-3.5 w-3.5 text-amber-500" />
              {activeTicket.categoryName}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <UserCheck className="h-3.5 w-3.5 text-emerald-500" />
              {activeTicket.assigneeName || 'Awaiting Assignment'}
            </span>
          </div>

          {/* 4-Step Progress Bar */}
          <div className="mt-7 grid grid-cols-4 gap-2">
            {LIFECYCLE_STEPS.map((step, idx) => {
              const reached = idx <= currentStepIndex;
              return (
                <div key={step} className="space-y-2">
                  <div
                    className={`h-2 rounded-full transition-colors ${
                      reached ? 'bg-gradient-to-r from-brand-primary to-emerald-500' : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                  />
                  <p
                    className={`text-center text-[10px] font-bold uppercase tracking-wider ${
                      reached ? 'text-slate-900 dark:text-white' : 'text-slate-400'
                    }`}
                  >
                    {step.replace('_', ' ')}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Timeline Feed */}
          <div className="mt-7 space-y-4 border-t border-slate-200/80 pt-5 dark:border-white/10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Activity Audit Trail
            </h3>
            <div className="space-y-4">
              {activeTicket.timeline.map((ev, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-primary/15 text-brand-primary dark:text-rose-300">
                    {ev.status === 'RESOLVED' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {ev.status.replace('_', ' ')}
                      </span>
                      <span className="text-[11px] text-slate-400">{ev.timestamp}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{ev.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {activeTicket.attachments?.length > 0 && (
            <div className="mt-6 border-t border-slate-200/80 pt-5 dark:border-white/10">
              <p className="mb-3 text-xs font-bold text-slate-700 dark:text-slate-200">
                Uploaded Photos, Videos &amp; Files ({activeTicket.attachments.length})
              </p>
              <AttachmentPreviewGrid attachments={activeTicket.attachments} />
            </div>
          )}

          {activeTicket.completionPhoto && (
            <div className="mt-6 border-t border-slate-200/80 pt-5 dark:border-white/10">
              <p className="mb-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                Technician Completion Photo
              </p>
              <img
                src={activeTicket.completionPhoto}
                alt="Completion proof"
                className="h-44 w-full max-w-sm rounded-2xl border border-slate-200 object-cover dark:border-white/15"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
