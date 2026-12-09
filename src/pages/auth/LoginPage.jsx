import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  GraduationCap,
  KeyRound,
  Loader2,
  Mail,
  ShieldAlert,
  ShieldCheck,
  UserCog,
  Wrench,
} from 'lucide-react';
import AuthLayout from '@/components/auth/AuthLayout';
import FormField from '@/components/auth/FormField';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import { COLLEGE_CONFIG, ROLES } from '@/config/college';
import { getDefaultRouteForRole } from '@/context/AuthContext';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { authPreviewService } from '@/services/authService';
import { normalizeEmail, validateCollegeEmail, validateLoginForm } from '@/utils/validators';

export default function LoginPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { startPendingVerification, setAuthenticatedUser, enterPreviewPortal } = useAuth();

  const [form, setForm] = useState({
    email: '',
    password: '',
    rememberDevice: false,
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewResult, setPreviewResult] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleEmailBlur = () => {
    const normalized = normalizeEmail(form.email);
    setForm((prev) => ({ ...prev, email: normalized }));
    if (normalized) {
      const check = validateCollegeEmail(normalized);
      if (!check.valid) {
        setErrors((prev) => ({ ...prev, email: check.error }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPreviewResult(null);

    const validation = validateLoginForm(form);
    setForm((prev) => ({ ...prev, email: validation.normalizedEmail }));

    if (!validation.isValid) {
      setErrors(validation.errors);
      showToast({
        type: 'error',
        title: 'Validation Error',
        message: validation.errors.email || validation.errors.password,
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authPreviewService.loginWithDomainCheck({
        email: validation.normalizedEmail,
        password: form.password,
      });

      if (res.backendConnected) {
        const rawUser = res.data?.user || res.data || {};
        const rawType = String(rawUser.user_type || rawUser.role || 'student').toLowerCase();
        const role =
          rawType === 'admin'
            ? ROLES.ADMIN
            : rawType === 'technician' || rawType === 'management' || rawType === 'supervisor'
              ? ROLES.MANAGEMENT
              : ROLES.STUDENT;

        setAuthenticatedUser(
          {
            id: rawUser.id || 'live-user',
            fullName: rawUser.full_name || rawUser.fullName || 'AKGEC Member',
            email: rawUser.email || validation.normalizedEmail,
            role,
            isVerified: rawUser.is_verified !== false,
            isPreviewSession: false,
            phone: rawUser.phone || '',
          },
          true
        );

        showToast({
          type: 'success',
          title: 'Signed In Successfully',
          message: `Redirecting to ${role} portal...`,
        });
        navigate(getDefaultRouteForRole(role));
      } else {
        showToast({
          type: 'info',
          title: 'College Email Verified (Backend Offline)',
          message: res.message,
          duration: 6000,
        });
        setPreviewResult({
          status: 'preview',
          message: res.message,
        });
      }
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Sign In Rejected',
        message: err.message || 'Unable to sign in.',
      });
      if (err.code === 'DOMAIN_REJECTED') {
        setErrors((prev) => ({ ...prev, email: err.message }));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequireAdditionalVerification = (email) => {
    startPendingVerification({
      email,
      fullName: 'AKGEC Google User',
      source: 'google_fallback',
    });
    navigate('/verify-email');
  };

  return (
    <AuthLayout badgeText="CampusFix Sign In · AKGEC Only" maxWidthClass="max-w-md">
      <div className="space-y-1.5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-[26px]">
          Welcome back to CampusFix
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Sign in with your official{' '}
          <span className="font-semibold text-brand-primary dark:text-rose-300">
            @akgec.ac.in
          </span>{' '}
          college account to raise or manage campus maintenance tickets.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <FormField
          id="email"
          label="College Email"
          type="email"
          value={form.email}
          onChange={handleChange}
          onBlur={handleEmailBlur}
          placeholder="student@akgec.ac.in"
          hint="Strictly @akgec.ac.in"
          icon={Mail}
          error={errors.email}
          autoComplete="email"
          required
        />

        <FormField
          id="password"
          label="Password"
          type="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Enter your password"
          icon={KeyRound}
          error={errors.password}
          autoComplete="current-password"
          required
        />

        <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
          <label className="inline-flex cursor-pointer items-center gap-2 text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              name="rememberDevice"
              checked={form.rememberDevice}
              onChange={handleChange}
              className="h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary/30 dark:border-white/20 dark:bg-slate-950"
            />
            <span>Remember email on this device</span>
          </label>

          <Link
            to="/forgot-password"
            className="font-semibold text-brand-primary transition hover:underline dark:text-rose-300"
          >
            Forgot password?
          </Link>
        </div>

        <motion.button
          whileTap={{ scale: 0.99 }}
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-primary to-rose-700 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-primary/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Verifying AKGEC Credentials...</span>
            </>
          ) : (
            <>
              <span>Sign In to CampusFix</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </motion.button>
      </form>

      {previewResult && (
        <div
          className={`mt-4 flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs leading-relaxed ${
            previewResult.status === 'connected'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
              : 'border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200'
          }`}
        >
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{previewResult.message}</span>
        </div>
      )}

      {/* Divider */}
      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Or continue with Google
        </span>
        <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
      </div>

      <GoogleSignInButton
        onRequireAdditionalVerification={handleRequireAdditionalVerification}
      />

      {/* Security, Preview Portals & Signup Footer */}
      <div className="mt-5 space-y-3 border-t border-slate-200/80 pt-4 dark:border-white/10">
        {COLLEGE_CONFIG.enablePreviewFallback && (
          <div className="rounded-2xl border border-slate-200/80 bg-slate-100/80 p-3 dark:border-white/10 dark:bg-white/5">
            <p className="mb-2 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Preview Portals (Offline In-Memory UI Demo)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { role: ROLES.STUDENT, label: 'Student', icon: GraduationCap },
                { role: ROLES.ADMIN, label: 'Admin', icon: UserCog },
                { role: ROLES.MANAGEMENT, label: 'Management', icon: Wrench },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => {
                      enterPreviewPortal(item.role);
                      showToast({
                        type: 'info',
                        title: `${item.label} UI Preview`,
                        message:
                          'In-memory UI preview active (not real auth). Connect backend API for verified JWT sessions.',
                      });
                      navigate(getDefaultRouteForRole(item.role));
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300/80 bg-white/90 px-2 py-2 text-[11px] font-semibold text-slate-800 transition hover:border-brand-primary/40 hover:text-brand-primary dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:text-rose-300"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <p className="text-center text-xs text-slate-600 dark:text-slate-300">
          New AKGEC student?{' '}
          <Link
            to="/signup"
            className="font-semibold text-brand-primary transition hover:underline dark:text-rose-300"
          >
            Create Student Account
          </Link>
        </p>

        <div className="flex items-start gap-2 rounded-xl bg-slate-100/90 px-3 py-2 text-[11px] text-slate-600 dark:bg-white/5 dark:text-slate-400">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
          <span>
            Role access (Student, Admin, Maintenance Staff) is assigned &amp; verified exclusively
            by the backend server.
          </span>
        </div>
      </div>
    </AuthLayout>
  );
}
