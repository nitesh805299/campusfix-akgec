import { useMemo, useState } from 'react';
import { CheckCircle2, Pencil, Search, ShieldOff } from 'lucide-react';
import { USER_TYPES } from '@/backend';
import ConfirmDialog from '@/components/dashboard/ConfirmDialog';
import Modal from '@/components/dashboard/Modal';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { usePortalData } from '@/context/PortalDataContext';

const ALL_USER_TYPES = Object.values(USER_TYPES);

export default function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const { usersList, fetchUsers, getUserDetail, updateUser, changeUserRole, toggleUserStatus } = usePortalData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({ full_name: '', phone: '' });
  const [savingEdit, setSavingEdit] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return usersList
      .filter((u) => (roleFilter === 'ALL' ? true : u.user_type === roleFilter))
      .filter((u) =>
        statusFilter === 'ALL'
          ? true
          : statusFilter === 'ACTIVE'
            ? Boolean(u.is_active)
            : !u.is_active
      )
      .filter((u) => {
        if (!q) return true;
        return (
          String(u.full_name || '').toLowerCase().includes(q) ||
          String(u.employee_student_id || '').toLowerCase().includes(q) ||
          String(u.phone || '').toLowerCase().includes(q)
        );
      });
  }, [usersList, search, roleFilter, statusFilter]);

  const syncServerFilters = (nextSearch, nextRole, nextStatus) => {
    const params = {};
    if (nextSearch.trim()) params.search = nextSearch.trim();
    if (nextRole !== 'ALL') params.user_type = nextRole;
    if (nextStatus === 'ACTIVE') params.is_active = true;
    if (nextStatus === 'INACTIVE') params.is_active = false;
    fetchUsers(params).catch(() => {});
  };

  const handleOpenEdit = async (target) => {
    try {
      const fresh = await getUserDetail(target.id);
      const u = fresh || target;
      setEditTarget(u);
      setEditForm({ full_name: u.full_name || '', phone: u.phone || '' });
    } catch (err) {
      showToast({ type: 'error', title: 'Load Failed', message: err.message });
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editTarget || !editForm.full_name.trim()) return;
    setSavingEdit(true);
    try {
      await updateUser(editTarget.id, {
        full_name: editForm.full_name.trim(),
        phone: editForm.phone.trim(),
      });
      showToast({ type: 'success', title: 'User Updated', message: editForm.full_name.trim() });
      setEditTarget(null);
    } catch (err) {
      showToast({ type: 'error', title: 'Update Failed', message: err.message });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleRoleChange = async (target, newRole) => {
    try {
      await changeUserRole(target.id, newRole);
      showToast({
        type: 'success',
        title: 'Role Updated',
        message: `${target.full_name} is now ${newRole}.`,
      });
    } catch (err) {
      showToast({ type: 'error', title: 'Role Change Failed', message: err.message });
    }
  };

  const handleToggleConfirm = async () => {
    if (!confirmTarget) return;
    if (confirmTarget.id === currentUser?.id) {
      showToast({
        type: 'error',
        title: 'Self-Deactivation Blocked',
        message: 'Campus admins cannot deactivate their own account.',
      });
      setConfirmTarget(null);
      return;
    }
    try {
      await toggleUserStatus(confirmTarget);
      showToast({
        type: 'success',
        title: 'Status Updated',
        message: `${confirmTarget.full_name} is now ${
          confirmTarget.is_active ? 'Inactive' : 'Active'
        }.`,
      });
    } catch (err) {
      showToast({ type: 'error', title: 'Action Failed', message: err.message });
    } finally {
      setConfirmTarget(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/90 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              const val = e.target.value;
              setSearch(val);
              syncServerFilters(val, roleFilter, statusFilter);
            }}
            placeholder="Search users by name, ID or phone..."
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-xs outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => {
            const val = e.target.value;
            setRoleFilter(val);
            syncServerFilters(search, val, statusFilter);
          }}
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
        >
          <option value="ALL">All User Types</option>
          {ALL_USER_TYPES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            const val = e.target.value;
            setStatusFilter(val);
            syncServerFilters(search, roleFilter, val);
          }}
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active Only</option>
          <option value="INACTIVE">Inactive Only</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/90">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Student / Employee ID</th>
                <th className="px-4 py-3">Role (user_type)</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {filtered.map((u) => {
                const isSelf = u.id === currentUser?.id;
                return (
                  <tr key={u.id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-zinc-950 dark:text-white">{u.full_name}</p>
                      <p className="font-mono text-[11px] text-zinc-400">{u.phone || 'No phone'}</p>
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-zinc-700 dark:text-zinc-300">
                      {u.employee_student_id}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.user_type}
                        disabled={isSelf}
                        onChange={(e) => handleRoleChange(u, e.target.value)}
                        className="rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-semibold disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                      >
                        {ALL_USER_TYPES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          u.is_active
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {u.is_active ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <ShieldOff className="h-3 w-3" />
                        )}
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(u)}
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => setConfirmTarget(u)}
                          className="rounded-lg border border-zinc-200 px-3 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                        >
                          {u.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit User Details"
        subtitle={editTarget?.employee_student_id}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
          <div>
            <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
              Full Name
            </label>
            <input
              type="text"
              value={editForm.full_name}
              onChange={(e) => setEditForm((p) => ({ ...p, full_name: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
              Phone
            </label>
            <input
              type="tel"
              value={editForm.phone}
              onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditTarget(null)}
              className="rounded-lg border border-zinc-300 px-3 py-1.5 font-semibold text-zinc-700 dark:border-zinc-700 dark:text-zinc-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingEdit}
              className="rounded-lg bg-brand-primary px-4 py-1.5 font-semibold text-white disabled:opacity-60"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleToggleConfirm}
        title={confirmTarget?.is_active ? 'Deactivate User?' : 'Activate User?'}
        message={`Update active state for ${confirmTarget?.full_name} (${confirmTarget?.employee_student_id}).`}
        confirmLabel={confirmTarget?.is_active ? 'Deactivate' : 'Activate'}
        variant={confirmTarget?.is_active ? 'danger' : 'primary'}
      />
    </div>
  );
}
