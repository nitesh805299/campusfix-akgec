import apiClient from './apiClient';

/**
 * Management / Technician Portal API Service
 * Aligned with friend's Postman Collection (/tickets/queue/, /tickets/:id/status/, /tickets/:id/attachments/)
 */
export const managementService = {
  getAssignedQueue: (params = {}) => apiClient.get('/tickets/queue/', { params }),
  updateTicketStatus: (ticketId, { status, message }) =>
    apiClient.patch(`/tickets/${ticketId}/status/`, { status, message }),
  uploadCompletionPhoto: (ticketId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(`/tickets/${ticketId}/attachments/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
