import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Check, KeyRound, Loader2, Phone, User } from 'lucide-react';
import AuthLayout from '@/components/auth/AuthLayout';
import FormField from '@/components/auth/FormField';
import { getDefaultRouteForRole } from '@/context/AuthContext';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import {
  evaluatePasswordStrength,
  normalizeMemberId,
  validateSignupForm,
} from '@/utils/validators';

export default function SignupPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { registerAndLogin } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    employeeStudentId: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordStrength = useMemo(
    () => evaluatePasswordStrength(form.password),
    [form.password]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleIdBlur = () => {
    setForm((prev) => ({
      ...prev,
      employeeStudentId: normalizeMemberId(prev.employeeStudentId),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateSignupForm(form);
    setForm((prev) => ({ ...prev, employeeStudentId: validation.normalizedId }));

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await registerAndLogin({
        full_name: form.fullName.trim(),
        employee_student_id: validation.normalizedId,
        phone: form.phone.trim(),
        password: form.password,
      });

      showToast({
        type: 'success',
        title: 'Account Created',
        message: result.message || 'Registered successfully as STUDENT.',
      });

      if (result.autoLoggedIn && result.user) {
        navigate(getDefaultRouteForRole(result.user.role), { replace: true });
      } else {
        navigate('/login');
      }
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Registration Failed',
        message: err.message || 'Could not create student account.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout maxWidthClass="max-w-[480px]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Create Student Account
          </h2>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Register with your Student / Roll ID to submit and track campus tickets.
          </p>
        </div>
        <Link
          to="/login"
          className="shrink-0 text-xs font-semibold text-brand-primary hover:underline dark:text-rose-400"
        >
          Sign In
        </Link>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <FormField
          id="fullName"
          label="Full Name"
          value={form.fullName}
          onChange={handleChange}
          placeholder="e.g. Rahul Sharma"
          icon={User}
          error={errors.fullName}
          autoComplete="name"
          required
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="employeeStudentId"
            label="Student ID"
            value={form.employeeStudentId}
            onChange={handleChange}
            onBlur={handleIdBlur}
            placeholder="e.g. AKGEC12345"
            hint="Unique ID"
            icon={BadgeCheck}
            error={errors.employeeStudentId}
            autoComplete="username"
            required
          />

          <FormField
            id="phone"
            label="Phone Number"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="9876543210"
            hint="Optional"
            icon={Phone}
            error={errors.phone}
            autoComplete="tel"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="password"
            label="Password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Min 8 characters"
            icon={KeyRound}
            error={errors.password}
            autoComplete="new-password"
            required
          />

          <FormField
            id="confirmPassword"
            label="Confirm Password"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter password"
            icon={KeyRound}
            error={errors.confirmPassword}
            autoComplete="new-password"
            required
          />
        </div>

        {form.password && (
          <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                Password Strength: {passwordStrength.label}
              </span>
              <span className="text-zinc-500">{passwordStrength.score}/5</span>
            </div>
            <div className="mt-1.5 grid grid-cols-5 gap-1">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <div
                  key={lvl}
                  className={`h-1 rounded-full ${
                    passwordStrength.score >= lvl
                      ? passwordStrength.score >= 5
                        ? 'bg-emerald-500'
                        : passwordStrength.score >= 3
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                      : 'bg-zinc-200 dark:bg-zinc-700'
                  }`}
                />
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-zinc-500 dark:text-zinc-400">
              {[
                ['minLength', '8+ chars'],
                ['hasUpper', 'A-Z'],
                ['hasLower', 'a-z'],
                ['hasNumber', '0-9'],
                ['hasSpecial', 'Symbol'],
              ].map(([k, txt]) => (
                <span
                  key={k}
                  className={`inline-flex items-center gap-0.5 ${
                    passwordStrength.checks[k] ? 'font-semibold text-emerald-600 dark:text-emerald-400' : ''
                  }`}
                >
                  <Check className="h-3 w-3" /> {txt}
                </span>
              ))}
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Creating Account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <p className="mt-4 text-center text-[11px] text-zinc-500 dark:text-zinc-400">
        Registration creates an active STUDENT account. Staff, Coordinator &amp; Admin roles are
        assigned internally by Campus Admin.
      </p>
    </AuthLayout>
  );
}
