import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Loader2,
  MapPin,
  SearchCheck,
  Send,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { usePortalData } from '@/context/PortalDataContext';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import AttachmentUploader from '@/components/dashboard/AttachmentUploader';

export default function RegisterComplaintPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { categories, locations, checkDuplicateComplaints, registerComplaint } = usePortalData();

  const [form, setForm] = useState({
    title: '',
    description: '',
    categoryId: searchParams.get('category') || '',
    locationId: '',
    priority: 'MEDIUM',
  });
  const [attachments, setAttachments] = useState([]);
  const [duplicates, setDuplicates] = useState([]);
  const [checkingDupes, setCheckingDupes] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const cat = categories.find((c) => c.id === form.categoryId);
    if (cat) {
      setForm((prev) => ({ ...prev, priority: cat.defaultPriority }));
    }
  }, [form.categoryId, categories]);

  const handleCheckDuplicates = async () => {
    if (!form.title.trim() && !form.locationId) {
      showToast({
        type: 'warning',
        title: 'Enter Title or Location',
        message: 'Provide a complaint title or location to check for existing open tickets.',
      });
      return;
    }
    setCheckingDupes(true);
    const matches = await checkDuplicateComplaints({
      title: form.title,
      categoryId: form.categoryId,
      locationId: form.locationId,
    });
    setDuplicates(matches);
    setCheckingDupes(false);
    showToast({
      type: matches.length ? 'warning' : 'success',
      title: matches.length ? `${matches.length} Similar Open Ticket(s) Found` : 'No Duplicates Found',
      message: matches.length
        ? 'Review matching tickets below before submitting a duplicate.'
        : 'Looks unique! Ready to submit.',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 5) {
      showToast({
        type: 'error',
        title: 'Title Too Short',
        message: 'Describe the issue in at least 5 characters.',
      });
      return;
    }
    if (!form.categoryId || !form.locationId) {
      showToast({
        type: 'error',
        title: 'Missing Category or Location',
        message: 'Please select both a complaint category and AKGEC campus location.',
      });
      return;
    }
    if (form.description.trim().length < 15) {
      showToast({
        type: 'error',
        title: 'Description Too Short',
        message: 'Provide clear maintenance details (at least 15 characters).',
      });
      return;
    }

    setSubmitting(true);
    const created = await registerComplaint({
      ...form,
      student: user,
      attachments,
    });
    setSubmitting(false);

    showToast({
      type: 'success',
      title: `Complaint ${created.id} Registered`,
      message: 'Submitted to CampusFix queue. Track real-time technician updates anytime.',
    });
    navigate(`/student/tracking?ticket=${created.id}`);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80 sm:p-8"
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Submit Campus Maintenance Ticket
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Mapped to <code className="font-mono">POST /tickets/</code> &amp;{' '}
              <code className="font-mono">POST /tickets/check-duplicates/</code>
            </p>
          </div>
          <button
            type="button"
            onClick={handleCheckDuplicates}
            disabled={checkingDupes}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-500/20 dark:text-amber-300"
          >
            {checkingDupes ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <SearchCheck className="h-3.5 w-3.5" />
            )}
            <span>Check Duplicate Tickets</span>
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Complaint Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Broken classroom ceiling fan in CS/IT Room 205"
              className="w-full rounded-xl border border-slate-300/80 bg-white/85 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
                className="w-full rounded-xl border border-slate-300/80 bg-white/85 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-primary dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
              >
                <option value="">Select maintenance category</option>
                {categories
                  .filter((c) => c.isActive)
                  .map((c) => (
                    <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900">
                      {c.name} ({c.department})
                    </option>
                  ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                AKGEC Location <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select
                  value={form.locationId}
                  onChange={(e) => setForm((p) => ({ ...p, locationId: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300/80 bg-white/85 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none focus:border-brand-primary dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
                >
                  <option value="">Select block, floor &amp; room</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id} className="bg-white dark:bg-slate-900">
                      {loc.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Priority Level
            </label>
            <div className="grid grid-cols-4 gap-2">
              {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, priority: lvl }))}
                  className={`rounded-xl border py-2 text-xs font-bold transition ${
                    form.priority === lvl
                      ? 'border-brand-primary bg-brand-primary/15 text-brand-primary dark:text-rose-300'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/5'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Detailed Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Explain exact location, symptom, safety risk, and availability timing..."
              className="w-full rounded-xl border border-slate-300/80 bg-white/85 p-3.5 text-sm text-slate-900 outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
            />
          </div>

          {/* Photo, Video & File Attachments (up to 100MB) */}
          <AttachmentUploader attachments={attachments} onChange={setAttachments} />
        </div>

        {/* Duplicate Warning List */}
        {duplicates.length > 0 && (
          <div className="mt-5 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
              <AlertTriangle className="h-4 w-4" />
              <span>Similar Active Complaints Already Logged</span>
            </div>
            <div className="mt-2.5 space-y-2">
              {duplicates.map((d) => (
                <div
                  key={d.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/80 px-3 py-2 text-xs dark:bg-slate-900/80"
                >
                  <div>
                    <span className="font-mono font-bold text-brand-primary dark:text-rose-300">
                      {d.id}
                    </span>{' '}
                    <span className="font-medium text-slate-800 dark:text-slate-200">{d.title}</span>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-primary to-rose-700 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-primary/25 transition hover:brightness-110 disabled:opacity-60"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span>Submit Complaint</span>
          </button>
        </div>
      </form>
    </div>
  );
}
