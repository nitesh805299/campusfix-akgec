import { useEffect, useRef, useState } from 'react';
import { ShieldCheck, Info } from 'lucide-react';
import { COLLEGE_CONFIG } from '@/config/college';
import { useToast } from '@/hooks/useToast';
import { authApiService } from '@/services/authService';
import { validateCollegeEmail } from '@/utils/validators';

/**
 * Decodes JWT payload ONLY for UX preview inspection in the browser.
 * SECURITY: Frontend JWT decoding does NOT verify the signature.
 * The backend MUST verify Google ID token signature, aud, iss, exp, email_verified, and hd === 'akgec.ac.in'.
 */
function parseJwtPayloadUnsafe(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export default function GoogleSignInButton({ onRequireAdditionalVerification }) {
  const { showToast } = useToast();
  const buttonContainerRef = useRef(null);
  const [gisReady, setGisReady] = useState(false);
  const [showWorkspaceNote, setShowWorkspaceNote] = useState(false);

  const clientId = COLLEGE_CONFIG.googleClientId;

  useEffect(() => {
    if (!clientId || !window.google?.accounts?.id || !buttonContainerRef.current) {
      return;
    }

    try {
      window.google.accounts.id.initialize({
        client_id: clientId,
        hd: COLLEGE_CONFIG.googleHostedDomain, // UX hint ONLY: hd=akgec.ac.in
        callback: async (response) => {
          const credential = response?.credential;
          if (!credential) {
            showToast({
              type: 'error',
              title: 'Google Sign-In failed',
              message: 'No Google ID token was returned.',
            });
            return;
          }

          const payload = parseJwtPayloadUnsafe(credential);
          const emailCheck = validateCollegeEmail(payload?.email || '');

          if (!emailCheck.valid) {
            showToast({
              type: 'error',
              title: 'Personal Google Account Rejected',
              message: emailCheck.error,
            });
            return;
          }

          if (!payload?.hd || payload.hd.toLowerCase() !== COLLEGE_CONFIG.googleHostedDomain) {
            // If the AKGEC email is not Google Workspace-managed, hd claim may be absent
            showToast({
              type: 'warning',
              title: 'Additional Email Ownership Check Required',
              message:
                'Google hosted-domain (hd) claim is unavailable for this account. Complete @akgec.ac.in OTP verification.',
            });
            onRequireAdditionalVerification?.(emailCheck.normalized);
            return;
          }

          try {
            await authApiService.verifyGoogleIdToken(credential);
            showToast({
              type: 'success',
              title: 'Google Token Sent for Verification',
              message: 'Backend verified your @akgec.ac.in Google Workspace identity.',
            });
          } catch (err) {
            showToast({
              type: 'info',
              title: 'Backend Verification Pending',
              message:
                err.message ||
                'Google ID token received with hd=akgec.ac.in. Backend /auth/google/ endpoint will verify signature, aud, iss, exp, email_verified, and hd.',
            });
          }
        },
      });

      window.google.accounts.id.renderButton(buttonContainerRef.current, {
        theme: 'outline',
        size: 'large',
        width: '100%',
        text: 'continue_with',
        shape: 'pill',
      });
      setGisReady(true);
    } catch {
      setGisReady(false);
    }
  }, [clientId, onRequireAdditionalVerification, showToast]);

  const handleFallbackClick = () => {
    setShowWorkspaceNote(true);
    showToast({
      type: 'info',
      title: 'Google OAuth Client ID Not Configured Yet',
      message:
        'Set VITE_GOOGLE_CLIENT_ID in .env and enable /auth/google/ on the backend to verify Google ID tokens (hd=akgec.ac.in).',
      duration: 6000,
    });
  };

  return (
    <div className="space-y-2.5">
      {clientId && gisReady ? (
        <div ref={buttonContainerRef} className="flex justify-center" />
      ) : (
        <button
          type="button"
          onClick={handleFallbackClick}
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300/90 bg-white/95 px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 active:scale-[0.99] dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>Continue with AKGEC Google (@akgec.ac.in)</span>
        </button>
      )}

      <div className="flex items-start gap-2 rounded-xl border border-slate-200/80 bg-slate-100/80 px-3 py-2 text-[11px] leading-relaxed text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <div>
          <span>
            Uses <code className="font-mono text-[10px]">hd=akgec.ac.in</code> hint. Backend
            validates token signature, <code className="font-mono text-[10px]">aud</code>,{' '}
            <code className="font-mono text-[10px]">iss</code>,{' '}
            <code className="font-mono text-[10px]">exp</code>,{' '}
            <code className="font-mono text-[10px]">email_verified</code> &amp;{' '}
            <code className="font-mono text-[10px]">hd</code>.
          </span>
          {showWorkspaceNote && (
            <p className="mt-1 flex items-start gap-1 text-amber-700 dark:text-amber-300">
              <Info className="mt-0.5 h-3 w-3 shrink-0" />
              <span>
                Note: If an AKGEC email is not Google Workspace-hosted,{' '}
                <code className="font-mono text-[10px]">hd</code> verification may be unavailable
                and an extra email OTP ownership check will be required.
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
