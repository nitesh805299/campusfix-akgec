import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Download,
  Loader2,
  Lock,
  MessageSquare,
  Paperclip,
  Send,
  ShieldAlert,
  Star,
  Trash2,
  UserCheck,
} from 'lucide-react';
import Modal from '@/components/dashboard/Modal';
import { PriorityBadge, StatusBadge } from '@/components/dashboard/StatusBadge';
import { ATTACHMENT_RULES, PRIORITIES } from '@/backend';
import { ROLES } from '@/config/college';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { usePortalData } from '@/context/PortalDataContext';
import { formatFileSize } from './AttachmentUploader';

function toLocalDateTimeInput(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function TicketWorkbenchModal({ ticketId, isOpen, onClose }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const {
    getTicketDetail,
    getTicketComments,
    listTicketAttachments,
    fetchAssignees,
    assignees,
    departments,
    categories,
    assignTicket,
    updateTicketStatus,
    triageTicket,
    addTicketComment,
    escalateTicket,
    submitTicketFeedback,
    uploadTicketAttachment,
    downloadTicketAttachment,
    deleteTicketAttachment,
  } = usePortalData();

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('timeline'); // timeline | attachments | manage | feedback

  // Forms
  const [commentText, setCommentText] = useState('');
  const [commentVis, setCommentVis] = useState('PUBLIC');
  const [statusMessage, setStatusMessage] = useState('');
  const [selectedAssignee, setSelectedAssignee] = useState('');
  const [assigneeRoleFilter, setAssigneeRoleFilter] = useState('ALL');
  const [assignMessage, setAssignMessage] = useState('');
  const [escalateReason, setEscalateReason] = useState('');
  const [rating, setRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [triageForm, setTriageForm] = useState({
    priority: '',
    department: '',
    category: '',
    due_at: '',
    is_common_area: false,
    message: '',
  });
  const [attVisibility, setAttVisibility] = useState('PUBLIC');
  const [timelineFilter, setTimelineFilter] = useState('ALL');
  const [attFilter, setAttFilter] = useState('ALL');
  const [filteredActivities, setFilteredActivities] = useState(null);
  const [filteredAttachments, setFilteredAttachments] = useState(null);
  const [busyAction, setBusyAction] = useState('');

  const isReporter = user?.role === ROLES.STUDENT || user?.role === ROLES.FACULTY;
  const isStaff = user?.role === ROLES.STAFF || user?.role === ROLES.TECHNICIAN;
  const isCoordinator = user?.role === ROLES.COORDINATOR;
  const isAdmin = user?.role === ROLES.ADMIN;
  const isOperational = isStaff || isCoordinator || isAdmin;

  const loadDetail = async () => {
    if (!ticketId) return;
    setLoading(true);
    try {
      const data = await getTicketDetail(ticketId);
      setDetail(data);
      setFilteredActivities(null);
      setFilteredAttachments(null);
      if (data) {
        setSelectedAssignee(data.assignee || '');
        setTriageForm({
          priority: data.priority || 'MEDIUM',
          department: data.department || '',
          category: data.category || '',
          due_at: toLocalDateTimeInput(data.due_at),
          is_common_area: Boolean(data.is_common_area),
          message: '',
        });
      }
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Unable to Load Ticket',
        message: err.message,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && ticketId) {
      setTab('timeline');
      setTimelineFilter('ALL');
      setAttFilter('ALL');
      loadDetail();
    } else {
      setDetail(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, ticketId]);

  const handleTimelineFilter = async (vis) => {
    setTimelineFilter(vis);
    if (!detail) return;
    try {
      const rows = await getTicketComments(
        detail.id,
        vis === 'ALL' ? {} : { visibility: vis }
      );
      setFilteredActivities(rows);
    } catch (err) {
      showToast({ type: 'error', title: 'Filter Failed', message: err.message });
    }
  };

  const handleAttFilter = async (vis) => {
    setAttFilter(vis);
    if (!detail) return;
    try {
      const rows = await listTicketAttachments(
        detail.id,
        vis === 'ALL' ? {} : { visibility: vis }
      );
      setFilteredAttachments(rows);
    } catch (err) {
      showToast({ type: 'error', title: 'Filter Failed', message: err.message });
    }
  };

  const runAction = async (label, fn) => {
    setBusyAction(label);
    try {
      await fn();
      await loadDetail();
    } catch (err) {
      showToast({
        type: 'error',
        title: `${label} Failed`,
        message: err.message || 'Server rejected this action.',
      });
    } finally {
      setBusyAction('');
    }
  };

  const handleStatusTransition = (nextStatus, requiresMessage = false) => {
    if (requiresMessage && !statusMessage.trim()) {
      showToast({
        type: 'warning',
        title: 'Message Required',
        message: `Backend requires a status note when moving to ${nextStatus}.`,
      });
      return;
    }
    runAction('Status Update', async () => {
      await updateTicketStatus(detail.id, {
        status: nextStatus,
        message: statusMessage.trim(),
      });
      setStatusMessage('');
      showToast({
        type: 'success',
        title: 'Status Updated',
        message: `Ticket moved to ${nextStatus}.`,
      });
    });
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    runAction('Comment', async () => {
      await addTicketComment(detail.id, {
        message: commentText.trim(),
        visibility: isReporter ? 'PUBLIC' : commentVis,
      });
      setCommentText('');
      showToast({ type: 'success', title: 'Comment Added' });
    });
  };

  const handleAssign = (e) => {
    e.preventDefault();
    if (!selectedAssignee) {
      showToast({ type: 'warning', title: 'Select Assignee' });
      return;
    }
    runAction('Assign', async () => {
      await assignTicket(detail.id, {
        assignee: selectedAssignee,
        message: assignMessage.trim(),
      });
      setAssignMessage('');
      showToast({ type: 'success', title: 'Ticket Assigned' });
    });
  };

  const handleTriage = (e) => {
    e.preventDefault();
    const payload = {};
    if (triageForm.priority && triageForm.priority !== detail.priority) {
      payload.priority = triageForm.priority;
    }
    if (triageForm.department && triageForm.department !== detail.department) {
      payload.department = triageForm.department;
    }
    if (triageForm.category && triageForm.category !== detail.category) {
      payload.category = triageForm.category;
    }
    if (triageForm.is_common_area !== Boolean(detail.is_common_area)) {
      payload.is_common_area = triageForm.is_common_area;
    }
    const existingDue = toLocalDateTimeInput(detail.due_at);
    if (triageForm.due_at !== existingDue) {
      payload.due_at = triageForm.due_at ? new Date(triageForm.due_at).toISOString() : null;
    }
    if (triageForm.message.trim()) {
      payload.message = triageForm.message.trim();
    }
    if (Object.keys(payload).length === 0) {
      showToast({ type: 'warning', title: 'No Changes', message: 'Modify at least one triage field or add a note.' });
      return;
    }
    runAction('Triage', async () => {
      await triageTicket(detail.id, payload);
      setTriageForm((p) => ({ ...p, message: '' }));
      showToast({ type: 'success', title: 'Triage Saved' });
    });
  };

  const handleEscalate = (e) => {
    e.preventDefault();
    if (!escalateReason.trim()) {
      showToast({ type: 'warning', title: 'Reason Required', message: 'Enter escalation reason.' });
      return;
    }
    runAction('Escalate', async () => {
      await escalateTicket(detail.id, escalateReason.trim());
      setEscalateReason('');
      showToast({ type: 'warning', title: 'Ticket Escalated' });
    });
  };

  const handleFeedback = (e) => {
    e.preventDefault();
    runAction('Feedback', async () => {
      await submitTicketFeedback(detail.id, { rating, comment: feedbackComment.trim() });
      showToast({ type: 'success', title: 'Feedback Submitted' });
    });
  };

  const handleUploadFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    if (file.size > ATTACHMENT_RULES.maxFileSizeBytes) {
      showToast({
        type: 'error',
        title: 'File Too Large',
        message: `Max ${ATTACHMENT_RULES.maxFileSizeMB} MB allowed per file.`,
      });
      return;
    }
    runAction('Upload', async () => {
      await uploadTicketAttachment(detail.id, file, isReporter ? 'PUBLIC' : attVisibility);
      showToast({ type: 'success', title: 'Attachment Uploaded' });
    });
  };

  const isActiveTicket =
    detail && !['RESOLVED', 'CLOSED'].includes(detail.status);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={detail?.ticket_code || 'Ticket Workbench'}
      subtitle={detail ? `${detail.locationLabel} · ${detail.departmentName || ''}` : 'Loading...'}
      maxWidthClass="max-w-3xl"
    >
      {loading && !detail ? (
        <div className="flex items-center justify-center py-12 text-xs text-zinc-500">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-brand-primary" />
          Loading ticket details...
        </div>
      ) : detail ? (
        <div className="space-y-5 text-xs">
          {/* Header Meta */}
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={detail.status} />
              <PriorityBadge priority={detail.priority} />
              {detail.is_common_area && (
                <span className="rounded border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                  Common Area
                </span>
              )}
              {detail.due_at && (
                <span className="inline-flex items-center gap-1 rounded border border-zinc-300 px-2 py-0.5 font-mono text-[10px] text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
                  <Clock className="h-3 w-3" />
                  SLA Due: {new Date(detail.due_at).toLocaleString('en-IN')}
                </span>
              )}
            </div>
            <h3 className="mt-2.5 font-display text-base font-bold text-zinc-950 dark:text-white">
              {detail.title}
            </h3>
            <p className="mt-1.5 leading-relaxed text-zinc-600 dark:text-zinc-300">
              {detail.description}
            </p>
            <div className="mt-3 flex flex-wrap gap-4 border-t border-zinc-200 pt-2.5 text-[11px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              <span>Reporter: <strong className="text-zinc-800 dark:text-zinc-200">{detail.reporterName || 'Member'}</strong></span>
              <span>Category: <strong className="text-zinc-800 dark:text-zinc-200">{detail.categoryName}</strong></span>
              <span>Assignee: <strong className="text-zinc-800 dark:text-zinc-200">{detail.assigneeName || 'Unassigned'}</strong></span>
            </div>
          </div>

          {/* Role-Specific Status Transitions */}
          <div className="rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Workflow Actions
            </p>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <input
                type="text"
                value={statusMessage}
                onChange={(e) => setStatusMessage(e.target.value)}
                placeholder="Action note (required for On Hold, Resolved, Reopened)..."
                className="flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900 outline-none focus:border-brand-primary dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
              />
              <div className="flex flex-wrap gap-2">
                {(isCoordinator || isAdmin) &&
                  (detail.status === 'SUBMITTED' || detail.status === 'REOPENED') && (
                    <button
                      type="button"
                      disabled={Boolean(busyAction)}
                      onClick={() => handleStatusTransition('UNDER_REVIEW')}
                      className="rounded-lg border border-violet-500/40 bg-violet-500/10 px-3 py-1.5 font-semibold text-violet-700 hover:bg-violet-500/20 dark:text-violet-300"
                    >
                      Under Review
                    </button>
                  )}

                {isStaff && detail.status === 'ASSIGNED' && (
                  <button
                    type="button"
                    disabled={Boolean(busyAction)}
                    onClick={() => handleStatusTransition('IN_PROGRESS')}
                    className="rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700"
                  >
                    Start Work (In Progress)
                  </button>
                )}

                {(isStaff || isCoordinator || isAdmin) && detail.status === 'IN_PROGRESS' && (
                  <button
                    type="button"
                    disabled={Boolean(busyAction)}
                    onClick={() => handleStatusTransition('ON_HOLD', true)}
                    className="rounded-lg border border-orange-500/40 bg-orange-500/10 px-3 py-1.5 font-semibold text-orange-700 dark:text-orange-300"
                  >
                    Put On Hold
                  </button>
                )}

                {isStaff && detail.status === 'IN_PROGRESS' && (
                  <button
                    type="button"
                    disabled={Boolean(busyAction)}
                    onClick={() => handleStatusTransition('RESOLVED', true)}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                  >
                    Mark Resolved
                  </button>
                )}

                {isStaff && detail.status === 'ON_HOLD' && (
                  <button
                    type="button"
                    disabled={Boolean(busyAction)}
                    onClick={() => handleStatusTransition('RESOLVED', true)}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                  >
                    Mark Resolved
                  </button>
                )}

                {(isReporter || isAdmin) && detail.status === 'RESOLVED' && (
                  <button
                    type="button"
                    disabled={Boolean(busyAction)}
                    onClick={() => handleStatusTransition('CLOSED')}
                    className="rounded-lg bg-zinc-900 px-3 py-1.5 font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    Close Ticket
                  </button>
                )}

                {isReporter && (detail.status === 'RESOLVED' || detail.status === 'CLOSED') && (
                  <button
                    type="button"
                    disabled={Boolean(busyAction)}
                    onClick={() => handleStatusTransition('REOPENED', true)}
                    className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 font-semibold text-rose-600 dark:text-rose-300"
                  >
                    Reopen Ticket
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Section Tabs */}
          <div className="flex flex-wrap gap-1 border-b border-zinc-200 dark:border-zinc-800">
            {[
              ['timeline', 'Timeline & Comments'],
              ['attachments', `Attachments (${detail.attachments?.length || 0})`],
              ...(isOperational || isActiveTicket ? [['manage', isCoordinator || isAdmin ? 'Assign / Triage / Escalate' : 'Escalate']] : []),
              ...(detail.status === 'RESOLVED' || detail.status === 'CLOSED'
                ? [['feedback', 'Feedback']]
                : []),
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`border-b-2 px-3 py-2 text-xs font-semibold transition ${
                  tab === key
                    ? 'border-brand-primary text-brand-primary dark:text-rose-400'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* TAB 1: Timeline & Comments */}
          {tab === 'timeline' && (
            <div className="space-y-4">
              {isOperational && (
                <div className="flex items-center justify-end gap-1.5">
                  <span className="text-[11px] text-zinc-500">Filter:</span>
                  {['ALL', 'PUBLIC', 'INTERNAL'].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => handleTimelineFilter(v)}
                      className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                        timelineFilter === v
                          ? 'bg-brand-primary text-white'
                          : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              )}
              <div className="max-h-60 space-y-2.5 overflow-y-auto pr-1">
                {((filteredActivities ?? detail.activities) || []).length === 0 ? (
                  <p className="text-zinc-500">No activity entries yet.</p>
                ) : (
                  (filteredActivities ?? detail.activities).map((act) => (
                    <div
                      key={act.id}
                      className={`rounded-lg border p-3 ${
                        act.visibility === 'INTERNAL'
                          ? 'border-amber-500/30 bg-amber-500/5'
                          : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-zinc-900 dark:text-white">
                            {act.actor_name || 'System'}
                          </span>
                          <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                            {act.action}
                          </span>
                          {act.visibility === 'INTERNAL' && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                              <Lock className="h-2.5 w-2.5" /> INTERNAL
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[10px] text-zinc-400">
                          {act.created_at ? new Date(act.created_at).toLocaleString('en-IN') : ''}
                        </span>
                      </div>
                      {act.message && (
                        <p className="mt-1 text-zinc-600 dark:text-zinc-300">{act.message}</p>
                      )}
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleAddComment} className="space-y-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 font-semibold text-zinc-700 dark:text-zinc-300">
                    <MessageSquare className="h-3.5 w-3.5" /> Add Comment
                  </span>
                  {isOperational && (
                    <div className="flex items-center gap-1.5">
                      {['PUBLIC', 'INTERNAL'].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setCommentVis(v)}
                          className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                            commentVis === v
                              ? 'bg-brand-primary text-white'
                              : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={
                      commentVis === 'INTERNAL'
                        ? 'Write internal operational note (hidden from reporter)...'
                        : 'Write a public comment...'
                    }
                    className="flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-primary dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                  />
                  <button
                    type="submit"
                    disabled={Boolean(busyAction)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-brand-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-primary-hover"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Post</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: Private Attachments */}
          {tab === 'attachments' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {isOperational && (
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-zinc-500">View:</span>
                      {['ALL', 'PUBLIC', 'INTERNAL'].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => handleAttFilter(v)}
                          className={`rounded px-2 py-1 text-[10px] font-semibold ${
                            attFilter === v
                              ? 'bg-brand-primary text-white'
                              : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-zinc-500">Upload as:</span>
                      {['PUBLIC', 'INTERNAL'].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setAttVisibility(v)}
                          className={`rounded px-2 py-1 text-[10px] font-semibold ${
                            attVisibility === v
                              ? 'bg-brand-primary text-white'
                              : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
                  <Paperclip className="h-3.5 w-3.5" />
                  <span>Upload Evidence (Max 5 MB)</span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    className="hidden"
                    onChange={handleUploadFile}
                  />
                </label>
              </div>

              {((filteredAttachments ?? detail.attachments) || []).length === 0 ? (
                <p className="rounded-lg border border-dashed border-zinc-300 p-6 text-center text-zinc-500 dark:border-zinc-700">
                  No attachments uploaded for this ticket.
                </p>
              ) : (
                <div className="space-y-2">
                  {(filteredAttachments ?? detail.attachments).map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"
                    >
                      <div>
                        <p className="font-semibold text-zinc-900 dark:text-white">
                          {att.name || att.file_type || 'Attachment'}
                        </p>
                        <p className="font-mono text-[10px] text-zinc-500">
                          {att.visibility} · {formatFileSize(att.file_size || att.size || 0)} ·{' '}
                          {att.uploaded_by_name || 'User'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => downloadTicketAttachment(att)}
                          className="inline-flex items-center gap-1 rounded border border-zinc-300 px-2.5 py-1 text-[11px] font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                        >
                          <Download className="h-3 w-3" /> Download
                        </button>
                        {(isAdmin || att.uploaded_by_name === user?.fullName) && (
                          <button
                            type="button"
                            onClick={() =>
                              runAction('Delete Attachment', () => deleteTicketAttachment(att.id))
                            }
                            className="rounded p-1 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Assign / Triage / Escalate */}
          {tab === 'manage' && (
            <div className="space-y-5">
              {(isCoordinator || isAdmin) &&
                ['SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED', 'REOPENED'].includes(detail.status) && (
                  <form
                    onSubmit={handleAssign}
                    className="space-y-2.5 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
                  >
                    <p className="flex items-center justify-between gap-2 font-semibold text-zinc-900 dark:text-white">
                      <span className="flex items-center gap-1.5">
                        <UserCheck className="h-4 w-4 text-brand-primary" />
                        Assign / Reassign Staff or Technician
                      </span>
                      <select
                        value={assigneeRoleFilter}
                        onChange={(e) => {
                          const next = e.target.value;
                          setAssigneeRoleFilter(next);
                          fetchAssignees(next === 'ALL' ? {} : { user_type: next }).catch(() => {});
                        }}
                        aria-label="Filter assignable staff by role"
                        className="rounded-md border border-zinc-300 bg-white px-2 py-0.5 text-[10px] font-medium dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                      >
                        <option value="ALL">All Roles</option>
                        <option value="STAFF">Staff</option>
                        <option value="TECHNICIAN">Technician</option>
                      </select>
                    </p>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <select
                        value={selectedAssignee}
                        onChange={(e) => setSelectedAssignee(e.target.value)}
                        className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                      >
                        <option value="">Select eligible staff / technician</option>
                        {assignees
                          .filter((a) =>
                            assigneeRoleFilter === 'ALL' ? true : a.user_type === assigneeRoleFilter
                          )
                          .map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.full_name} ({a.user_type} · {a.active_ticket_count} active)
                            </option>
                          ))}
                      </select>
                      <input
                        type="text"
                        value={assignMessage}
                        onChange={(e) => setAssignMessage(e.target.value)}
                        placeholder="Optional assignment instructions..."
                        className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={Boolean(busyAction)}
                      className="rounded-lg bg-brand-primary px-4 py-1.5 font-semibold text-white hover:bg-brand-primary-hover"
                    >
                      Assign Ticket
                    </button>
                  </form>
                )}

              {(isCoordinator || isAdmin) && (
                <form
                  onSubmit={handleTriage}
                  className="space-y-2.5 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
                >
                  <p className="flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-white">
                    <ShieldAlert className="h-4 w-4 text-amber-500" />
                    Triage Ticket (Recorded as Internal Activity)
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <select
                      value={triageForm.priority}
                      onChange={(e) => setTriageForm((p) => ({ ...p, priority: e.target.value }))}
                      className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                    >
                      {PRIORITIES.map((pr) => (
                        <option key={pr} value={pr}>
                          {pr}
                        </option>
                      ))}
                    </select>
                    <select
                      value={triageForm.department}
                      onChange={(e) => setTriageForm((p) => ({ ...p, department: e.target.value }))}
                      className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                    >
                      <option value="">Keep department</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={triageForm.category}
                      onChange={(e) => setTriageForm((p) => ({ ...p, category: e.target.value }))}
                      className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                    >
                      <option value="">Keep category</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="datetime-local"
                      value={triageForm.due_at}
                      onChange={(e) => setTriageForm((p) => ({ ...p, due_at: e.target.value }))}
                      aria-label="SLA due date"
                      className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={triageForm.message}
                      onChange={(e) => setTriageForm((p) => ({ ...p, message: e.target.value }))}
                      placeholder="Optional internal triage note..."
                      className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                      <input
                        type="checkbox"
                        checked={triageForm.is_common_area}
                        onChange={(e) =>
                          setTriageForm((p) => ({ ...p, is_common_area: e.target.checked }))
                        }
                      />
                      Mark as Common-Area Issue (allows campus-wide upvotes)
                    </label>
                    <button
                      type="submit"
                      disabled={Boolean(busyAction)}
                      className="rounded-lg border border-zinc-300 px-3.5 py-1.5 font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      Save Triage
                    </button>
                  </div>
                </form>
              )}

              {(isReporter || isCoordinator || isAdmin) && isActiveTicket && (
                <form
                  onSubmit={handleEscalate}
                  className="space-y-2.5 rounded-xl border border-rose-500/30 bg-rose-500/5 p-4"
                >
                  <p className="flex items-center gap-1.5 font-semibold text-rose-700 dark:text-rose-300">
                    <AlertTriangle className="h-4 w-4" />
                    Escalate Active Ticket
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={escalateReason}
                      onChange={(e) => setEscalateReason(e.target.value)}
                      placeholder="Mandatory reason for escalation..."
                      className="flex-1 rounded-lg border border-rose-300 bg-white px-3 py-2 text-xs dark:border-rose-500/30 dark:bg-zinc-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      disabled={Boolean(busyAction)}
                      className="rounded-lg bg-rose-600 px-3.5 py-2 font-semibold text-white hover:bg-rose-700"
                    >
                      Escalate
                    </button>
                  </div>
                </form>
              )}

              {(detail.escalations || []).length > 0 && (
                <div className="space-y-2 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
                  <p className="font-semibold text-zinc-900 dark:text-white">
                    Escalation History ({detail.escalations.length})
                  </p>
                  <div className="space-y-2">
                    {detail.escalations.map((esc) => (
                      <div
                        key={esc.id}
                        className="rounded-lg border border-rose-500/20 bg-rose-500/5 p-2.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px] text-zinc-500">
                          <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                            {esc.escalated_by_name || 'User'}
                          </span>
                          <span className="font-mono">
                            {esc.created_at ? new Date(esc.created_at).toLocaleString('en-IN') : ''}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-zinc-700 dark:text-zinc-300">{esc.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: Feedback */}
          {tab === 'feedback' && (
            <div>
              {detail.feedback ? (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`h-4 w-4 ${
                          s <= detail.feedback.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-zinc-400'
                        }`}
                      />
                    ))}
                    <span className="ml-2 font-semibold text-emerald-700 dark:text-emerald-300">
                      {detail.feedback.rating}/5
                    </span>
                  </div>
                  {detail.feedback.comment && (
                    <p className="mt-2 text-zinc-700 dark:text-zinc-200">
                      "{detail.feedback.comment}"
                    </p>
                  )}
                </div>
              ) : isReporter ? (
                <form onSubmit={handleFeedback} className="space-y-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
                  <p className="font-semibold text-zinc-900 dark:text-white">
                    Rate Resolution (Allowed Once per Ticket)
                  </p>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRating(s)}
                        className="p-1"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            s <= rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-300 dark:text-zinc-700'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    placeholder="Optional comment about the resolution..."
                    className="w-full rounded-lg border border-zinc-300 bg-white p-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                  />
                  <button
                    type="submit"
                    disabled={Boolean(busyAction)}
                    className="rounded-lg bg-brand-primary px-4 py-2 font-semibold text-white hover:bg-brand-primary-hover"
                  >
                    Submit Feedback
                  </button>
                </form>
              ) : (
                <p className="text-zinc-500">Reporter has not submitted feedback yet.</p>
              )}
            </div>
          )}
        </div>
      ) : null}
    </Modal>
  );
}
