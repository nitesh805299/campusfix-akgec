import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Camera,
  Check,
  KeyRound,
  Loader2,
  Phone,
  RotateCcw,
  Save,
  Sparkles,
  User,
} from 'lucide-react';
import { PRESET_AVATARS } from '@/config/avatars';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { studentService } from '@/services/studentService';

export default function ProfileView() {
  const { user, backendConnected, updateCurrentUserProfile, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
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

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    if (!file.type.startsWith('image/')) {
      showToast({ type: 'error', title: 'Invalid Image', message: 'Choose PNG, JPG, or WEBP.' });
      return;
    }
    const url = URL.createObjectURL(file);
    setAvatarUrl(url);
    updateCurrentUserProfile({ avatarUrl: url, avatarType: 'photo' });
    showToast({ type: 'success', title: 'Profile Image Updated' });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || fullName.trim().length < 2) {
      showToast({ type: 'error', title: 'Invalid Name', message: 'Minimum 2 characters.' });
      return;
    }

    setSavingProfile(true);
    try {
      if (backendConnected && !user?.isPreviewSession) {
        await studentService.updateProfile({ fullName: fullName.trim(), phone: phone.trim() });
      }
      updateCurrentUserProfile({ fullName: fullName.trim(), phone: phone.trim(), avatarUrl });
      showToast({ type: 'success', title: 'Profile Saved' });
    } catch (err) {
      showToast({ type: 'error', title: 'Update Failed', message: err.message });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!oldPassword || newPassword.length < 8) {
      showToast({
        type: 'error',
        title: 'Invalid Password',
        message: 'Enter current password and a new password (min 8 chars).',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast({ type: 'error', title: 'Mismatch', message: 'Passwords do not match.' });
      return;
    }

    setSavingPassword(true);
    try {
      if (backendConnected && !user?.isPreviewSession) {
        await studentService.changePassword({ oldPassword, newPassword });
        showToast({
          type: 'success',
          title: 'Password Changed',
          message: 'Backend blacklisted old refresh tokens — please sign in again.',
        });
        await logout();
        navigate('/login');
        return;
      }
      showToast({ type: 'success', title: 'Password Updated (Demo Mode)' });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      showToast({ type: 'error', title: 'Password Change Failed', message: err.message });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/90">
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={user?.fullName}
                className="h-24 w-24 rounded-2xl border border-zinc-200 object-cover dark:border-zinc-700"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-brand-primary font-display text-2xl font-bold text-white">
                {initials}
              </div>
            )}
            <label className="absolute -bottom-2 -right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-800 shadow-sm hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white">
              <Camera className="h-3.5 w-3.5" />
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => setShowAvatarPicker((p) => !p)}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Choose Avatar</span>
            </button>
            {avatarUrl && (
              <button
                type="button"
                onClick={() => {
                  setAvatarUrl('');
                  updateCurrentUserProfile({ avatarUrl: '', avatarType: 'initials' });
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-[11px] text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            )}
          </div>

          {showAvatarPicker && (
            <div className="mt-4 grid w-full grid-cols-3 gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-2.5 dark:border-zinc-800 dark:bg-zinc-950">
              {PRESET_AVATARS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setAvatarUrl(preset.src);
                    updateCurrentUserProfile({ avatarUrl: preset.src, avatarType: 'avatar' });
                  }}
                  className="relative flex flex-col items-center rounded-lg p-1 hover:bg-white dark:hover:bg-zinc-900"
                >
                  <img src={preset.src} alt={preset.label} className="h-11 w-11 rounded-lg" />
                  {avatarUrl === preset.src && (
                    <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-primary text-white">
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          <h2 className="mt-4 font-display text-base font-bold text-zinc-950 dark:text-white">
            {user?.fullName}
          </h2>
          <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
            {user?.employee_student_id}
          </p>
        </div>

        <dl className="mt-5 space-y-2.5 border-t border-zinc-200 pt-4 text-xs dark:border-zinc-800">
          <div className="flex justify-between">
            <dt className="text-zinc-500">User Type</dt>
            <dd className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
              {user?.user_type}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-500">Phone</dt>
            <dd className="font-mono text-zinc-900 dark:text-zinc-100">
              {user?.phone || 'Not set'}
            </dd>
          </div>
        </dl>
      </div>

      <div className="space-y-6 lg:col-span-2">
        <form
          onSubmit={handleSaveProfile}
          className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/90"
        >
          <div className="mb-4 flex items-center gap-2">
            <BadgeCheck className="h-4 w-4 text-brand-primary" />
            <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
              Account Details
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white py-2 pl-9 pr-3 text-sm dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Phone
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white py-2 pl-9 pr-3 text-sm dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-primary-hover"
            >
              {savingProfile ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>Save Profile</span>
            </button>
          </div>
        </form>

        <form
          onSubmit={handleChangePassword}
          className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/90"
        >
          <div className="mb-4 flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-amber-500" />
            <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white">
              Change Password
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              placeholder="Current password"
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password"
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm password"
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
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
