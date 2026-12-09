import apiClient from './apiClient';

/**
 * Ticket / Complaint API Service
 * Aligned with friend's Postman Collection (/tickets/*)
 */
export const complaintService = {
  createTicket: ({ title, description, category, location }) =>
    apiClient.post('/tickets/', { title, description, category, location }),

  getMyTickets: () => apiClient.get('/tickets/my/'),

  getTicketDetails: (ticketId) => apiClient.get(`/tickets/${ticketId}/`),

  checkDuplicateTickets: ({ title, category, location }) =>
    apiClient.post('/tickets/check-duplicates/', { title, category, location }),

  uploadAttachment: (ticketId, file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(`/tickets/${ticketId}/attachments/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000, // Allow large video/file uploads up to 100MB
      onUploadProgress,
    });
  },

  downloadAttachment: (attachmentId) =>
    apiClient.get(`/tickets/attachments/${attachmentId}/download/`, {
      responseType: 'blob',
    }),
};
