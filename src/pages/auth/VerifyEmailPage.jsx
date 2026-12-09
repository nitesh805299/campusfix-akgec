import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MailCheck,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import AuthLayout from '@/components/auth/AuthLayout';
import FormField from '@/components/auth/FormField';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { authPreviewService } from '@/services/authService';
import { normalizeEmail, validateCollegeEmail } from '@/utils/validators';

export default function VerifyEmailPage() {
  const { pendingVerification } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState(pendingVerification?.email || '');
  const [emailError, setEmailError] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(30);
  const [verifiedPreview, setVerifiedPreview] = useState(false);

  const inputRefs = useRef([]);

  useEffect(() => {
    if (pendingVerification?.email) {
      setEmail(pendingVerification.email);
    }
  }, [pendingVerification]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleDigitChange = (index, val) => {
    const clean = val.replace(/\D/g, '');
    if (!clean) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split('');
      setOtpDigits((prev) => prev.map((_, i) => pasted[i] || ''));
      const focusIdx = Math.min(pasted.length, 5);
      inputRefs.current[focusIdx]?.focus();
      setOtpError('');
      return;
    }

    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = clean;
      return next;
    });
    setOtpError('');
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const check = validateCollegeEmail(email);
    setEmail(check.normalized);

    if (!check.valid) {
      setEmailError(check.error);
      return;
    }
    setEmailError('');

    const code = otpDigits.join('');
    if (code.length !== 6) {
      setOtpError('Please enter all 6 digits of your verification code.');
      return;
    }

    setIsVerifying(true);
    try {
      const res = await authPreviewService.verifyOtpPreview({
        email: check.normalized,
        otp: code,
      });
      setVerifiedPreview(true);
      showToast({
        type: 'info',
        title: 'Verification Flow Tested (Preview)',
        message: res.message,
        duration: 6000,
      });
    } catch (err) {
      setOtpError(err.message || 'Invalid verification code.');
      showToast({
        type: 'error',
        title: 'Verification Failed',
        message: err.message || 'Unable to verify OTP.',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    const check = validateCollegeEmail(email);
    if (!check.valid) {
      setEmailError(check.error);
      return;
    }

    setIsResending(true);
    try {
      const res = await authPreviewService.resendVerificationPreview(check.normalized);
      setCooldown(30);
      showToast({
        type: 'success',
        title: 'Verification Code Resent',
        message: res.message,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Resend Failed',
        message: err.message,
      });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AuthLayout badgeText="Email Ownership Verification · AKGEC" maxWidthClass="max-w-md">
      <Link
        to="/login"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-brand-primary dark:text-slate-300 dark:hover:text-rose-300"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Sign In</span>
      </Link>

      {verifiedPreview ? (
        <div className="py-3 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Verification UI Complete
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            <span className="font-semibold">{email}</span> passed 6-digit OTP UI validation.
            Once connected to the backend <code className="font-mono text-xs">/auth/verify-email/</code>{' '}
            endpoint, your account status transitions from <code className="font-mono text-xs">UNVERIFIED</code> to{' '}
            <code className="font-mono text-xs">ACTIVE</code>.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-brand-primary to-rose-700 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-primary/25 transition hover:brightness-110"
          >
            Continue to Sign In
          </Link>
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Verify your AKGEC email
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Enter the 6-digit OTP sent to your official college inbox.
              </p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-primary/15 text-brand-primary dark:text-rose-300">
              <MailCheck className="h-5 w-5" />
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <div>
              <p className="font-semibold">Account Status: UNVERIFIED</p>
              <p className="mt-0.5 opacity-90">
                Protected student dashboards remain blocked until email verification succeeds.
              </p>
            </div>
          </div>

          <form onSubmit={handleVerify} noValidate className="mt-5 space-y-5">
            {!pendingVerification?.email ? (
              <FormField
                id="verify-email"
                label="College Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setEmail((prev) => normalizeEmail(prev))}
                placeholder="student@akgec.ac.in"
                error={emailError}
                required
              />
            ) : (
              <div className="rounded-xl border border-slate-200/80 bg-slate-100/80 px-3.5 py-2.5 text-xs dark:border-white/10 dark:bg-white/5">
                <span className="text-slate-500 dark:text-slate-400">Verifying inbox: </span>
                <span className="font-semibold text-slate-900 dark:text-white">{email}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                6-Digit Verification Code
              </label>
              <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
                {otpDigits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={digit}
                    onChange={(e) => handleDigitChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    aria-label={`Verification digit ${index + 1}`}
                    className={`h-12 w-full rounded-xl border bg-white/90 text-center font-mono text-lg font-bold text-slate-900 outline-none transition dark:bg-slate-950/70 dark:text-white ${
                      otpError
                        ? 'border-rose-500 ring-2 ring-rose-500/20'
                        : 'border-slate-300/80 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 dark:border-white/15'
                    }`}
                  />
                ))}
              </div>
              {otpError && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{otpError}</p>
              )}
            </div>

            <motion.button
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={isVerifying}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-primary to-rose-700 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-primary/25 transition hover:brightness-110 disabled:opacity-65"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying Code...</span>
                </>
              ) : (
                <span>Verify College Email</span>
              )}
            </motion.button>

            <button
              type="button"
              onClick={handleResend}
              disabled={isResending || cooldown > 0}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300/80 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/5"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isResending ? 'animate-spin' : ''}`} />
              <span>
                {cooldown > 0
                  ? `Resend Verification in ${cooldown}s`
                  : 'Resend Verification Code'}
              </span>
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
