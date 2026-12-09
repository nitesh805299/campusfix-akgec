import { useMemo, useState } from 'react';
import { Send, Star } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { usePortalData } from '@/context/PortalDataContext';
import EmptyState from '@/components/dashboard/EmptyState';

export default function StudentFeedbackPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { complaints, submitComplaintFeedback } = usePortalData();

  const [drafts, setDrafts] = useState({});

  const resolvedTickets = useMemo(
    () =>
      complaints.filter(
        (c) =>
          c.status === 'RESOLVED' &&
          (!user?.id || c.studentId === user.id || c.studentEmail === user.email)
      ),
    [complaints, user]
  );

  const handleSetRating = (ticketId, rating) => {
    setDrafts((prev) => ({
      ...prev,
      [ticketId]: { ...(prev[ticketId] || { comment: '' }), rating },
    }));
  };

  const handleSetComment = (ticketId, comment) => {
    setDrafts((prev) => ({
      ...prev,
      [ticketId]: { ...(prev[ticketId] || { rating: 5 }), comment },
    }));
  };

  const handleSubmit = (ticketId) => {
    const draft = drafts[ticketId];
    if (!draft?.rating) {
      showToast({
        type: 'warning',
        title: 'Select Star Rating',
        message: 'Choose 1 to 5 stars before submitting feedback.',
      });
      return;
    }
    if (!draft?.comment?.trim()) {
      showToast({
        type: 'warning',
        title: 'Add Short Feedback',
        message: 'Share a brief note about the repair quality.',
      });
      return;
    }

    submitComplaintFeedback(ticketId, {
      rating: draft.rating,
      comment: draft.comment,
    });
    showToast({
      type: 'success',
      title: 'Feedback Submitted',
      message: `Thank you! Your ${draft.rating}/5 rating for ${ticketId} is now visible to Maintenance.`,
    });
  };

  if (resolvedTickets.length === 0) {
    return (
      <EmptyState
        icon={Star}
        title="No resolved tickets awaiting feedback"
        description="Once a maintenance ticket is marked Resolved, you can rate the repair quality here."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {resolvedTickets.map((ticket) => {
        const draft = drafts[ticket.id] || { rating: 0, comment: '' };
        return (
          <div
            key={ticket.id}
            className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono text-xs font-bold text-brand-primary dark:text-rose-300">
                  {ticket.id}
                </span>
                <h3 className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-white">
                  {ticket.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Technician: {ticket.assigneeName || 'Maintenance Team'} · {ticket.locationLabel}
                </p>
              </div>
            </div>

            {ticket.feedback ? (
              <div className="mt-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-4 w-4 ${
                        s <= ticket.feedback.rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-400'
                      }`}
                    />
                  ))}
                  <span className="ml-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    Submitted ({ticket.feedback.rating}/5)
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-700 dark:text-slate-200">
                  "{ticket.feedback.comment}"
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3 border-t border-slate-200/70 pt-4 dark:border-white/10">
                <div className="flex items-center gap-1.5">
                  <span className="mr-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Your Rating:
                  </span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleSetRating(ticket.id, star)}
                      className="rounded-lg p-1 transition hover:scale-110"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= draft.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <textarea
                  rows={2}
                  value={draft.comment}
                  onChange={(e) => handleSetComment(ticket.id, e.target.value)}
                  placeholder="How was the repair speed and quality?"
                  className="w-full rounded-xl border border-slate-300/80 bg-white/85 p-3 text-xs text-slate-900 outline-none focus:border-brand-primary dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
                />

                <button
                  type="button"
                  onClick={() => handleSubmit(ticket.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-brand-primary to-rose-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Submit Feedback</span>
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
