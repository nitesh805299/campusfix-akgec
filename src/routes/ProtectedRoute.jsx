import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import UnauthorizedPage from '@/pages/auth/UnauthorizedPage';

/**
 * Role-Based Route Guard
 * - Blocks unauthenticated users -> /login
 * - Blocks unverified accounts -> /verify-email
 * - Blocks cross-portal access (Student -> Admin/Mgmt, Mgmt -> Admin) -> 403 UnauthorizedPage
 * - Never checks localStorage for role authorization.
 */
export default function ProtectedRoute({ allowedRoles = [] }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!user.isVerified) {
    return <Navigate to="/verify-email" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <UnauthorizedPage allowedRoles={allowedRoles} currentRole={user.role} />;
  }

  return <Outlet />;
}
