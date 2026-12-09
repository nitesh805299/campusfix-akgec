import { Building2, Globe, Lock, Palette, Server } from 'lucide-react';
import { COLLEGE_CONFIG } from '@/config/college';
import { BRAND_THEME_CONFIG } from '@/config/theme';
import { useTheme } from '@/hooks/useTheme';
import ThemeToggle from '@/components/common/ThemeToggle';

export default function SystemSettingsPage() {
  const { theme } = useTheme();
  const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:4000/api/v1';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-6 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
        <div className="flex items-center gap-2.5">
          <Building2 className="h-5 w-5 text-brand-primary dark:text-rose-300" />
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Single-College Institutional Guard
          </h2>
        </div>
        <dl className="mt-5 space-y-3 text-xs">
          <div className="flex justify-between gap-2 border-b border-slate-200/70 pb-2.5 dark:border-white/10">
            <dt className="text-slate-500 dark:text-slate-400">Institution</dt>
            <dd className="text-right font-semibold text-slate-900 dark:text-white">
              {COLLEGE_CONFIG.name}
            </dd>
          </div>
          <div className="flex justify-between gap-2 border-b border-slate-200/70 pb-2.5 dark:border-white/10">
            <dt className="text-slate-500 dark:text-slate-400">Strict Email Domain</dt>
            <dd className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
              @{COLLEGE_CONFIG.allowedEmailDomain}
            </dd>
          </div>
          <div className="flex justify-between gap-2 border-b border-slate-200/70 pb-2.5 dark:border-white/10">
            <dt className="text-slate-500 dark:text-slate-400">Google OAuth Hint</dt>
            <dd className="font-mono font-semibold text-slate-900 dark:text-white">
              hd={COLLEGE_CONFIG.googleHostedDomain}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-slate-500 dark:text-slate-400">Public Admin/Staff Signup</dt>
            <dd className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
              <Lock className="h-3.5 w-3.5" /> Disabled (Backend Provisioned)
            </dd>
          </div>
        </dl>
      </div>

      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-6 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Palette className="h-5 w-5 text-amber-500" />
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Appearance &amp; Brand Tokens
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Active mode: <strong className="uppercase">{theme}</strong>
                </p>
              </div>
            </div>
            <ThemeToggle />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {BRAND_THEME_CONFIG.paletteNote}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-6 shadow-soft-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
          <div className="flex items-center gap-2.5">
            <Server className="h-5 w-5 text-sky-500" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Backend API Endpoint
            </h2>
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-100/90 px-3.5 py-2.5 font-mono text-xs text-slate-800 dark:bg-white/5 dark:text-slate-200">
            <Globe className="h-4 w-4 shrink-0 text-brand-primary dark:text-rose-300" />
            <span className="truncate">{apiUrl}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
