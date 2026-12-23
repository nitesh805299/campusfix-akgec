import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, MapPin, ShieldCheck, Zap } from 'lucide-react';
import BrandLogo from '@/components/common/BrandLogo';
import ThemeToggle from '@/components/common/ThemeToggle';
import CampusBackgroundCarousel from '@/components/auth/CampusBackgroundCarousel';
import AmbientThreeScene from '@/components/auth/AmbientThreeScene';
import { AKGEC_CAMPUS_SLIDES } from '@/assets/campus';
import { checkBackendHealth } from '@/backend';

export default function AuthLayout({ children, maxWidthClass = 'max-w-[440px]' }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [apiStatus, setApiStatus] = useState('checking'); // 'checking' | 'online' | 'offline'

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % AKGEC_CAMPUS_SLIDES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    checkBackendHealth().then((ok) => {
      if (active) setApiStatus(ok ? 'online' : 'offline');
    });
    return () => {
      active = false;
    };
  }, []);

  const currentSlide = AKGEC_CAMPUS_SLIDES[slideIdx];

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-zinc-950 text-zinc-100">
      <CampusBackgroundCarousel activeIndex={slideIdx} />
      <AmbientThreeScene />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-between px-4 py-5 sm:px-8 sm:py-7">
        {/* Top Bar */}
        <header className="flex items-center justify-between gap-4">
          <BrandLogo />
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-lg border border-white/15 bg-zinc-950/70 px-3 py-1.5 text-[11px] font-medium text-zinc-200 backdrop-blur-md sm:flex">
              <span
                className={`h-2 w-2 rounded-full ${
                  apiStatus === 'online'
                    ? 'bg-emerald-400'
                    : apiStatus === 'checking'
                      ? 'animate-pulse bg-amber-400'
                      : 'bg-rose-400'
                }`}
              />
              <span>
                {apiStatus === 'online'
                  ? 'API Connected'
                  : apiStatus === 'checking'
                    ? 'Connecting API...'
                    : 'Preview Mode'}
              </span>
            </div>
            <ThemeToggle />
          </div>
        </header>

        {/* Main Executive Split Layout */}
        <main className="my-8 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Institutional Panel */}
          <div className="hidden space-y-8 lg:col-span-7 lg:block">
            <div className="space-y-4">
              <p className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-200 backdrop-blur-md">
                AKGEC · Ghaziabad · Campus Operations
              </p>
              <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-white xl:text-5xl">
                Unified Campus Maintenance &amp; SLA Governance.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-zinc-300">
                Report facility issues in seconds, route work orders to engineering wings, and
                enforce departmental SLAs across Ajay Kumar Garg Engineering College.
              </p>
            </div>

            <div className="grid max-w-xl grid-cols-3 gap-4 border-t border-white/15 pt-6">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <ShieldCheck className="h-4 w-4 text-rose-400" />
                  <span>6-Role RBAC</span>
                </div>
                <p className="mt-1 text-xs text-zinc-400">
                  Student, Faculty, Staff, Technician, Coordinator &amp; Admin.
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <Zap className="h-4 w-4 text-amber-400" />
                  <span>SLA Tracking</span>
                </div>
                <p className="mt-1 text-xs text-zinc-400">
                  Auto-derived response deadlines &amp; escalations.
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>Full Audit</span>
                </div>
                <p className="mt-1 text-xs text-zinc-400">
                  Sequential CF tickets &amp; private evidence storage.
                </p>
              </div>
            </div>

            {/* Subtle Campus Landmark Switcher */}
            <div className="flex max-w-xl items-center justify-between gap-4 rounded-xl border border-white/15 bg-zinc-950/65 px-4 py-3 backdrop-blur-md">
              <div className="flex min-w-0 items-center gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-rose-400" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">{currentSlide.title}</p>
                  <p className="truncate text-[11px] text-zinc-400">{currentSlide.subtitle}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {AKGEC_CAMPUS_SLIDES.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSlideIdx(i)}
                    aria-label={`View ${s.title}`}
                    className={`h-1.5 rounded-full transition-all ${
                      i === slideIdx ? 'w-5 bg-white' : 'w-1.5 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Auth Form Card */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className={`w-full ${maxWidthClass} rounded-2xl border border-zinc-200 bg-white/95 p-6 text-zinc-900 shadow-2xl backdrop-blur-xl theme-transition dark:border-zinc-800 dark:bg-zinc-950/92 dark:text-zinc-100 sm:p-8`}
            >
              {children}
            </motion.div>
          </div>
        </main>

        {/* Minimal Footer */}
        <footer className="flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-4 text-[11px] text-zinc-400 sm:flex-row">
          <p>© {new Date().getFullYear()} CampusFix · Ajay Kumar Garg Engineering College (AKGEC)</p>
          <p>JWT Bearer Authentication · Asia/Kolkata</p>
        </footer>
      </div>
    </div>
  );
}
