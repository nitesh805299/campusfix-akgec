import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Loader2, MapPin, SearchCheck, Send } from 'lucide-react';
import { getRoleBasePath } from '@/config/college';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { usePortalData } from '@/context/PortalDataContext';
import { MOCK_CATEGORIES, MOCK_LOCATIONS } from '@/data/mockPortalData';
import AttachmentUploader from '@/components/dashboard/AttachmentUploader';

const FALLBACK_CATEGORIES = MOCK_CATEGORIES.filter((c) => c.isActive !== false).map((c) => ({
  id: c.id,
  name: c.name,
  default_priority: c.defaultPriority || 'MEDIUM',
  department: c.department,
  evidence_required: c.evidenceRequired,
  is_active: true,
  isDummy: true,
}));

const FALLBACK_LOCATIONS = MOCK_LOCATIONS.map((l) => ({
  id: l.id,
  label: l.label,
  block: l.block,
  location_code: l.code,
  is_active: true,
  isDummy: true,
}));

export default function RegisterComplaintPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { categories, locations, checkDuplicateComplaints, registerComplaint } = usePortalData();
  const basePath = getRoleBasePath(user?.role);

  const [form, setForm] = useState({
    title: '',
    description: '',
    categoryId: searchParams.get('category') || '',
    locationId: '',
  });
  const [attachments, setAttachments] = useState([]);
  const [dupeResult, setDupeResult] = useState(null);
  const [checkingDupes, setCheckingDupes] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const backendCategories = categories.filter((c) => c.is_active !== false);
  const backendLocations = locations.filter((l) => l.is_active !== false);
  const usingDummyCategories = backendCategories.length === 0;
  const usingDummyLocations = backendLocations.length === 0;
  const activeCategories = usingDummyCategories ? FALLBACK_CATEGORIES : backendCategories;
  const activeLocations = usingDummyLocations ? FALLBACK_LOCATIONS : backendLocations;

  const handleCheckDuplicates = async () => {
    if (form.title.trim().length < 5 || !form.categoryId || !form.locationId) {
      showToast({
        type: 'warning',
        title: 'Fill Title, Category & Location',
        message: 'Backend duplicate detection requires title (min 5 chars), category, and location.',
      });
      return;
    }
    setCheckingDupes(true);
    try {
      const res = await checkDuplicateComplaints(form);
      setDupeResult(res);
      showToast({
        type: res.has_possible_duplicates ? 'warning' : 'success',
        title: res.has_possible_duplicates ? 'Possible Duplicate Found' : 'No Duplicates',
        message: res.message,
      });
    } catch (err) {
      showToast({ type: 'error', title: 'Duplicate Check Failed', message: err.message });
    } finally {
      setCheckingDupes(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 5 || form.title.trim().length > 200) {
      showToast({
        type: 'error',
        title: 'Invalid Title',
        message: 'Issue title must be between 5 and 200 characters.',
      });
      return;
    }
    if (!form.categoryId || !form.locationId) {
      showToast({
        type: 'error',
        title: 'Missing Selection',
        message: 'Select both an active Category and Location.',
      });
      return;
    }
    if (form.description.trim().length < 10) {
      showToast({
        type: 'error',
        title: 'Description Too Short',
        message: 'Please provide a detailed description (at least 10 characters).',
      });
      return;
    }

    setSubmitting(true);
    try {
      const created = await registerComplaint({ ...form, attachments });
      showToast({
        type: 'success',
        title: `Ticket ${created?.ticket_code || 'Submitted'}`,
        message: created?.isDummyPreview
          ? 'Saved locally using sample category/location (no live master data configured yet).'
          : 'Registered successfully with derived SLA policy.',
      });
      navigate(`${basePath}/complaints`);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Submission Failed',
        message: err.message || 'Unable to submit ticket.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/90 sm:p-8"
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4 dark:border-zinc-800">
          <div>
            <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
              Submit Campus Maintenance Ticket
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Priority and department SLA are derived automatically from the selected category.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCheckDuplicates}
            disabled={checkingDupes}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
          >
            {checkingDupes ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <SearchCheck className="h-3.5 w-3.5" />
            )}
            <span>Check Duplicates</span>
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Issue Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              maxLength={200}
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Broken classroom fan in room 205"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-brand-primary dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-brand-primary dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              >
                <option value="">Select category</option>
                {activeCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.default_priority || 'MEDIUM'})
                  </option>
                ))}
              </select>
              {usingDummyCategories && (
                <p className="text-[11px] text-amber-600 dark:text-amber-400">
                  Showing sample categories (no live categories found).
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Location <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <select
                  value={form.locationId}
                  onChange={(e) => setForm((p) => ({ ...p, locationId: e.target.value }))}
                  className="w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-9 pr-3 text-sm text-zinc-900 outline-none focus:border-brand-primary dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                >
                  <option value="">Select AKGEC location</option>
                  {activeLocations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
              {usingDummyLocations && (
                <p className="text-[11px] text-amber-600 dark:text-amber-400">
                  Showing sample locations (no live locations found).
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Provide detailed description of the issue..."
              className="w-full rounded-lg border border-zinc-300 bg-white p-3.5 text-sm text-zinc-900 outline-none focus:border-brand-primary dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </div>

          <AttachmentUploader attachments={attachments} onChange={setAttachments} />
        </div>

        {dupeResult?.has_possible_duplicates && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">
                {dupeResult.possible_duplicate_count} possible duplicate(s) detected
              </p>
              <p className="mt-0.5">{dupeResult.message}</p>
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-end border-t border-zinc-100 pt-4 dark:border-zinc-800">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover disabled:opacity-60"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span>Submit Complaint</span>
          </button>
        </div>
      </form>
    </div>
  );
}
