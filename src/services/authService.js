import apiClient, { TOKEN_STORAGE_KEYS } from './apiClient';
import { COLLEGE_CONFIG } from '@/config/college';
import { validateCollegeEmail } from '@/utils/validators';

/**
 * REAL BACKEND API SERVICE (Aligned with CampusFix Postman Collection)
 * -------------------------------------------------------------------
 * Active Postman endpoints:
 * - POST   /auth/register/       ({ full_name, phone, employee_student_id, password, ... })
 * - POST   /auth/login/          ({ employee_student_id, password })
 * - GET    /auth/me/             (Bearer token)
 * - PATCH  /auth/me/             ({ full_name, phone })
 * - POST   /auth/change-password/ ({ old_password, new_password })
 * - POST   /auth/token/refresh/  ({ refresh })
 * - POST   /auth/logout/         ({ refresh })
 *
 * Pending backend endpoints (to be added by backend developer):
 * - POST   /auth/google/             (Google ID token verification: sig, aud, iss, exp, email_verified, hd=akgec.ac.in)
 * - POST   /auth/verify-email/       (Email OTP / token verification)
 * - POST   /auth/resend-verification/
 * - POST   /auth/forgot-password/
 * - POST   /auth/reset-password/
 */
export const authApiService = {
  register: (payload) =>
    apiClient.post('/auth/register/', {
      full_name: payload.fullName?.trim(),
      phone: payload.phone?.trim() || '',
      employee_student_id: payload.studentRollNo?.trim(),
      password: payload.password,
      // Extended AKGEC student fields ready for backend schema update:
      email: payload.email?.trim().toLowerCase(),
      university_roll_no: payload.universityRollNo?.trim(),
      department: payload.department,
      current_year: payload.currentYear,
      current_semester: payload.currentSemester,
    }),

  login: ({ email, studentId, password }) =>
    apiClient.post('/auth/login/', {
      employee_student_id: (studentId || email || '').trim(),
      email: email ? email.trim().toLowerCase() : undefined,
      password,
    }),

  getProfile: () => apiClient.get('/auth/me/'),

  updateProfile: ({ fullName, phone }) =>
    apiClient.patch('/auth/me/', {
      full_name: fullName,
      phone,
    }),

  changePassword: ({ oldPassword, newPassword }) =>
    apiClient.post('/auth/change-password/', {
      old_password: oldPassword,
      new_password: newPassword,
    }),

  refreshToken: (refresh) =>
    apiClient.post('/auth/token/refresh/', { refresh }),

  logout: async () => {
    const refresh = sessionStorage.getItem(TOKEN_STORAGE_KEYS.REFRESH);
    try {
      if (refresh) {
        await apiClient.post('/auth/logout/', { refresh });
      }
    } finally {
      sessionStorage.removeItem(TOKEN_STORAGE_KEYS.ACCESS);
      sessionStorage.removeItem(TOKEN_STORAGE_KEYS.REFRESH);
    }
  },

  // Pending backend endpoints for Google OAuth, Email Verification & Password Reset:
  verifyGoogleIdToken: (idToken) =>
    apiClient.post('/auth/google/', { id_token: idToken }),

  verifyEmailOtp: ({ email, otp }) =>
    apiClient.post('/auth/verify-email/', { email, otp }),

  resendVerificationEmail: ({ email }) =>
    apiClient.post('/auth/resend-verification/', { email }),

  requestPasswordReset: ({ email }) =>
    apiClient.post('/auth/forgot-password/', { email }),

  resetPassword: ({ email, otp, newPassword }) =>
    apiClient.post('/auth/reset-password/', {
      email,
      otp,
      new_password: newPassword,
    }),
};

/**
 * FRONTEND UI PREVIEW SERVICE (Fallback when local backend at :4000 is offline)
 * -----------------------------------------------------------------------------
 * Attempts real backend call when available; if backend is unreachable and
 * VITE_ENABLE_API_PREVIEW_FALLBACK=true, returns an explicit preview response
 * without claiming live authentication or granting fake authorization.
 */
export const authPreviewService = {
  async loginWithDomainCheck({ email, studentId, password }) {
    const check = validateCollegeEmail(email);
    if (!check.valid) {
      throw { message: check.error, code: 'DOMAIN_REJECTED' };
    }

    try {
      const response = await authApiService.login({
        email: check.normalized,
        studentId,
        password,
      });
      const access = response.data?.access || response.data?.tokens?.access;
      const refresh = response.data?.refresh || response.data?.tokens?.refresh;
      if (access) sessionStorage.setItem(TOKEN_STORAGE_KEYS.ACCESS, access);
      if (refresh) sessionStorage.setItem(TOKEN_STORAGE_KEYS.REFRESH, refresh);
      return {
        backendConnected: true,
        data: response.data,
      };
    } catch (err) {
      if (err.code !== 'BACKEND_OFFLINE' || !COLLEGE_CONFIG.enablePreviewFallback) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 550));
      return {
        backendConnected: false,
        previewOnly: true,
        email: check.normalized,
        message:
          'Frontend @akgec.ac.in validation passed. Backend server (127.0.0.1:4000) is offline — start Django API to complete live JWT authentication.',
      };
    }
  },

  async signupStudentWithDomainCheck(formData) {
    const check = validateCollegeEmail(formData.email);
    if (!check.valid) {
      throw { message: check.error, code: 'DOMAIN_REJECTED' };
    }

    try {
      const response = await authApiService.register({
        ...formData,
        email: check.normalized,
      });
      return {
        backendConnected: true,
        accountState: 'UNVERIFIED',
        email: check.normalized,
        data: response.data,
      };
    } catch (err) {
      if (err.code !== 'BACKEND_OFFLINE' || !COLLEGE_CONFIG.enablePreviewFallback) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 650));
      return {
        backendConnected: false,
        previewOnly: true,
        accountState: 'UNVERIFIED',
        email: check.normalized,
        fullName: formData.fullName.trim(),
        message: `UI Preview: Account registered in unverified state for ${check.normalized}. Connect backend at 127.0.0.1:4000 for live persistence.`,
      };
    }
  },

  async verifyOtpPreview({ email, otp }) {
    const check = validateCollegeEmail(email);
    if (!check.valid) {
      throw { message: check.error, code: 'DOMAIN_REJECTED' };
    }
    if (!/^\d{6}$/.test(String(otp).trim())) {
      throw { message: 'Enter the 6-digit verification code.', code: 'INVALID_OTP' };
    }

    await new Promise((r) => setTimeout(r, 550));
    return {
      backendConnected: false,
      previewOnly: true,
      email: check.normalized,
      message:
        'UI Preview: 6-digit OTP validated locally. Live email verification activates once /auth/verify-email/ is enabled on the backend.',
    };
  },

  async resendVerificationPreview(email) {
    const check = validateCollegeEmail(email);
    if (!check.valid) {
      throw { message: check.error, code: 'DOMAIN_REJECTED' };
    }
    await new Promise((r) => setTimeout(r, 450));
    return {
      backendConnected: false,
      previewOnly: true,
      email: check.normalized,
      message: `UI Preview: Verification resend queued for ${check.normalized}.`,
    };
  },

  async forgotPasswordPreview(email) {
    const check = validateCollegeEmail(email);
    if (!check.valid) {
      throw { message: check.error, code: 'DOMAIN_REJECTED' };
    }
    await new Promise((r) => setTimeout(r, 550));
    return {
      backendConnected: false,
      previewOnly: true,
      email: check.normalized,
      message: `UI Preview: Password recovery workflow initiated for ${check.normalized}.`,
    };
  },
};
