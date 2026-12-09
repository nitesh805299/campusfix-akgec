import { motion } from 'framer-motion';
import { Building2, Lock } from 'lucide-react';
import BrandLogo from '@/components/common/BrandLogo';
import ThemeToggle from '@/components/common/ThemeToggle';
import CampusBackgroundCarousel from '@/components/auth/CampusBackgroundCarousel';
import AmbientThreeScene from '@/components/auth/AmbientThreeScene';

export default function AuthLayout({
  children,
  badgeText = 'Official AKGEC Campus Portal',
  maxWidthClass = 'max-w-md',
}) {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      {/* Official AKGEC Campus Photo Carousel */}
      <CampusBackgroundCarousel />

      {/* Lightweight Three.js Atmospheric Overlay */}
      <AmbientThreeScene />

      {/* Foreground Content */}
      <div className="relative z-20 flex min-h-screen flex-col justify-between px-4 py-4 sm:px-6 sm:py-6">
        {/* Top Header */}
        <header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3">
          <BrandLogo />
          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/60 px-3 py-1.5 text-[11px] font-medium text-slate-200 backdrop-blur-md md:flex">
              <Building2 className="h-3.5 w-3.5 text-amber-400" />
              <span>Single-College Access · @akgec.ac.in</span>
            </div>
            <ThemeToggle />
          </div>
        </header>

        {/* Centered Glassmorphism Auth Card */}
        <main className="my-6 flex flex-1 items-center justify-center">
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className={`w-full ${maxWidthClass} rounded-3xl border border-white/40 bg-white/95 p-6 shadow-glass backdrop-blur-2xl theme-transition dark:border-white/15 dark:bg-slate-900/80 sm:p-8`}
          >
            <div className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-brand-primary/25 bg-brand-primary/10 px-3 py-1 text-[11px] font-semibold text-brand-primary dark:border-brand-primary/35 dark:bg-brand-primary/15 dark:text-rose-300">
              <Lock className="h-3 w-3" />
              <span>{badgeText}</span>
            </div>
            {children}
          </motion.div>
        </main>

        {/* Subtle Footer */}
        <footer className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 text-center text-[11px] text-slate-300/85 sm:flex-row sm:text-left lg:pl-[360px]">
          <p>
            © {new Date().getFullYear()} CampusFix · Ajay Kumar Garg Engineering College (AKGEC),
            Ghaziabad
          </p>
          <p className="text-slate-300/75">
            Admin &amp; Management accounts are provisioned internally — never via public signup.
          </p>
        </footer>
      </div>
    </div>
  );
}
