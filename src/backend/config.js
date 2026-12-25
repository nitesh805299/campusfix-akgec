/**
 * CampusFix Backend Configuration & Domain Enums
 * Matches live OpenAPI 3.0.3 schema at https://campusfix-14vy.onrender.com/api/docs/
 */
const rawBaseUrl =
  import.meta.env.VITE_API_BASE_URL || 'https://campusfix-14vy.onrender.com/api/v1';

export const BACKEND_CONFIG = {
  apiBaseUrl: rawBaseUrl.replace(/\/+$/, ''),
  healthUrl:
    import.meta.env.VITE_API_HEALTH_URL || 'https://campusfix-14vy.onrender.com/api/health/',
  docsUrl:
    import.meta.env.VITE_API_DOCS_URL || 'https://campusfix-14vy.onrender.com/api/docs/',
  enablePreviewFallback: import.meta.env.VITE_ENABLE_API_PREVIEW_FALLBACK !== 'false',
};

export const USER_TYPES = {
  STUDENT: 'STUDENT',
  FACULTY: 'FACULTY',
  STAFF: 'STAFF',
  TECHNICIAN: 'TECHNICIAN',
  DEPARTMENT_COORDINATOR: 'DEPARTMENT_COORDINATOR',
  CAMPUS_ADMIN: 'CAMPUS_ADMIN',
};

export const TICKET_STATUSES = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'ASSIGNED',
  'IN_PROGRESS',
  'ON_HOLD',
  'RESOLVED',
  'CLOSED',
  'REOPENED',
];

export const PRIORITIES = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];

export const VISIBILITY_OPTIONS = ['PUBLIC', 'INTERNAL'];

export const ATTACHMENT_RULES = {
  allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.pdf'],
  allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
  maxFileSizeMB: 5,
  maxFileSizeBytes: 5 * 1024 * 1024,
  maxFilesPerTicket: 5,
};
