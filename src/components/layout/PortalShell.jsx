import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Building2,
  ChevronRight,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import BrandLogo from '@/components/common/BrandLogo';
import ThemeToggle from '@/components/common/ThemeToggle';
import DashboardAmbientBackdrop from '@/components/dashboard/DashboardAmbientBackdrop';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';

const ROLE_BADGE_MAP = {
  student: {
    label: 'Student Portal',
    classes: 'bg-sky-500/15 text-sky-700 border-sky-500/30 dark:text-sky-300',
  },
  admin: {
    label: 'Admin Portal',
    classes: 'bg-brand-primary/15 text-brand-primary border-brand-primary/30 dark:text-rose-300',
  },
  management: {
    label: 'Management Portal',
    classes: 'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300',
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
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const roleBadge = ROLE_BADGE_MAP[user?.role] || ROLE_BADGE_MAP.student;

  const handleLogout = async () => {
    await logout();
    showToast({
      type: 'info',
      title: 'Signed Out',
      message: 'Your CampusFix session has been cleared.',
    });
    navigate('/login');
  };

  const renderNavLinks = (onItemClick) => (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onItemClick}
            className={({ isActive }) =>
              `group flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-brand-primary to-rose-700 text-white shadow-md shadow-brand-primary/20'
                  : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-brand-primary dark:group-hover:text-rose-300'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.badge ? (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-brand-primary/15 text-brand-primary dark:text-rose-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : (
                  <ChevronRight
                    className={`h-3.5 w-3.5 opacity-0 transition group-hover:opacity-60 ${
                      isActive ? 'text-white opacity-90' : ''
                    }`}
                  />
                )}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="relative min-h-screen bg-surface-base text-ink-primary theme-transition">
      {/* Subtle SaaS Ambient Micro-Animation Backdrop */}
      <DashboardAmbientBackdrop />

      <div className="relative z-10 flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-slate-200/80 bg-white/80 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/75 lg:flex">
          <div className="flex h-16 items-center justify-between border-b border-slate-200/80 px-5 dark:border-white/10">
            <BrandLogo onLightSurface compact />
          </div>

          <div className="px-4 pt-4">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-100/80 p-3 dark:border-white/10 dark:bg-white/5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${roleBadge.classes}`}
                >
                  {roleBadge.label}
                </span>
                {user?.isPreviewSession && (
                  <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                    Preview
                  </span>
                )}
              </div>
              <div className="mt-2.5 flex items-center gap-2.5">
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName || 'Avatar'}
                    className="h-9 w-9 shrink-0 rounded-xl border border-brand-primary/30 object-cover"
                  />
                ) : (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-primary to-rose-700 font-display text-xs font-bold text-white">
                    {(user?.fullName || 'AK')
                      .split(' ')
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join('')
                      .toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                    {user?.fullName || 'AKGEC User'}
                  </p>
                  <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {user?.email || 'member@akgec.ac.in'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {renderNavLinks()}

          <div className="border-t border-slate-200/80 p-4 dark:border-white/10">
            <div className="mb-3 flex items-center gap-2 rounded-xl bg-slate-100/90 px-3 py-2 text-[11px] text-slate-600 dark:bg-white/5 dark:text-slate-400">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-brand-primary dark:text-rose-300" />
              <span className="truncate">AKGEC Ghaziabad · Single-College</span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300/80 py-2 text-xs font-semibold text-slate-700 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-600 dark:border-white/15 dark:text-slate-200 dark:hover:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Mobile Sidebar Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
              />
              <motion.aside
                initial={{ x: -300 }}
                animate={{ x: 0 }}
                exit={{ x: -300 }}
                transition={{ type: 'spring', damping: 28, stiffness: 280 }}
                className="fixed inset-y-0 left-0 flex w-72 flex-col border-r border-slate-200 bg-white dark:border-white/10 dark:bg-slate-950"
              >
                <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-white/10">
                  <BrandLogo onLightSurface compact />
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                    aria-label="Close menu"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                {renderNavLinks(() => setMobileOpen(false))}
                <div className="border-t border-slate-200 p-4 dark:border-white/10">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300/80 py-2 text-xs font-semibold text-rose-600 dark:border-white/15 dark:text-rose-300"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Content Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Topbar */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/75 px-4 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/65 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-slate-200/80 p-2 text-slate-600 hover:bg-slate-100 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10 lg:hidden"
                aria-label="Open sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                  {pageTitle}
                </h1>
                {pageSubtitle && (
                  <p className="hidden truncate text-xs text-slate-500 dark:text-slate-400 sm:block">
                    {pageSubtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {user?.isPreviewSession && (
                <div className="hidden items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300 md:flex">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>UI Preview Session (In-Memory)</span>
                </div>
              )}

              {notificationsPath && (
                <Link
                  to={notificationsPath}
                  aria-label="Notifications"
                  className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/90 bg-white/80 text-slate-700 transition hover:bg-slate-100 dark:border-white/15 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-primary px-1 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              )}

              <ThemeToggle />
            </div>
          </header>

          {/* Page Body with crisp route transition micro-animation */}
          <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
}
