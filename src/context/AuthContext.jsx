import { createContext, useContext, useState } from 'react';
import { ROLES } from '@/config/college';
import { authApiService } from '@/services/authService';

/**
 * AuthContext manages authenticated user state and UI verification flows.
 *
 * IMPORTANT SECURITY RULES:
 * - Never rely on localStorage role values as authorization.
 * - Admin & Management accounts cannot be created through public signup.
 * - Real role claims MUST come from the backend (/auth/login/ & /auth/me/).
 * - `enterPreviewPortal` exists strictly in React memory for UI previewing
 *   when the friend's local backend is offline; it never persists roles to localStorage.
 */
const AuthContext = createContext(null);

const PREVIEW_PERSONAS = {
  [ROLES.STUDENT]: {
    id: 'stu-1',
    fullName: 'Aarav Sharma',
    email: 'aarav.2310045@akgec.ac.in',
    role: ROLES.STUDENT,
    isVerified: true,
    isPreviewSession: true,
    universityRollNo: '2300270100045',
    studentRollNo: 'AKGEC23045',
    department: 'Computer Science & Engineering (CSE)',
    currentYear: '3rd Year',
    currentSemester: '5th Semester',
    phone: '9876543210',
  },
  [ROLES.ADMIN]: {
    id: 'admin-1',
    fullName: 'Dr. S. K. Gupta (Campus Admin)',
    email: 'campusfix.admin@akgec.ac.in',
    role: ROLES.ADMIN,
    isVerified: true,
    isPreviewSession: true,
    employeeId: 'ADM-AKGEC-01',
    department: 'Central Estate & Administration',
    phone: '9810000101',
  },
  [ROLES.MANAGEMENT]: {
    id: 'staff-1',
    fullName: 'Rajesh Kumar (Maintenance Lead)',
    email: 'rajesh.elect@akgec.ac.in',
    role: ROLES.MANAGEMENT,
    isVerified: true,
    isPreviewSession: true,
    employeeId: 'EMP-EL-104',
    department: 'Electrical Maintenance',
    phone: '9810445566',
  },
};

export function getDefaultRouteForRole(role) {
  if (role === ROLES.ADMIN) return '/admin';
  if (role === ROLES.MANAGEMENT) return '/management';
  return '/student';
}

export function AuthProvider({ children }) {
  // Strictly in-memory session state (never reading role from localStorage)
  const [user, setUser] = useState(null);
  const [pendingVerification, setPendingVerification] = useState(null);
  const [backendConnected, setBackendConnected] = useState(false);

  const startPendingVerification = ({ email, fullName, source = 'email_signup' }) => {
    setPendingVerification({
      email,
      fullName,
      source,
      verified: false,
      createdAt: new Date().toISOString(),
    });
  };

  const clearPendingVerification = () => {
    setPendingVerification(null);
  };

  const setAuthenticatedUser = (verifiedUser, isLiveBackend = true) => {
    setUser(verifiedUser);
    setBackendConnected(isLiveBackend);
    setPendingVerification(null);
  };

  /**
   * UI-only preview login (when backend :4000 is offline) — stored solely in React state.
   */
  const enterPreviewPortal = (role) => {
    const persona = PREVIEW_PERSONAS[role];
    if (!persona) return null;
    setUser(persona);
    setBackendConnected(false);
    return persona;
  };

  const updateCurrentUserProfile = ({ fullName, phone, avatarUrl, avatarType }) => {
    setUser((prev) =>
      prev
        ? {
            ...prev,
            ...(fullName !== undefined ? { fullName } : {}),
            ...(phone !== undefined ? { phone } : {}),
            ...(avatarUrl !== undefined ? { avatarUrl } : {}),
            ...(avatarType !== undefined ? { avatarType } : {}),
          }
        : prev
    );
  };

  const logout = async () => {
    try {
      if (backendConnected) {
        await authApiService.logout();
      }
    } catch {
      // ignore logout network errors
    } finally {
      setUser(null);
      setPendingVerification(null);
      setBackendConnected(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        setAuthenticatedUser,
        enterPreviewPortal,
        updateCurrentUserProfile,
        pendingVerification,
        startPendingVerification,
        clearPendingVerification,
        logout,
        backendConnected,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
