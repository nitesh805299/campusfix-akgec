import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, LogOut, Menu, X } from 'lucide-react';
import BrandLogo from '@/components/common/BrandLogo';
import ThemeToggle from '@/components/common/ThemeToggle';
import DashboardAmbientBackdrop from '@/components/dashboard/DashboardAmbientBackdrop';
import { AKGEC_CAMPUS_SLIDES } from '@/assets/campus';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';

const ROLE_META = {
  student: {
    label: 'Student / Reporter',
    bannerSlide: AKGEC_CAMPUS_SLIDES[0],
  },
  faculty: {
    label: 'Faculty / Reporter',
    bannerSlide: AKGEC_CAMPUS_SLIDES[0],
  },
  staff: {
    label: 'Campus Staff',
    bannerSlide: AKGEC_CAMPUS_SLIDES[3],
  },
  technician: {
    label: 'Field Technician',
    bannerSlide: AKGEC_CAMPUS_SLIDES[3],
  },
  coordinator: {
    label: 'Dept. Coordinator',
    bannerSlide: AKGEC_CAMPUS_SLIDES[2],
  },
  admin: {
    label: 'Campus Admin',
    bannerSlide: AKGEC_CAMPUS_SLIDES[1],
  },
};

export default function PortalShell({
  navItems,
  pageTitle,
  pageSubtitle,
  notificationsPath,
  unreadCount = 0,
  children,
}) {
  const { user, backendConnected, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const roleMeta = ROLE_META[user?.role] || ROLE_META.student;

  const handleLogout = async () => {
    await logout();
    showToast({
      type: 'info',
      title: 'Signed Out',
      message: 'Session ended safely.',
    });
    navigate('/login');
  };

  const renderNavLinks = (onItemClick) => (
    <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onItemClick}
            className={({ isActive }) =>
              `group flex items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-brand-primary/10 font-semibold text-brand-primary dark:bg-rose-500/15 dark:text-rose-300'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive
                        ? 'text-brand-primary dark:text-rose-400'
                        : 'text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge ? (
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      isActive
                        ? 'bg-brand-primary text-white'
                        : 'bg-zinc-200/80 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  const initials = (user?.fullName || 'AK')
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <div className="relative min-h-screen bg-surface-base text-ink-primary theme-transition">
      <DashboardAmbientBackdrop />

      <div className="relative z-10 flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 lg:flex">
          <div className="flex h-14 items-center border-b border-zinc-200 px-4 dark:border-zinc-800">
            <BrandLogo onLightSurface compact />
          </div>

          <div className="border-b border-zinc-100 px-4 py-3 dark:border-zinc-900">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {user?.user_type?.replace(/_/g, ' ') || roleMeta.label}
              </span>
              <span
                className={`inline-flex items-center gap-1 font-mono text-[10px] font-medium ${
                  backendConnected
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    backendConnected ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
                {backendConnected ? 'Live' : 'Demo'}
              </span>
            </div>
          </div>

          {renderNavLinks()}

          <div className="border-t border-zinc-200 p-3 dark:border-zinc-800">
            <div className="mb-2.5 flex items-center gap-2.5 rounded-lg bg-zinc-50 p-2.5 dark:bg-zinc-900">
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className="h-8 w-8 shrink-0 rounded-md object-cover"
                />
              ) : (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-primary font-display text-xs font-bold text-white">
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {user?.fullName}
                </p>
                <p className="truncate font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                  {user?.employee_student_id || 'AKGEC'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-rose-500/40 hover:bg-rose-500/5 hover:text-rose-600 dark:border-zinc-800 dark:text-zinc-300 dark:hover:text-rose-400"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-xs"
              />
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: 'spring', damping: 30, stiffness: 320 }}
                className="fixed inset-y-0 left-0 flex w-64 flex-col border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="flex h-14 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800">
                  <BrandLogo onLightSurface compact />
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {renderNavLinks(() => setMobileOpen(false))}
                <div className="border-t border-zinc-200 p-3 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 py-2 text-xs font-medium text-rose-600 dark:border-zinc-800 dark:text-rose-400"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Header */}
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-zinc-200 bg-white/90 px-4 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 dark:border-zinc-800 dark:text-zinc-300 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-sm font-bold text-zinc-950 dark:text-white sm:text-base">
                  {pageTitle}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {notificationsPath && (
                <Link
                  to={notificationsPath}
                  aria-label="Notifications"
                  className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-primary px-1 font-mono text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              )}
              <ThemeToggle />
            </div>
          </header>

          {/* Subtle AKGEC Architectural Header Banner */}
          <div className="border-b border-zinc-200 bg-zinc-950 dark:border-zinc-800">
            <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-4 overflow-hidden px-4 py-4 sm:px-6 lg:px-8">
              <img
                src={roleMeta.bannerSlide.src}
                alt={roleMeta.bannerSlide.title}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/85 to-zinc-950/65" />
              <div className="relative z-10 min-w-0">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-rose-400">
                  AKGEC Ghaziabad · {roleMeta.label}
                </p>
                <p className="mt-0.5 truncate text-xs text-zinc-300">
                  {pageSubtitle || roleMeta.bannerSlide.title}
                </p>
              </div>
              <div className="relative z-10 hidden text-right sm:block">
                <p className="font-mono text-[11px] font-medium text-zinc-300">
                  {roleMeta.bannerSlide.title}
                </p>
                <p className="text-[10px] text-zinc-500">Asia/Kolkata (IST)</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              {children}
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
}
