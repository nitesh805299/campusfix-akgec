import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ROLES, getRoleBasePath, mapBackendUserTypeToRole } from '@/config/college';
import { authApi, clearTokens, getAccessToken } from '@/backend';

const AuthContext = createContext(null);

const PREVIEW_PERSONAS = {
  [ROLES.STUDENT]: {
    id: 'preview-student',
    full_name: 'Aarav Sharma',
    fullName: 'Aarav Sharma',
    employee_student_id: 'AKGEC23045',
    phone: '9876543210',
    user_type: 'STUDENT',
    role: ROLES.STUDENT,
    isPreviewSession: true,
  },
  [ROLES.FACULTY]: {
    id: 'preview-faculty',
    full_name: 'Dr. Neha Agarwal',
    fullName: 'Dr. Neha Agarwal',
    employee_student_id: 'FAC118',
    phone: '9810334455',
    user_type: 'FACULTY',
    role: ROLES.FACULTY,
    isPreviewSession: true,
  },
  [ROLES.STAFF]: {
    id: 'preview-staff',
    full_name: 'Mahesh Yadav',
    fullName: 'Mahesh Yadav',
    employee_student_id: 'STAFF312',
    phone: '9891334422',
    user_type: 'STAFF',
    role: ROLES.STAFF,
    isPreviewSession: true,
  },
  [ROLES.TECHNICIAN]: {
    id: 'preview-tech',
    full_name: 'Rajesh Kumar',
    fullName: 'Rajesh Kumar',
    employee_student_id: 'TECH104',
    phone: '9810445566',
    user_type: 'TECHNICIAN',
    role: ROLES.TECHNICIAN,
    isPreviewSession: true,
  },
  [ROLES.COORDINATOR]: {
    id: 'preview-coord',
    full_name: 'Prof. Vivek Verma',
    fullName: 'Prof. Vivek Verma',
    employee_student_id: 'COORD201',
    phone: '9811223344',
    user_type: 'DEPARTMENT_COORDINATOR',
    role: ROLES.COORDINATOR,
    isPreviewSession: true,
  },
  [ROLES.ADMIN]: {
    id: 'preview-admin',
    full_name: 'Dr. S. K. Gupta',
    fullName: 'Dr. S. K. Gupta',
    employee_student_id: 'ADMIN01',
    phone: '9810000101',
    user_type: 'CAMPUS_ADMIN',
    role: ROLES.ADMIN,
    isPreviewSession: true,
  },
};

export function normalizeUserObject(apiUser, isPreview = false) {
  if (!apiUser) return null;
  const userType = apiUser.user_type || 'STUDENT';
  return {
    ...apiUser,
    id: apiUser.id,
    full_name: apiUser.full_name || apiUser.fullName || 'AKGEC Member',
    fullName: apiUser.full_name || apiUser.fullName || 'AKGEC Member',
    employee_student_id: apiUser.employee_student_id || '',
    phone: apiUser.phone || '',
    user_type: userType,
    role: mapBackendUserTypeToRole(userType, Boolean(apiUser.is_superuser)),
    isPreviewSession: isPreview,
  };
}

export function getDefaultRouteForRole(role) {
  return getRoleBasePath(role);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [bootstrapping, setBootstrapping] = useState(true);
  const [backendConnected, setBackendConnected] = useState(false);

  // Restore verified session from backend /auth/me/ if JWT token exists in sessionStorage
  useEffect(() => {
    let active = true;
    async function restoreSession() {
      const token = getAccessToken();
      if (!token) {
        if (active) setBootstrapping(false);
        return;
      }
      try {
        const profile = await authApi.getMe();
        if (active) {
          setUser(normalizeUserObject(profile, false));
          setBackendConnected(true);
        }
      } catch {
        clearTokens();
        if (active) {
          setUser(null);
          setBackendConnected(false);
        }
      } finally {
        if (active) setBootstrapping(false);
      }
    }
    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const loginWithBackend = useCallback(async ({ employee_student_id, password }) => {
    const res = await authApi.login({ employee_student_id, password });
    const normalized = normalizeUserObject(res.user, false);
    setUser(normalized);
    setBackendConnected(true);
    return normalized;
  }, []);

  const registerAndLogin = useCallback(async ({ full_name, employee_student_id, phone, password }) => {
    const regRes = await authApi.register({ full_name, employee_student_id, phone, password });
    try {
      const loginRes = await authApi.login({ employee_student_id, password });
      const normalized = normalizeUserObject(loginRes.user, false);
      setUser(normalized);
      setBackendConnected(true);
      return { user: normalized, autoLoggedIn: true, message: regRes.message };
    } catch {
      return { user: normalizeUserObject(regRes.user, false), autoLoggedIn: false, message: regRes.message };
    }
  }, []);

  const enterPreviewPortal = useCallback((role) => {
    const persona = PREVIEW_PERSONAS[role];
    if (!persona) return null;
    clearTokens();
    setUser(persona);
    setBackendConnected(false);
    return persona;
  }, []);

  const updateCurrentUserProfile = useCallback(({ fullName, phone, avatarUrl, avatarType }) => {
    setUser((prev) =>
      prev
        ? {
            ...prev,
            ...(fullName !== undefined ? { fullName, full_name: fullName } : {}),
            ...(phone !== undefined ? { phone } : {}),
            ...(avatarUrl !== undefined ? { avatarUrl } : {}),
            ...(avatarType !== undefined ? { avatarType } : {}),
          }
        : prev
    );
  }, []);

  const logout = useCallback(async () => {
    try {
      if (backendConnected) {
        await authApi.logout();
      } else {
        clearTokens();
      }
    } catch {
      clearTokens();
    } finally {
      setUser(null);
      setBackendConnected(false);
    }
  }, [backendConnected]);

  return (
    <AuthContext.Provider
      value={{
        user,
        bootstrapping,
        backendConnected,
        loginWithBackend,
        registerAndLogin,
        enterPreviewPortal,
        updateCurrentUserProfile,
        logout,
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
