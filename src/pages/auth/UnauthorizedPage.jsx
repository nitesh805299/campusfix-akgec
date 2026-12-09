import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import AuthLayout from '@/components/auth/AuthLayout';
import { getDefaultRouteForRole } from '@/context/AuthContext';

export default function UnauthorizedPage({ allowedRoles = [], currentRole }) {
  const homeRoute = getDefaultRouteForRole(currentRole);

  return (
    <AuthLayout badgeText="403 · Restricted Portal Access" maxWidthClass="max-w-md">
      <div className="py-3 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Access Restricted
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Your verified role (<code className="font-mono font-semibold">{currentRole}</code>) does
          not have permission to open routes restricted to{' '}
          <code className="font-mono font-semibold">{allowedRoles.join(', ')}</code>.
        </p>
        <Link
          to={homeRoute}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-primary to-rose-700 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-primary/25 transition hover:brightness-110"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to My Portal</span>
        </Link>
      </div>
    </AuthLayout>
  );
}
