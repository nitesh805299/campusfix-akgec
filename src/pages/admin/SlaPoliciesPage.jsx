import { useState } from 'react';
import { Clock, Pencil, Plus } from 'lucide-react';
import { PRIORITIES } from '@/backend';
import { PriorityBadge } from '@/components/dashboard/StatusBadge';
import { usePortalData } from '@/context/PortalDataContext';
import { useToast } from '@/hooks/useToast';

export default function SlaPoliciesPage() {
  const {
    departments,
    slaPolicies,
    createSlaPolicy,
    getSlaPolicyDetail,
    updateSlaPolicy,
    toggleSlaPolicyActive,
  } = usePortalData();
  const { showToast } = useToast();

  const [editingId, setEditingId] = useState(null);
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [activeFilter, setActiveFilter] = useState('ALL');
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
      const payload = {
        name: form.name.trim(),
        department: form.department || null,
        priority: form.priority,
        response_hours: Number(form.response_hours) || 1,
        resolution_hours: Number(form.resolution_hours) || 1,
      };
      if (editingId) {
        await updateSlaPolicy(editingId, payload);
        showToast({ type: 'success', title: 'SLA Policy Updated' });
      } else {
        await createSlaPolicy({ ...payload, is_active: true });
        showToast({ type: 'success', title: 'SLA Policy Created' });
      }
      setEditingId(null);
      setForm({ name: '', department: '', priority: 'HIGH', response_hours: 4, resolution_hours: 16 });
    } catch (err) {
      showToast({ type: 'error', title: 'Policy Error', message: err.message });
    }
  };

  const handleEditPolicy = async (pol) => {
    try {
      const detail = (await getSlaPolicyDetail(pol.id)) || pol;
      setEditingId(detail.id);
      setForm({
        name: detail.name || '',
        department: detail.department || '',
        priority: detail.priority || 'HIGH',
        response_hours: detail.response_hours || 4,
        resolution_hours: detail.resolution_hours || 16,
      });
    } catch (err) {
      showToast({ type: 'error', title: 'Load Failed', message: err.message });
    }
  };

  const filteredPolicies = slaPolicies.filter((pol) => {
    if (priorityFilter !== 'ALL' && pol.priority !== priorityFilter) return false;
    if (activeFilter === 'ACTIVE' && !pol.is_active) return false;
    if (activeFilter === 'INACTIVE' && pol.is_active) return false;
    return true;
  });

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <form
        onSubmit={handleSubmit}
        className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/90"
      >
        <h2 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
          {editingId ? 'Edit SLA Policy' : 'Create SLA Policy'}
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

        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-primary py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> {editingId ? 'Update Policy' : 'Save SLA Policy'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({ name: '', department: '', priority: 'HIGH', response_hours: 4, resolution_hours: 16 });
              }}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-xs font-semibold dark:border-zinc-700"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-2.5 lg:col-span-2">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
          >
            <option value="ALL">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <select
            value={activeFilter}
            onChange={(e) => setActiveFilter(e.target.value)}
            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
        {filteredPolicies.map((pol) => (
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

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleEditPolicy(pol)}
                className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                aria-label="Edit SLA policy"
              >
                <Pencil className="h-3 w-3" />
              </button>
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
          </div>
        ))}
      </div>
    </div>
  );
}
