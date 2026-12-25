import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BadgeCheck, KeyRound, Loader2 } from 'lucide-react';
import AuthLayout from '@/components/auth/AuthLayout';
import FormField from '@/components/auth/FormField';
import { COLLEGE_CONFIG, ROLES } from '@/config/college';
import { getDefaultRouteForRole } from '@/context/AuthContext';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { normalizeMemberId, validateLoginForm } from '@/utils/validators';

export default function LoginPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { loginWithBackend, enterPreviewPortal } = useAuth();

  const [form, setForm] = useState({
    employeeStudentId: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    const validation = validateLoginForm(form);
    setForm((prev) => ({ ...prev, employeeStudentId: validation.normalizedId }));

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await loginWithBackend({
        employee_student_id: validation.normalizedId,
        password: form.password,
      });

      showToast({
        type: 'success',
        title: `Welcome, ${user.fullName}`,
        message: `Signed in as ${user.user_type.replace(/_/g, ' ')}.`,
      });
      navigate(getDefaultRouteForRole(user.role), { replace: true });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Sign In Failed',
        message: err.message || 'Invalid Student/Employee ID or password.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="space-y-1.5">
        <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
          Sign in to CampusFix
        </h2>
        <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          Enter your AKGEC Student or Employee ID and password. Your role portal is assigned
          automatically by the server.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <FormField
          id="employeeStudentId"
          label="Student / Employee ID"
          value={form.employeeStudentId}
          onChange={handleChange}
          onBlur={handleIdBlur}
          placeholder="e.g. AKGEC12345"
          hint="Auto-uppercased"
          icon={BadgeCheck}
          error={errors.employeeStudentId}
          autoComplete="username"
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

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Signing In...</span>
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-5 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <p className="text-center text-xs text-zinc-600 dark:text-zinc-400">
          New AKGEC student?{' '}
          <Link
            to="/signup"
            className="font-semibold text-brand-primary hover:underline dark:text-rose-400"
          >
            Register Student Account
          </Link>
        </p>

        {COLLEGE_CONFIG.enablePreviewFallback && (
          <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900/70">
            <p className="mb-2 text-center text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Quick UI Role Preview (Demo Without Login)
            </p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {[
                { role: ROLES.STUDENT, label: 'Student' },
                { role: ROLES.FACULTY, label: 'Faculty' },
                { role: ROLES.STAFF, label: 'Staff' },
                { role: ROLES.TECHNICIAN, label: 'Technician' },
                { role: ROLES.COORDINATOR, label: 'Coordinator' },
                { role: ROLES.ADMIN, label: 'Admin' },
              ].map((item) => (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => {
                    enterPreviewPortal(item.role);
                    navigate(getDefaultRouteForRole(item.role));
                  }}
                  className="rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-[11px] font-medium text-zinc-700 transition hover:border-brand-primary hover:text-brand-primary dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-rose-500"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}
