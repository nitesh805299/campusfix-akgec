import { useMemo, useState } from 'react';
import { Building2, FolderTree, MapPin, Pencil, Plus, Search } from 'lucide-react';
import { PRIORITIES } from '@/backend';
import { usePortalData } from '@/context/PortalDataContext';
import { useToast } from '@/hooks/useToast';
import { PriorityBadge } from '@/components/dashboard/StatusBadge';

export default function MasterDataPage() {
  const {
    departments,
    locations,
    categories,
    usersList,
    createDepartment,
    getDepartmentDetail,
    updateDepartment,
    createLocation,
    getLocationDetail,
    updateLocation,
    createCategory,
    getCategoryDetail,
    updateCategory,
  } = usePortalData();
  const { showToast } = useToast();

  const [tab, setTab] = useState('departments');
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');

  const [editingDeptId, setEditingDeptId] = useState(null);
  const [deptForm, setDeptForm] = useState({ name: '', code: '', coordinators: [], service_hours: '' });

  const coordinatorUsers = useMemo(
    () =>
      usersList.filter(
        (u) => u.is_active !== false && u.user_type === 'DEPARTMENT_COORDINATOR'
      ),
    [usersList]
  );

  const [editingLocId, setEditingLocId] = useState(null);
  const [locForm, setLocForm] = useState({
    campus: 'Main Campus',
    building: '',
    block: '',
    floor: '',
    room: '',
    location_code: '',
  });

  const [editingCatId, setEditingCatId] = useState(null);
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
    let parsedHours = {};
    if (deptForm.service_hours.trim()) {
      try {
        parsedHours = JSON.parse(deptForm.service_hours.trim());
        if (typeof parsedHours !== 'object' || parsedHours === null || Array.isArray(parsedHours)) {
          throw new Error('Service hours must be a JSON object.');
        }
      } catch (err) {
        showToast({ type: 'error', title: 'Invalid JSON', message: err.message });
        return;
      }
    }
    try {
      const payload = {
        name: deptForm.name.trim(),
        code: deptForm.code.trim().toUpperCase(),
        coordinators: deptForm.coordinators,
        service_hours: parsedHours,
      };
      if (editingDeptId) {
        await updateDepartment(editingDeptId, payload);
        showToast({ type: 'success', title: 'Department Updated' });
      } else {
        await createDepartment({ ...payload, is_active: true });
        showToast({ type: 'success', title: 'Department Created' });
      }
      setEditingDeptId(null);
      setDeptForm({ name: '', code: '', coordinators: [], service_hours: '' });
    } catch (err) {
      showToast({ type: 'error', title: 'Failed', message: err.message });
    }
  };

  const handleCreateLoc = async (e) => {
    e.preventDefault();
    if (!locForm.building.trim() || !locForm.location_code.trim()) return;
    try {
      const payload = {
        ...locForm,
        location_code: locForm.location_code.trim().toUpperCase(),
      };
      if (editingLocId) {
        await updateLocation(editingLocId, payload);
        showToast({ type: 'success', title: 'Location Updated' });
      } else {
        await createLocation({ ...payload, is_active: true });
        showToast({ type: 'success', title: 'Location Created' });
      }
      setEditingLocId(null);
      setLocForm({
        campus: 'Main Campus',
        building: '',
        block: '',
        floor: '',
        room: '',
        location_code: '',
      });
    } catch (err) {
      showToast({ type: 'error', title: 'Failed', message: err.message });
    }
  };

  const handleCreateCat = async (e) => {
    e.preventDefault();
    if (!catForm.name.trim() || !catForm.default_department) return;
    try {
      const payload = {
        name: catForm.name.trim(),
        parent: catForm.parent || null,
        default_department: catForm.default_department,
        default_priority: catForm.default_priority,
        evidence_required: catForm.evidence_required,
      };
      if (editingCatId) {
        await updateCategory(editingCatId, payload);
        showToast({ type: 'success', title: 'Category Updated' });
      } else {
        await createCategory({ ...payload, is_active: true });
        showToast({ type: 'success', title: 'Category Created' });
      }
      setEditingCatId(null);
      setCatForm({
        name: '',
        parent: '',
        default_department: '',
        default_priority: 'MEDIUM',
        evidence_required: false,
      });
    } catch (err) {
      showToast({ type: 'error', title: 'Failed', message: err.message });
    }
  };

  const toggleActive = async (type, item) => {
    try {
      if (type === 'dept') await updateDepartment(item.id, { is_active: item.is_active === false });
      if (type === 'loc') await updateLocation(item.id, { is_active: item.is_active === false });
      if (type === 'cat') await updateCategory(item.id, { is_active: item.is_active === false });
      showToast({ type: 'success', title: 'Status Updated' });
    } catch (err) {
      showToast({ type: 'error', title: 'Failed', message: err.message });
    }
  };

  const handleEditDept = async (d) => {
    try {
      const detail = (await getDepartmentDetail(d.id)) || d;
      setEditingDeptId(detail.id);
      setDeptForm({
        name: detail.name || '',
        code: detail.code || '',
        coordinators: Array.isArray(detail.coordinators) ? detail.coordinators : [],
        service_hours:
          detail.service_hours && Object.keys(detail.service_hours).length > 0
            ? JSON.stringify(detail.service_hours)
            : '',
      });
    } catch (err) {
      showToast({ type: 'error', title: 'Load Failed', message: err.message });
    }
  };

  const handleEditLoc = async (l) => {
    try {
      const detail = (await getLocationDetail(l.id)) || l;
      setEditingLocId(detail.id);
      setLocForm({
        campus: detail.campus || 'Main Campus',
        building: detail.building || '',
        block: detail.block || '',
        floor: detail.floor || '',
        room: detail.room || '',
        location_code: detail.location_code || '',
      });
    } catch (err) {
      showToast({ type: 'error', title: 'Load Failed', message: err.message });
    }
  };

  const handleEditCat = async (c) => {
    try {
      const detail = (await getCategoryDetail(c.id)) || c;
      setEditingCatId(detail.id);
      setCatForm({
        name: detail.name || '',
        parent: detail.parent || '',
        default_department: detail.default_department || '',
        default_priority: detail.default_priority || 'MEDIUM',
        evidence_required: Boolean(detail.evidence_required),
      });
    } catch (err) {
      showToast({ type: 'error', title: 'Load Failed', message: err.message });
    }
  };

  const q = search.trim().toLowerCase();
  const matchesActive = (item) =>
    activeFilter === 'ALL'
      ? true
      : activeFilter === 'ACTIVE'
        ? item.is_active !== false
        : item.is_active === false;

  const filteredDepartments = departments.filter(
    (d) =>
      matchesActive(d) &&
      (!q ||
        String(d.name || '').toLowerCase().includes(q) ||
        String(d.code || '').toLowerCase().includes(q))
  );
  const filteredLocations = locations.filter(
    (l) =>
      matchesActive(l) &&
      (!q ||
        String(l.label || '').toLowerCase().includes(q) ||
        String(l.location_code || '').toLowerCase().includes(q))
  );
  const filteredCategories = categories.filter(
    (c) =>
      matchesActive(c) &&
      (!q || String(c.name || '').toLowerCase().includes(q))
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-3 dark:border-zinc-800">
        <div className="flex flex-wrap gap-2">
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
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${tab}...`}
              className="rounded-lg border border-zinc-200 bg-white py-1.5 pl-8 pr-3 text-xs outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
            />
          </div>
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
      </div>

      {tab === 'departments' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleCreateDept}
            className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/90"
          >
            <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
              {editingDeptId ? 'Edit Department' : 'Add Department'}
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
            {coordinatorUsers.length > 0 && (
              <div className="space-y-1">
                <p className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                  Coordinators
                </p>
                <div className="max-h-24 space-y-1 overflow-y-auto rounded-lg border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-700 dark:bg-zinc-950">
                  {coordinatorUsers.map((coord) => (
                    <label
                      key={coord.id}
                      className="flex cursor-pointer items-center gap-2 text-[11px] text-zinc-700 dark:text-zinc-300"
                    >
                      <input
                        type="checkbox"
                        checked={deptForm.coordinators.includes(coord.id)}
                        onChange={() =>
                          setDeptForm((p) => ({
                            ...p,
                            coordinators: p.coordinators.includes(coord.id)
                              ? p.coordinators.filter((id) => id !== coord.id)
                              : [...p.coordinators, coord.id],
                          }))
                        }
                      />
                      <span className="truncate">
                        {coord.full_name} ({coord.employee_student_id})
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}
            <input
              type="text"
              placeholder='Service hours JSON (e.g. {"mon_fri":"09:00-17:00"})'
              value={deptForm.service_hours}
              onChange={(e) => setDeptForm((p) => ({ ...p, service_hours: e.target.value }))}
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-[11px] dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-primary py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> {editingDeptId ? 'Update' : 'Create Department'}
              </button>
              {editingDeptId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingDeptId(null);
                    setDeptForm({ name: '', code: '', coordinators: [], service_hours: '' });
                  }}
                  className="rounded-lg border border-zinc-300 px-3 py-2 text-xs font-semibold dark:border-zinc-700"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="space-y-2.5 lg:col-span-2">
            {filteredDepartments.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/90"
              >
                <div>
                  <p className="text-xs font-bold text-zinc-950 dark:text-white">{d.name}</p>
                  <p className="font-mono text-[11px] text-zinc-500">
                    {d.code}
                    {Array.isArray(d.coordinators) && d.coordinators.length > 0
                      ? ` · ${d.coordinators.length} coordinator(s)`
                      : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEditDept(d)}
                    className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    aria-label="Edit department"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleActive('dept', d)}
                    className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                      d.is_active !== false
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                    }`}
                  >
                    {d.is_active !== false ? 'Active' : 'Inactive'}
                  </button>
                </div>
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
              {editingLocId ? 'Edit Campus Location' : 'Add Campus Location'}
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
            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-primary py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> {editingLocId ? 'Update' : 'Create Location'}
              </button>
              {editingLocId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingLocId(null);
                    setLocForm({ campus: 'Main Campus', building: '', block: '', floor: '', room: '', location_code: '' });
                  }}
                  className="rounded-lg border border-zinc-300 px-3 py-2 text-xs font-semibold dark:border-zinc-700"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="space-y-2.5 lg:col-span-2">
            {filteredLocations.map((l) => (
              <div
                key={l.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/90"
              >
                <div>
                  <p className="text-xs font-bold text-zinc-950 dark:text-white">{l.label}</p>
                  <p className="font-mono text-[11px] text-zinc-500">{l.location_code}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEditLoc(l)}
                    className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    aria-label="Edit location"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleActive('loc', l)}
                    className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                      l.is_active !== false
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                    }`}
                  >
                    {l.is_active !== false ? 'Active' : 'Inactive'}
                  </button>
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
              {editingCatId ? 'Edit Category' : 'Add Category'}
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
                .filter((c) => !c.parent && c.id !== editingCatId)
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
            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-primary py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> {editingCatId ? 'Update' : 'Create Category'}
              </button>
              {editingCatId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCatId(null);
                    setCatForm({ name: '', parent: '', default_department: '', default_priority: 'MEDIUM', evidence_required: false });
                  }}
                  className="rounded-lg border border-zinc-300 px-3 py-2 text-xs font-semibold dark:border-zinc-700"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="space-y-2.5 lg:col-span-2">
            {filteredCategories.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/90"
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
                <div className="flex items-center gap-2">
                  <PriorityBadge priority={c.default_priority || 'MEDIUM'} />
                  <button
                    type="button"
                    onClick={() => handleEditCat(c)}
                    className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    aria-label="Edit category"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleActive('cat', c)}
                    className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                      c.is_active !== false
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                    }`}
                  >
                    {c.is_active !== false ? 'Active' : 'Inactive'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
