import { Navigate, Outlet } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import UnauthorizedPage from '@/pages/auth/UnauthorizedPage';

/**
 * Role-Based Route Guard
 * - Waits for /auth/me/ session bootstrap before routing
 * - Blocks unauthenticated users -> /login
 * - Enforces portal role isolation -> 403 UnauthorizedPage
 */
export default function ProtectedRoute({ allowedRoles = [] }) {
  const { user, bootstrapping } = useAuth();

  if (bootstrapping) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-base text-ink-primary">
        <div className="flex items-center gap-2.5 rounded-xl border border-zinc-200 bg-white px-5 py-3 text-xs font-semibold shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <Loader2 className="h-4 w-4 animate-spin text-brand-primary" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <UnauthorizedPage allowedRoles={allowedRoles} currentRole={user.role} />;
  }

  return <Outlet />;
}
