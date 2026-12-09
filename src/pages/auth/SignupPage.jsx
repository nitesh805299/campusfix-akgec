import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Building,
  Calendar,
  Check,
  Hash,
  KeyRound,
  Loader2,
  Mail,
  Phone,
  ShieldAlert,
  User,
} from 'lucide-react';
import AuthLayout from '@/components/auth/AuthLayout';
import FormField from '@/components/auth/FormField';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import { ACADEMIC_YEARS, AKGEC_DEPARTMENTS, SEMESTERS_BY_YEAR } from '@/config/college';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { authPreviewService } from '@/services/authService';
import {
  evaluatePasswordStrength,
  normalizeEmail,
  validateCollegeEmail,
  validateSignupForm,
} from '@/utils/validators';

export default function SignupPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { startPendingVerification } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    universityRollNo: '',
    studentRollNo: '',
    department: '',
    currentYear: '',
    currentSemester: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const semesterOptions = useMemo(() => {
    if (!form.currentYear) {
      return [
        '1st Semester',
        '2nd Semester',
        '3rd Semester',
        '4th Semester',
        '5th Semester',
        '6th Semester',
        '7th Semester',
        '8th Semester',
      ];
    }
    return SEMESTERS_BY_YEAR[form.currentYear] || [];
  }, [form.currentYear]);

  const passwordStrength = useMemo(
    () => evaluatePasswordStrength(form.password),
    [form.password]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'currentYear') {
        const validSemesters = SEMESTERS_BY_YEAR[value] || [];
        if (!validSemesters.includes(prev.currentSemester)) {
          next.currentSemester = '';
        }
      }
      return next;
    });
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
    const validation = validateSignupForm(form);
    setForm((prev) => ({ ...prev, email: validation.normalizedEmail }));

    if (!validation.isValid) {
      setErrors(validation.errors);
      showToast({
        type: 'error',
        title: 'Please Fix Form Errors',
        message: 'Check the highlighted fields before creating your student account.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authPreviewService.signupStudentWithDomainCheck({
        ...form,
        email: validation.normalizedEmail,
      });

      startPendingVerification({
        email: validation.normalizedEmail,
        fullName: form.fullName.trim(),
        source: 'email_signup',
      });

      showToast({
        type: res.backendConnected ? 'success' : 'info',
        title: 'Verify Your @akgec.ac.in Email',
        message:
          res.message ||
          `Verification OTP sent to ${validation.normalizedEmail}. Dashboard access stays locked until verified.`,
        duration: 6000,
      });

      navigate('/verify-email');
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Registration Failed',
        message: err.message || 'Could not submit student registration.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout badgeText="Student Registration · AKGEC Ghaziabad" maxWidthClass="max-w-2xl">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Create AKGEC Student Account
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
            Public signup is strictly for AKGEC students with a verified{' '}
            <code className="rounded bg-brand-primary/10 px-1.5 py-0.5 font-mono text-xs font-semibold text-brand-primary dark:text-rose-300">
              @akgec.ac.in
            </code>{' '}
            email.
          </p>
        </div>

        <Link
          to="/login"
          className="shrink-0 text-xs font-semibold text-brand-primary hover:underline dark:text-rose-300"
        >
          Already registered? Sign In
        </Link>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            id="fullName"
            label="Full Name"
            value={form.fullName}
            onChange={handleChange}
            placeholder="e.g. Aarav Sharma"
            icon={User}
            error={errors.fullName}
            autoComplete="name"
            required
          />

          <FormField
            id="email"
            label="College Email"
            type="email"
            value={form.email}
            onChange={handleChange}
            onBlur={handleEmailBlur}
            placeholder="name.roll@akgec.ac.in"
            hint="@akgec.ac.in only"
            icon={Mail}
            error={errors.email}
            autoComplete="email"
            required
          />

          <FormField
            id="universityRollNo"
            label="University Roll Number"
            value={form.universityRollNo}
            onChange={handleChange}
            placeholder="e.g. 2300270100045"
            hint="AKTU Roll No."
            icon={Hash}
            error={errors.universityRollNo}
            required
          />

          <FormField
            id="studentRollNo"
            label="Student Roll Number"
            value={form.studentRollNo}
            onChange={handleChange}
            placeholder="e.g. 2310045 or AKGEC12345"
            hint="College ID"
            icon={BadgeCheck}
            error={errors.studentRollNo}
            required
          />

          <div className="sm:col-span-2">
            <FormField
              id="department"
              label="Department"
              value={form.department}
              onChange={handleChange}
              placeholder="Select your AKGEC department"
              icon={Building}
              options={AKGEC_DEPARTMENTS}
              error={errors.department}
              required
            />
          </div>

          <FormField
            id="currentYear"
            label="Current Year"
            value={form.currentYear}
            onChange={handleChange}
            placeholder="Select year"
            icon={Calendar}
            options={ACADEMIC_YEARS}
            error={errors.currentYear}
            required
          />

          <FormField
            id="currentSemester"
            label="Current Semester"
            value={form.currentSemester}
            onChange={handleChange}
            placeholder="Select semester"
            icon={BookOpen}
            options={semesterOptions}
            error={errors.currentSemester}
            required
          />

          <FormField
            id="password"
            label="Password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Create strong password"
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

          <div className="sm:col-span-2">
            <FormField
              id="phone"
              label="Mobile Number"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="10-digit mobile number (for SMS/backend profile)"
              hint="Optional"
              icon={Phone}
              error={errors.phone}
              autoComplete="tel"
            />
          </div>
        </div>

        {/* Live Password Strength Meter */}
        {form.password && (
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/90 p-3 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                Password Strength:{' '}
                <span
                  className={
                    passwordStrength.score >= 5
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : passwordStrength.score >= 3
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-rose-600 dark:text-rose-400'
                  }
                >
                  {passwordStrength.label}
                </span>
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {passwordStrength.score}/5 requirements
              </span>
            </div>
            <div className="mt-2 grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <div
                  key={lvl}
                  className={`h-1.5 rounded-full transition-colors ${
                    passwordStrength.score >= lvl
                      ? passwordStrength.score >= 5
                        ? 'bg-emerald-500'
                        : passwordStrength.score >= 3
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                      : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                />
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600 dark:text-slate-400">
              {[
                ['minLength', '8+ characters'],
                ['hasUpper', 'Uppercase'],
                ['hasLower', 'Lowercase'],
                ['hasNumber', 'Number'],
                ['hasSpecial', 'Special char'],
              ].map(([key, label]) => (
                <span
                  key={key}
                  className={`inline-flex items-center gap-1 ${
                    passwordStrength.checks[key]
                      ? 'font-medium text-emerald-600 dark:text-emerald-400'
                      : ''
                  }`}
                >
                  <Check className="h-3 w-3" />
                  {label}
                </span>
              ))}
            </div>
          </div>
        )}

        <motion.button
          whileTap={{ scale: 0.99 }}
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-primary to-rose-700 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-primary/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Submitting Student Registration...</span>
            </>
          ) : (
            <>
              <span>Register &amp; Verify College Email</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </motion.button>
      </form>

      <div className="my-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Or quick register via AKGEC Google
        </span>
        <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
      </div>

      <GoogleSignInButton
        onRequireAdditionalVerification={(email) => {
          startPendingVerification({ email, fullName: 'AKGEC Student', source: 'google_fallback' });
          navigate('/verify-email');
        }}
      />

      <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-100/90 px-3 py-2 text-[11px] text-slate-600 dark:bg-white/5 dark:text-slate-400">
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
        <span>
          Security Policy: Admin and Maintenance Management accounts cannot be created through
          public signup. Newly registered student accounts stay unverified until email OTP/link
          verification completes.
        </span>
      </div>
    </AuthLayout>
  );
}
