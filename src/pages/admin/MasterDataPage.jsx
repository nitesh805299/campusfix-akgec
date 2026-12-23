import { useState } from 'react';
import { Building2, FolderTree, MapPin, Plus } from 'lucide-react';
import { PRIORITIES } from '@/backend';
import { usePortalData } from '@/context/PortalDataContext';
import { useToast } from '@/hooks/useToast';
import { PriorityBadge } from '@/components/dashboard/StatusBadge';

export default function MasterDataPage() {
  const {
    departments,
    locations,
    categories,
    createDepartment,
    createLocation,
    createCategory,
  } = usePortalData();
  const { showToast } = useToast();

  const [tab, setTab] = useState('departments');

  const [deptForm, setDeptForm] = useState({ name: '', code: '' });
  const [locForm, setLocForm] = useState({
    campus: 'Main Campus',
    building: '',
    block: '',
    floor: '',
    room: '',
    location_code: '',
  });
  const [catForm, setCatForm] = useState({
    name: '',
    parent: '',
    default_department: '',
    default_priority: 'MEDIUM',
    evidence_required: false,
  });

  const handleCreateDept = async (e) => {
    e.preventDefault();
    if (!deptForm.name.trim() || !deptForm.code.trim()) return;
    try {
      await createDepartment({
        name: deptForm.name.trim(),
        code: deptForm.code.trim().toUpperCase(),
        is_active: true,
      });
      setDeptForm({ name: '', code: '' });
      showToast({ type: 'success', title: 'Department Created' });
    } catch (err) {
      showToast({ type: 'error', title: 'Failed', message: err.message });
    }
  };

  const handleCreateLoc = async (e) => {
    e.preventDefault();
    if (!locForm.building.trim() || !locForm.location_code.trim()) return;
    try {
      await createLocation({
        ...locForm,
        location_code: locForm.location_code.trim().toUpperCase(),
        is_active: true,
      });
      setLocForm({
        campus: 'Main Campus',
        building: '',
        block: '',
        floor: '',
        room: '',
        location_code: '',
      });
      showToast({ type: 'success', title: 'Location Created' });
    } catch (err) {
      showToast({ type: 'error', title: 'Failed', message: err.message });
    }
  };

  const handleCreateCat = async (e) => {
    e.preventDefault();
    if (!catForm.name.trim() || !catForm.default_department) return;
    try {
      await createCategory({
        name: catForm.name.trim(),
        parent: catForm.parent || null,
        default_department: catForm.default_department,
        default_priority: catForm.default_priority,
        evidence_required: catForm.evidence_required,
        is_active: true,
      });
      setCatForm({
        name: '',
        parent: '',
        default_department: '',
        default_priority: 'MEDIUM',
        evidence_required: false,
      });
      showToast({ type: 'success', title: 'Category Created' });
    } catch (err) {
      showToast({ type: 'error', title: 'Failed', message: err.message });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
        {[
          ['departments', 'Departments', Building2],
          ['locations', 'Locations', MapPin],
          ['categories', 'Categories', FolderTree],
        ].map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              tab === key
                ? 'bg-brand-primary text-white'
                : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {tab === 'departments' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleCreateDept}
            className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/90"
          >
            <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
              Add Department
            </h3>
            <input
              type="text"
              placeholder="Department Name"
              value={deptForm.name}
              onChange={(e) => setDeptForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
            <input
              type="text"
              placeholder="Unique Code (e.g. ELECT)"
              value={deptForm.code}
              onChange={(e) => setDeptForm((p) => ({ ...p, code: e.target.value }))}
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand-primary py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Create Department
            </button>
          </form>

          <div className="space-y-2.5 lg:col-span-2">
            {departments.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/90"
              >
                <div>
                  <p className="text-xs font-bold text-zinc-950 dark:text-white">{d.name}</p>
                  <p className="font-mono text-[11px] text-zinc-500">{d.code}</p>
                </div>
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                  {d.is_active !== false ? 'Active' : 'Inactive'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'locations' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleCreateLoc}
            className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/90"
          >
            <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
              Add Campus Location
            </h3>
            <input
              type="text"
              placeholder="Campus (Main Campus)"
              value={locForm.campus}
              onChange={(e) => setLocForm((p) => ({ ...p, campus: e.target.value }))}
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
            <input
              type="text"
              placeholder="Building * (e.g. CSIT Block)"
              value={locForm.building}
              onChange={(e) => setLocForm((p) => ({ ...p, building: e.target.value }))}
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Block"
                value={locForm.block}
                onChange={(e) => setLocForm((p) => ({ ...p, block: e.target.value }))}
                className="rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              />
              <input
                type="text"
                placeholder="Floor"
                value={locForm.floor}
                onChange={(e) => setLocForm((p) => ({ ...p, floor: e.target.value }))}
                className="rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              />
              <input
                type="text"
                placeholder="Room"
                value={locForm.room}
                onChange={(e) => setLocForm((p) => ({ ...p, room: e.target.value }))}
                className="rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              />
            </div>
            <input
              type="text"
              placeholder="Unique Location Code * (MAIN-CS-2-205)"
              value={locForm.location_code}
              onChange={(e) => setLocForm((p) => ({ ...p, location_code: e.target.value }))}
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand-primary py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Create Location
            </button>
          </form>

          <div className="space-y-2.5 lg:col-span-2">
            {locations.map((l) => (
              <div
                key={l.id}
                className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/90"
              >
                <div>
                  <p className="text-xs font-bold text-zinc-950 dark:text-white">{l.label}</p>
                  <p className="font-mono text-[11px] text-zinc-500">{l.location_code}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'categories' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleCreateCat}
            className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/90"
          >
            <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
              Add Category
            </h3>
            <input
              type="text"
              placeholder="Category Name *"
              value={catForm.name}
              onChange={(e) => setCatForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
            <select
              value={catForm.default_department}
              onChange={(e) => setCatForm((p) => ({ ...p, default_department: e.target.value }))}
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            >
              <option value="">Default Department *</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <select
              value={catForm.parent}
              onChange={(e) => setCatForm((p) => ({ ...p, parent: e.target.value }))}
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            >
              <option value="">Root Category (No Parent)</option>
              {categories
                .filter((c) => !c.parent)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    Subcategory of: {c.name}
                  </option>
                ))}
            </select>
            <select
              value={catForm.default_priority}
              onChange={(e) => setCatForm((p) => ({ ...p, default_priority: e.target.value }))}
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p} Priority
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={catForm.evidence_required}
                onChange={(e) => setCatForm((p) => ({ ...p, evidence_required: e.target.checked }))}
              />
              Evidence required
            </label>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand-primary py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Create Category
            </button>
          </form>

          <div className="space-y-2.5 lg:col-span-2">
            {categories.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/90"
              >
                <div>
                  <p className="text-xs font-bold text-zinc-950 dark:text-white">
                    {c.name}{' '}
                    {c.parent && (
                      <span className="ml-1 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-normal text-zinc-500 dark:bg-zinc-800">
                        Subcategory
                      </span>
                    )}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {c.evidence_required ? 'Evidence required' : 'Optional evidence'}
                  </p>
                </div>
                <PriorityBadge priority={c.default_priority || 'MEDIUM'} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
