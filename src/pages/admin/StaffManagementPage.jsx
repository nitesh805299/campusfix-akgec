import { Star, Wrench } from 'lucide-react';
import { usePortalData } from '@/context/PortalDataContext';
import { useToast } from '@/hooks/useToast';

export default function StaffManagementPage() {
  const { staff, toggleStaffActive, changeStaffRole } = usePortalData();
  const { showToast } = useToast();

  const handleRoleChange = async (member, newRole) => {
    await changeStaffRole(member.id, newRole);
    showToast({
      type: 'success',
      title: 'Staff Role Updated',
      message: `${member.fullName} role set to ${newRole} (PATCH /users/:id/role/).`,
    });
  };

  const handleToggle = async (member) => {
    await toggleStaffActive(member.id);
    showToast({
      type: 'info',
      title: 'Staff Status Toggled',
      message: `${member.fullName} is now ${member.isActive ? 'Inactive' : 'Active'}.`,
    });
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {staff.map((member) => (
        <div
          key={member.id}
          className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300">
                <Wrench className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  {member.fullName}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {member.employeeId} · {member.department}
                </p>
              </div>
            </div>

            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                member.isActive
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
              }`}
            >
              {member.isActive ? 'On Duty' : 'Inactive'}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-100/80 p-3 text-center text-xs dark:bg-white/5">
            <div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Active</p>
              <p className="font-bold text-slate-900 dark:text-white">{member.activeTasks}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Completed</p>
              <p className="font-bold text-slate-900 dark:text-white">{member.completedTasks}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Rating</p>
              <p className="inline-flex items-center gap-0.5 font-bold text-amber-500">
                <Star className="h-3 w-3 fill-amber-400" />
                {member.avgRating}
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <select
              value={member.userType}
              onChange={(e) => handleRoleChange(member, e.target.value)}
              className="rounded-xl border border-slate-300/80 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none dark:border-white/15 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="TECHNICIAN">TECHNICIAN</option>
              <option value="SUPERVISOR">SUPERVISOR</option>
              <option value="COORDINATOR">COORDINATOR</option>
            </select>

            <button
              type="button"
              onClick={() => handleToggle(member)}
              className="rounded-xl border border-slate-300/80 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
            >
              {member.isActive ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
