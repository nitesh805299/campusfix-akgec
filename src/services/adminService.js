import apiClient from './apiClient';

/**
 * Admin Portal API Service
 * Aligned with friend's Postman Collection (/users/*, /tickets/:id/assign/, /tickets/queue/, /masterdata/*)
 */
export const adminService = {
  getAllUsers: () => apiClient.get('/users/'),
  getUserById: (userId) => apiClient.get(`/users/${userId}/`),
  updateUser: (userId, { fullName, phone }) =>
    apiClient.patch(`/users/${userId}/update/`, { full_name: fullName, phone }),
  changeUserRole: (userId, userType) =>
    apiClient.patch(`/users/${userId}/role/`, { user_type: userType }),
  setUserActiveStatus: (userId, isActive) =>
    apiClient.patch(`/users/${userId}/status/`, { is_active: isActive }),

  getTicketQueue: (params = {}) => apiClient.get('/tickets/queue/', { params }),
  assignTicket: (ticketId, { assignee, message }) =>
    apiClient.post(`/tickets/${ticketId}/assign/`, { assignee, message }),
};
