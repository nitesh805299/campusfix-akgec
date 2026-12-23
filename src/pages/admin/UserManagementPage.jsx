import { useMemo, useState } from 'react';
import { CheckCircle2, Search, ShieldOff } from 'lucide-react';
import { USER_TYPES } from '@/backend';
import ConfirmDialog from '@/components/dashboard/ConfirmDialog';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { usePortalData } from '@/context/PortalDataContext';

const ALL_USER_TYPES = Object.values(USER_TYPES);

export default function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const { usersList, changeUserRole, toggleUserStatus } = usePortalData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [confirmTarget, setConfirmTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return usersList
      .filter((u) => (roleFilter === 'ALL' ? true : u.user_type === roleFilter))
      .filter((u) => {
        if (!q) return true;
        return (
          String(u.full_name || '').toLowerCase().includes(q) ||
          String(u.employee_student_id || '').toLowerCase().includes(q) ||
          String(u.phone || '').toLowerCase().includes(q)
        );
      });
  }, [usersList, search, roleFilter]);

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
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/90 md:grid-cols-3">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name, ID or phone..."
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-xs outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
        >
          <option value="ALL">All User Types</option>
          {ALL_USER_TYPES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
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
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => setConfirmTarget(u)}
                        className="rounded-lg border border-zinc-200 px-3 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                      >
                        {u.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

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
