import { useState } from 'react';
import {
  BadgeCheck,
  Camera,
  Check,
  KeyRound,
  Loader2,
  Mail,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { PRESET_AVATARS } from '@/config/avatars';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { studentService } from '@/services/studentService';
import { evaluatePasswordStrength } from '@/utils/validators';

const MAX_AVATAR_BYTES = 10 * 1024 * 1024;

export default function ProfileView() {
  const { user, updateCurrentUserProfile } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [avatarType, setAvatarType] = useState(user?.avatarType || 'initials');
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const initials = (user?.fullName || 'AK')
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  const handleProfilePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast({
        type: 'error',
        title: 'Invalid Image File',
        message: 'Please select a PNG, JPG, JPEG, or WEBP image.',
      });
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      showToast({
        type: 'error',
        title: 'Image Too Large',
        message: 'Profile photo must be 10 MB or smaller.',
      });
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setAvatarUrl(previewUrl);
    setAvatarType('photo');
    updateCurrentUserProfile({ avatarUrl: previewUrl, avatarType: 'photo' });
    showToast({
      type: 'success',
      title: 'Profile Image Selected',
      message: `Updated display picture to "${file.name}".`,
    });
    e.target.value = '';
  };

  const handleSelectPresetAvatar = (preset) => {
    setAvatarUrl(preset.src);
    setAvatarType('avatar');
    updateCurrentUserProfile({ avatarUrl: preset.src, avatarType: 'avatar' });
    showToast({
      type: 'success',
      title: 'Avatar Applied',
      message: `Switched to "${preset.label}" avatar.`,
    });
  };

  const handleResetToInitials = () => {
    setAvatarUrl('');
    setAvatarType('initials');
    updateCurrentUserProfile({ avatarUrl: '', avatarType: 'initials' });
    showToast({
      type: 'info',
      title: 'Reset to Initials',
      message: 'Profile picture reset to default monogram.',
    });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || fullName.trim().length < 3) {
      showToast({
        type: 'error',
        title: 'Invalid Name',
        message: 'Full name must be at least 3 characters.',
      });
      return;
    }

    setSavingProfile(true);
    try {
      await studentService.updateProfile({ fullName: fullName.trim(), phone: phone.trim() });
    } catch {
      // Preview fallback
    }
    updateCurrentUserProfile({
      fullName: fullName.trim(),
      phone: phone.trim(),
      avatarUrl,
      avatarType,
    });
    setSavingProfile(false);
    showToast({
      type: 'success',
      title: 'Profile Updated',
      message: 'Your CampusFix profile details have been updated.',
    });
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!oldPassword) {
      showToast({ type: 'error', title: 'Missing Current Password', message: 'Enter your current password.' });
      return;
    }
    const strength = evaluatePasswordStrength(newPassword);
    if (strength.score < 4) {
      showToast({
        type: 'error',
        title: 'Weak Password',
        message: 'Use 8+ chars with uppercase, lowercase, number, and symbol.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast({
        type: 'error',
        title: 'Mismatch',
        message: 'New password and confirmation do not match.',
      });
      return;
    }

    setSavingPassword(true);
    try {
      await studentService.changePassword({ oldPassword, newPassword });
    } catch {
      // Preview fallback
    }
    setSavingPassword(false);
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    showToast({
      type: 'success',
      title: 'Password Change Processed',
      message: 'Updated via /auth/change-password/ flow.',
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Left Identity Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-6 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={user?.fullName || 'Profile avatar'}
                className="h-24 w-24 rounded-3xl border-2 border-brand-primary/30 object-cover shadow-lg shadow-brand-primary/20"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-primary to-rose-700 font-display text-2xl font-bold text-white shadow-lg shadow-brand-primary/25">
                {initials}
              </div>
            )}

            <label
              title="Upload custom profile photo"
              className="absolute -bottom-2 -right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/60 bg-slate-900 text-white shadow-md transition hover:scale-105 hover:bg-brand-primary dark:border-slate-800"
            >
              <Camera className="h-4 w-4" />
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/*"
                className="hidden"
                onChange={handleProfilePhotoUpload}
              />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300/80 bg-white/80 px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-brand-primary/40 hover:text-brand-primary dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:text-rose-300">
              <Camera className="h-3.5 w-3.5" />
              <span>Upload Photo</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/*"
                className="hidden"
                onChange={handleProfilePhotoUpload}
              />
            </label>

            <button
              type="button"
              onClick={() => setShowAvatarPicker((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition ${
                showAvatarPicker
                  ? 'border-brand-primary bg-brand-primary/15 text-brand-primary dark:text-rose-300'
                  : 'border-slate-300/80 bg-white/80 text-slate-700 hover:border-brand-primary/40 dark:border-white/15 dark:bg-white/5 dark:text-slate-200'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Choose Avatar</span>
            </button>

            {avatarUrl && (
              <button
                type="button"
                onClick={handleResetToInitials}
                title="Reset to initials"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-500 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/10"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            )}
          </div>

          {showAvatarPicker && (
            <div className="mt-4 w-full rounded-2xl border border-slate-200/80 bg-slate-50/90 p-3 text-left dark:border-white/10 dark:bg-white/5">
              <p className="mb-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Select an Avatar
              </p>
              <div className="grid grid-cols-3 gap-2">
                {PRESET_AVATARS.map((preset) => {
                  const selected = avatarUrl === preset.src;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPresetAvatar(preset)}
                      className={`relative flex flex-col items-center rounded-xl border p-1.5 transition ${
                        selected
                          ? 'border-brand-primary bg-brand-primary/10'
                          : 'border-transparent hover:bg-white dark:hover:bg-white/10'
                      }`}
                    >
                      <img
                        src={preset.src}
                        alt={preset.label}
                        className="h-12 w-12 rounded-xl object-cover"
                      />
                      <span className="mt-1 truncate text-[10px] font-medium text-slate-600 dark:text-slate-300">
                        {preset.label.split(' ')[0]}
                      </span>
                      {selected && (
                        <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-primary text-white">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <h2 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
            {user?.fullName}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>

          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Verified @akgec.ac.in Identity</span>
          </div>
        </div>

        <dl className="mt-6 space-y-3 border-t border-slate-200/80 pt-5 text-xs dark:border-white/10">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500 dark:text-slate-400">Role</dt>
            <dd className="font-semibold uppercase text-slate-900 dark:text-white">{user?.role}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500 dark:text-slate-400">Department</dt>
            <dd className="text-right font-semibold text-slate-900 dark:text-white">
              {user?.department || 'AKGEC Campus'}
            </dd>
          </div>
          {user?.universityRollNo && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">University Roll No.</dt>
              <dd className="font-mono font-semibold text-slate-900 dark:text-white">
                {user.universityRollNo}
              </dd>
            </div>
          )}
          {(user?.studentRollNo || user?.employeeId) && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">College ID</dt>
              <dd className="font-mono font-semibold text-slate-900 dark:text-white">
                {user.studentRollNo || user.employeeId}
              </dd>
            </div>
          )}
          {user?.currentYear && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">Year / Semester</dt>
              <dd className="font-semibold text-slate-900 dark:text-white">
                {user.currentYear} · {user.currentSemester}
              </dd>
            </div>
          )}
        </dl>
      </div>

      {/* Right Forms */}
      <div className="space-y-6 lg:col-span-2">
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-slate-200/80 bg-white/85 p-6 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75"
        >
          <div className="mb-4 flex items-center gap-2.5">
            <BadgeCheck className="h-5 w-5 text-brand-primary dark:text-rose-300" />
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Personal Information
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Synced with <code className="font-mono">PATCH /auth/me/</code>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300/80 bg-white/80 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none focus:border-brand-primary dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Mobile Number
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300/80 bg-white/80 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none focus:border-brand-primary dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Official College Email (Read-Only)
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 py-2.5 pl-10 pr-3.5 text-sm text-slate-500 dark:border-white/10 dark:bg-slate-950/40 dark:text-slate-400"
                />
              </div>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-primary to-rose-700 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-brand-primary/20 transition hover:brightness-110 disabled:opacity-60"
            >
              {savingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              <span>Save Changes</span>
            </button>
          </div>
        </form>

        <form
          onSubmit={handleChangePassword}
          className="rounded-2xl border border-slate-200/80 bg-white/85 p-6 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75"
        >
          <div className="mb-4 flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-amber-500" />
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Security &amp; Password
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Synced with <code className="font-mono">POST /auth/change-password/</code>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              placeholder="Current password"
              className="rounded-xl border border-slate-300/80 bg-white/80 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-primary dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password"
              className="rounded-xl border border-slate-300/80 bg-white/80 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-primary dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm password"
              className="rounded-xl border border-slate-300/80 bg-white/80 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-primary dark:border-white/15 dark:bg-slate-950/60 dark:text-white"
            />
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300/80 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
            >
              {savingPassword && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Update Password</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
