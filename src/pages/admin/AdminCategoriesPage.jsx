import { useState } from 'react';
import { MapPin, PlusCircle, Wrench } from 'lucide-react';
import { usePortalData } from '@/context/PortalDataContext';
import { useToast } from '@/hooks/useToast';
import { PriorityBadge } from '@/components/dashboard/StatusBadge';

export default function AdminCategoriesPage() {
  const { categories, locations, addCategory, addLocation } = usePortalData();
  const { showToast } = useToast();

  const [catForm, setCatForm] = useState({
    name: '',
    department: 'Electrical Maintenance',
    defaultPriority: 'HIGH',
    slaHours: 12,
    evidenceRequired: true,
    description: '',
  });

  const [locForm, setLocForm] = useState({
    campus: 'Main Campus',
    building: 'Academic Block',
    floor: '2',
    room: '205',
    location_code: '',
  });

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    await addCategory(catForm);
    setCatForm((p) => ({ ...p, name: '', description: '' }));
    showToast({
      type: 'success',
      title: 'Category Created',
      message: 'Synced with POST /masterdata/categories/ flow.',
    });
  };

  const handleAddLocation = async (e) => {
    e.preventDefault();
    if (!locForm.building.trim() || !locForm.room.trim()) return;
    await addLocation(locForm);
    setLocForm((p) => ({ ...p, room: '', location_code: '' }));
    showToast({
      type: 'success',
      title: 'Campus Location Added',
      message: 'Synced with POST /masterdata/locations/ flow.',
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Add Category */}
      <div className="space-y-4">
        <form
          onSubmit={handleAddCategory}
          className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75"
        >
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Create Maintenance Category
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            <code className="font-mono">POST /masterdata/categories/</code>
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Category name (e.g. Smart Boards)"
              value={catForm.name}
              onChange={(e) => setCatForm((p) => ({ ...p, name: e.target.value }))}
              className="rounded-xl border border-slate-300/80 bg-white/85 px-3 py-2 text-xs text-slate-900 outline-none dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
            />
            <input
              type="text"
              placeholder="Department"
              value={catForm.department}
              onChange={(e) => setCatForm((p) => ({ ...p, department: e.target.value }))}
              className="rounded-xl border border-slate-300/80 bg-white/85 px-3 py-2 text-xs text-slate-900 outline-none dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
            />
            <select
              value={catForm.defaultPriority}
              onChange={(e) => setCatForm((p) => ({ ...p, defaultPriority: e.target.value }))}
              className="rounded-xl border border-slate-300/80 bg-white px-3 py-2 text-xs text-slate-900 dark:border-white/15 dark:bg-slate-950 dark:text-white"
            >
              <option value="HIGH">HIGH Priority</option>
              <option value="MEDIUM">MEDIUM Priority</option>
              <option value="LOW">LOW Priority</option>
            </select>
            <input
              type="number"
              min={1}
              value={catForm.slaHours}
              onChange={(e) => setCatForm((p) => ({ ...p, slaHours: e.target.value }))}
              placeholder="SLA Hours"
              className="rounded-xl border border-slate-300/80 bg-white/85 px-3 py-2 text-xs text-slate-900 outline-none dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
            />
          </div>

          <button
            type="submit"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-brand-primary to-rose-700 px-4 py-2 text-xs font-semibold text-white"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>Add Category</span>
          </button>
        </form>

        <div className="space-y-2.5">
          {categories.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70"
            >
              <div className="flex items-center gap-3">
                <Wrench className="h-4 w-4 text-brand-primary dark:text-rose-300" />
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{c.name}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {c.department} · SLA {c.slaHours}h
                  </p>
                </div>
              </div>
              <PriorityBadge priority={c.defaultPriority} />
            </div>
          ))}
        </div>
      </div>

      {/* Add Location */}
      <div className="space-y-4">
        <form
          onSubmit={handleAddLocation}
          className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75"
        >
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Register Campus Location
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            <code className="font-mono">POST /masterdata/locations/</code>
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Building / Block (e.g. CS/IT Block)"
              value={locForm.building}
              onChange={(e) => setLocForm((p) => ({ ...p, building: e.target.value }))}
              className="rounded-xl border border-slate-300/80 bg-white/85 px-3 py-2 text-xs text-slate-900 outline-none dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
            />
            <input
              type="text"
              placeholder="Floor (e.g. 2)"
              value={locForm.floor}
              onChange={(e) => setLocForm((p) => ({ ...p, floor: e.target.value }))}
              className="rounded-xl border border-slate-300/80 bg-white/85 px-3 py-2 text-xs text-slate-900 outline-none dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
            />
            <input
              type="text"
              placeholder="Room / Lab (e.g. Room 301)"
              value={locForm.room}
              onChange={(e) => setLocForm((p) => ({ ...p, room: e.target.value }))}
              className="rounded-xl border border-slate-300/80 bg-white/85 px-3 py-2 text-xs text-slate-900 outline-none dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
            />
            <input
              type="text"
              placeholder="Code (e.g. MAIN-CS-3-301)"
              value={locForm.location_code}
              onChange={(e) => setLocForm((p) => ({ ...p, location_code: e.target.value }))}
              className="rounded-xl border border-slate-300/80 bg-white/85 px-3 py-2 text-xs text-slate-900 outline-none dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
            />
          </div>

          <button
            type="submit"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-brand-primary to-rose-700 px-4 py-2 text-xs font-semibold text-white"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>Add Location</span>
          </button>
        </form>

        <div className="space-y-2.5">
          {locations.map((l) => (
            <div
              key={l.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70"
            >
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-amber-500" />
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{l.label}</p>
                  <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{l.code}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
