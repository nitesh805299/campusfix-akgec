import httpClient from '../httpClient';
import { API_ENDPOINTS } from '../endpoints';

export const ticketsApi = {
  async createTicket({ title, description, category, location }) {
    const { data } = await httpClient.post(API_ENDPOINTS.TICKETS.CREATE, {
      title,
      description,
      category,
      location,
    });
    return data;
  },

  async getMyTickets(params = {}) {
    const { data } = await httpClient.get(API_ENDPOINTS.TICKETS.MY, { params });
    return Array.isArray(data) ? data : data?.results || [];
  },

  async getQueue(params = {}) {
    const { data } = await httpClient.get(API_ENDPOINTS.TICKETS.QUEUE, { params });
    return data; // PaginatedTicketListList: { count, next, previous, results }
  },

  async getCommonAreaTickets(params = {}) {
    const { data } = await httpClient.get(API_ENDPOINTS.TICKETS.COMMON_AREA, { params });
    return data; // PaginatedCommonAreaTicketList: { count, next, previous, results }
  },

  async getAssignees(params = {}) {
    const { data } = await httpClient.get(API_ENDPOINTS.TICKETS.ASSIGNEES, { params });
    return Array.isArray(data) ? data : data?.results || [];
  },

  async checkDuplicates({ title, category, location }) {
    const { data } = await httpClient.post(API_ENDPOINTS.TICKETS.CHECK_DUPLICATES, {
      title,
      category,
      location,
    });
    return data; // { has_possible_duplicates, possible_duplicate_count, message }
  },

  async getTicketDetail(id) {
    const { data } = await httpClient.get(API_ENDPOINTS.TICKETS.DETAIL(id));
    return data; // TicketDetail with activities
  },

  async assignTicket(id, { assignee, message = '' }) {
    const { data } = await httpClient.post(API_ENDPOINTS.TICKETS.ASSIGN(id), {
      assignee,
      ...(message ? { message } : {}),
    });
    return data; // TicketDetail
  },

  async updateStatus(id, { status, message = '' }) {
    const { data } = await httpClient.patch(API_ENDPOINTS.TICKETS.STATUS(id), {
      status,
      ...(message ? { message } : {}),
    });
    return data; // TicketDetail
  },

  async triageTicket(id, payload) {
    const { data } = await httpClient.patch(API_ENDPOINTS.TICKETS.TRIAGE(id), payload);
    return data; // TicketDetail
  },

  async getComments(id, params = {}) {
    const { data } = await httpClient.get(API_ENDPOINTS.TICKETS.COMMENTS(id), { params });
    return Array.isArray(data) ? data : data?.results || [];
  },

  async addComment(id, { message, visibility = 'PUBLIC' }) {
    const { data } = await httpClient.post(API_ENDPOINTS.TICKETS.COMMENTS(id), {
      message,
      visibility,
    });
    return data; // TicketActivity
  },

  async getFeedback(id) {
    const { data } = await httpClient.get(API_ENDPOINTS.TICKETS.FEEDBACK(id));
    return data;
  },

  async submitFeedback(id, { rating, comment = '' }) {
    const { data } = await httpClient.post(API_ENDPOINTS.TICKETS.FEEDBACK(id), {
      rating: Number(rating),
      ...(comment ? { comment } : {}),
    });
    return data;
  },

  async getEscalations(id) {
    const { data } = await httpClient.get(API_ENDPOINTS.TICKETS.ESCALATE(id));
    return Array.isArray(data) ? data : data?.results || [];
  },

  async escalateTicket(id, reason) {
    const { data } = await httpClient.post(API_ENDPOINTS.TICKETS.ESCALATE(id), { reason });
    return data;
  },

  async getUpvote(id) {
    const { data } = await httpClient.get(API_ENDPOINTS.TICKETS.UPVOTE(id));
    return data;
  },

  async upvoteTicket(id) {
    const { data } = await httpClient.post(API_ENDPOINTS.TICKETS.UPVOTE(id));
    return data; // { ticket, upvote_count, has_upvoted }
  },

  async removeUpvote(id) {
    const { data } = await httpClient.delete(API_ENDPOINTS.TICKETS.UPVOTE(id));
    return data;
  },

  async listAttachments(id, params = {}) {
    const { data } = await httpClient.get(API_ENDPOINTS.TICKETS.ATTACHMENTS(id), { params });
    return Array.isArray(data) ? data : data?.results || [];
  },

  async uploadAttachment(id, file, visibility = 'PUBLIC', onUploadProgress) {
    const formData = new FormData();
    formData.append('file', file);
    if (visibility) {
      formData.append('visibility', visibility);
    }
    const { data } = await httpClient.post(API_ENDPOINTS.TICKETS.ATTACHMENTS(id), formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 60000,
      onUploadProgress,
    });
    return data;
  },

  async downloadAttachment(attachmentId) {
    const response = await httpClient.get(API_ENDPOINTS.TICKETS.ATTACHMENT_DOWNLOAD(attachmentId), {
      responseType: 'blob',
    });
    return response.data; // Blob
  },

  async deleteAttachment(attachmentId) {
    await httpClient.delete(API_ENDPOINTS.TICKETS.ATTACHMENT_DELETE(attachmentId));
  },
};
