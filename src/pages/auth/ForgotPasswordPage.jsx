import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, KeyRound, Loader2, Mail, RefreshCw } from 'lucide-react';
import AuthLayout from '@/components/auth/AuthLayout';
import FormField from '@/components/auth/FormField';
import { useToast } from '@/hooks/useToast';
import { authPreviewService } from '@/services/authService';
import {
  evaluatePasswordStrength,
  normalizeEmail,
  validateForgotPasswordEmail,
} from '@/utils/validators';

export default function ForgotPasswordPage() {
  const { showToast } = useToast();

  const [step, setStep] = useState(1); // 1: enter email, 2: enter OTP & new password, 3: done
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleRequestCode = async (e) => {
    e.preventDefault();
    const check = validateForgotPasswordEmail(email);
    setEmail(check.normalizedEmail);

    if (!check.isValid) {
      setErrors({ email: check.error });
      showToast({
        type: 'error',
        title: 'Domain Rejected',
        message: check.error,
      });
      return;
    }

    setErrors({});
    setIsLoading(true);
    try {
      const res = await authPreviewService.forgotPasswordPreview(check.normalizedEmail);
      showToast({
        type: 'info',
        title: 'Recovery Code Initiated (Preview)',
        message: res.message,
      });
      setCooldown(30);
      setStep(2);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Request Failed',
        message: err.message || 'Could not request password reset.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!/^\d{6}$/.test(otp.trim())) {
      nextErrors.otp = 'Enter the 6-digit reset code sent to your @akgec.ac.in inbox.';
    }

    const strength = evaluatePasswordStrength(newPassword);
    if (strength.score < 4) {
      nextErrors.newPassword =
        'Use at least 8 characters with uppercase, lowercase, number, and special character.';
    }

    if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setIsLoading(false);
    setStep(3);
    showToast({
      type: 'info',
      title: 'Password Reset Preview Complete',
      message:
        'Connect backend /auth/reset-password/ endpoint to persist new passwords on the server.',
    });
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    await authPreviewService.forgotPasswordPreview(normalizeEmail(email));
    setCooldown(30);
    showToast({
      type: 'info',
      title: 'Reset Code Resent',
      message: `UI Preview: Recovery code re-sent to ${normalizeEmail(email)}.`,
    });
  };

  return (
    <AuthLayout badgeText="Account Recovery · AKGEC" maxWidthClass="max-w-md">
      <Link
        to="/login"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-brand-primary dark:text-slate-300 dark:hover:text-rose-300"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Sign In</span>
      </Link>

      {step === 1 && (
        <>
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Reset your password
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Enter your registered{' '}
              <span className="font-semibold text-brand-primary dark:text-rose-300">
                @akgec.ac.in
              </span>{' '}
              college email to receive a 6-digit password reset code.
            </p>
          </div>

          <form onSubmit={handleRequestCode} noValidate className="mt-6 space-y-4">
            <FormField
              id="reset-email"
              label="College Email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors({});
              }}
              onBlur={() => setEmail((prev) => normalizeEmail(prev))}
              placeholder="student@akgec.ac.in"
              hint="Strictly @akgec.ac.in"
              icon={Mail}
              error={errors.email}
              required
            />

            <motion.button
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-primary to-rose-700 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-primary/25 transition hover:brightness-110 disabled:opacity-65"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Sending Recovery Code...</span>
                </>
              ) : (
                <span>Send Verification Code</span>
              )}
            </motion.button>
          </form>
        </>
      )}

      {step === 2 && (
        <>
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Verify &amp; set new password
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Enter the 6-digit code for{' '}
              <span className="font-semibold text-slate-900 dark:text-white">{email}</span>.
            </p>
          </div>

          <form onSubmit={handleResetSubmit} noValidate className="mt-5 space-y-4">
            <FormField
              id="reset-otp"
              label="6-Digit Recovery Code"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="123456"
              icon={KeyRound}
              error={errors.otp}
              required
            />

            <FormField
              id="reset-new-password"
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Create strong password"
              icon={KeyRound}
              error={errors.newPassword}
              required
            />

            <FormField
              id="reset-confirm-password"
              label="Confirm New Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              icon={KeyRound}
              error={errors.confirmPassword}
              required
            />

            <motion.button
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-primary to-rose-700 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-primary/25 transition hover:brightness-110 disabled:opacity-65"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Updating Password...</span>
                </>
              ) : (
                <span>Update Password</span>
              )}
            </motion.button>

            <button
              type="button"
              onClick={handleResend}
              disabled={cooldown > 0}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300/80 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/5"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend Recovery Code'}</span>
            </button>
          </form>
        </>
      )}

      {step === 3 && (
        <div className="py-4 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Recovery Flow Validated
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Password reset form &amp; <code className="font-mono text-xs">@akgec.ac.in</code>{' '}
            validation completed in preview mode. Connect backend{' '}
            <code className="font-mono text-xs">/auth/reset-password/</code> for live updates.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-brand-primary to-rose-700 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-primary/25 transition hover:brightness-110"
          >
            Return to Sign In
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}
