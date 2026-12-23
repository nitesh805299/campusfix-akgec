import { useState } from 'react';
import { Clock, Plus } from 'lucide-react';
import { PRIORITIES } from '@/backend';
import { PriorityBadge } from '@/components/dashboard/StatusBadge';
import { usePortalData } from '@/context/PortalDataContext';
import { useToast } from '@/hooks/useToast';

export default function SlaPoliciesPage() {
  const { departments, slaPolicies, createSlaPolicy, toggleSlaPolicyActive } = usePortalData();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    department: '',
    priority: 'HIGH',
    response_hours: 4,
    resolution_hours: 16,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    try {
      await createSlaPolicy({
        name: form.name.trim(),
        department: form.department || null,
        priority: form.priority,
        response_hours: Number(form.response_hours) || 1,
        resolution_hours: Number(form.resolution_hours) || 1,
        is_active: true,
      });
      setForm({ name: '', department: '', priority: 'HIGH', response_hours: 4, resolution_hours: 16 });
      showToast({ type: 'success', title: 'SLA Policy Created' });
    } catch (err) {
      showToast({ type: 'error', title: 'Policy Error', message: err.message });
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <form
        onSubmit={handleSubmit}
        className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/90"
      >
        <h2 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
          Create SLA Policy
        </h2>
        <p className="text-[11px] text-zinc-500">
          One policy per Department + Priority, or leave Department blank for default priority SLA.
        </p>

        <input
          type="text"
          placeholder="Policy Name *"
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
        />

        <select
          value={form.department}
          onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
          className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
        >
          <option value="">Default (All Departments)</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        <select
          value={form.priority}
          onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
          className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
        >
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] font-semibold text-zinc-500">Response Hours</label>
            <input
              type="number"
              min={1}
              value={form.response_hours}
              onChange={(e) => setForm((p) => ({ ...p, response_hours: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </div>
          <div>
            <label className="text-[10px] font-semibold text-zinc-500">Resolution Hours</label>
            <input
              type="number"
              min={1}
              value={form.resolution_hours}
              onChange={(e) => setForm((p) => ({ ...p, resolution_hours: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand-primary py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" /> Save SLA Policy
        </button>
      </form>

      <div className="space-y-2.5 lg:col-span-2">
        {slaPolicies.map((pol) => (
          <div
            key={pol.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/90"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-zinc-950 dark:text-white">{pol.name}</span>
                <PriorityBadge priority={pol.priority} />
              </div>
              <p className="mt-1 flex items-center gap-3 text-[11px] text-zinc-500">
                <span>{pol.department_name || 'Default Policy'}</span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <Clock className="h-3 w-3" />
                  Resp: {pol.response_hours}h · Res: {pol.resolution_hours}h
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => toggleSlaPolicyActive(pol)}
              className={`rounded-lg border px-3 py-1 text-[11px] font-semibold ${
                pol.is_active
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-zinc-300 text-zinc-500 dark:border-zinc-700'
              }`}
            >
              {pol.is_active ? 'Active' : 'Inactive'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
