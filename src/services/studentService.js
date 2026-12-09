import apiClient from './apiClient';

/**
 * Student Profile & Account API Service
 * Aligned with friend's Postman Collection (/auth/me/, /auth/change-password/)
 */
export const studentService = {
  getProfile: () => apiClient.get('/auth/me/'),
  updateProfile: ({ fullName, phone }) =>
    apiClient.patch('/auth/me/', { full_name: fullName, phone }),
  changePassword: ({ oldPassword, newPassword }) =>
    apiClient.post('/auth/change-password/', {
      old_password: oldPassword,
      new_password: newPassword,
    }),
};
