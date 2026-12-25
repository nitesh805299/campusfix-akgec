/**
 * CampusFix Configuration (Aligned with Live Django Backend Specification)
 * Single-college deployment for Ajay Kumar Garg Engineering College (AKGEC), Ghaziabad.
 */
export const COLLEGE_CONFIG = {
  name: import.meta.env.VITE_COLLEGE_NAME || 'Ajay Kumar Garg Engineering College (AKGEC)',
  shortName: 'AKGEC',
  city: import.meta.env.VITE_COLLEGE_CITY || 'Ghaziabad, India',
  address: '27th Km Milestone, Delhi-Meerut Expressway, Adhyatmik Nagar, Ghaziabad - 201015',
  officialWebsite: 'https://www.akgec.ac.in/',
  enablePreviewFallback: import.meta.env.VITE_ENABLE_API_PREVIEW_FALLBACK !== 'false',
};

export const ROLES = {
  STUDENT: 'student',
  FACULTY: 'faculty',
  STAFF: 'staff',
  TECHNICIAN: 'technician',
  COORDINATOR: 'coordinator',
  ADMIN: 'admin',
};

/**
 * Maps backend `user_type` enum ('STUDENT', 'FACULTY', 'STAFF', 'TECHNICIAN',
 * 'DEPARTMENT_COORDINATOR', 'CAMPUS_ADMIN') into normalized frontend portal roles.
 */
export function mapBackendUserTypeToRole(userType = 'STUDENT', isSuperuser = false) {
  if (isSuperuser) return ROLES.ADMIN;
  const upper = String(userType || 'STUDENT').toUpperCase();
  switch (upper) {
    case 'CAMPUS_ADMIN':
    case 'SUPERUSER':
    case 'ADMIN':
      return ROLES.ADMIN;
    case 'DEPARTMENT_COORDINATOR':
    case 'COORDINATOR':
      return ROLES.COORDINATOR;
    case 'TECHNICIAN':
      return ROLES.TECHNICIAN;
    case 'STAFF':
    case 'MANAGEMENT':
      return ROLES.STAFF;
    case 'FACULTY':
      return ROLES.FACULTY;
    case 'STUDENT':
    default:
      return ROLES.STUDENT;
  }
}

export function getRoleBasePath(role) {
  switch (role) {
    case ROLES.ADMIN:
      return '/admin';
    case ROLES.COORDINATOR:
      return '/coordinator';
    case ROLES.TECHNICIAN:
      return '/technician';
    case ROLES.STAFF:
      return '/staff';
    case ROLES.FACULTY:
      return '/faculty';
    case ROLES.STUDENT:
    default:
      return '/student';
  }
}
