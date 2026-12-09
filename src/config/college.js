/**
 * Single-College Configuration for Ajay Kumar Garg Engineering College (AKGEC)
 * Do NOT extend this file for multi-college tenancy.
 */
export const COLLEGE_CONFIG = {
  name: import.meta.env.VITE_COLLEGE_NAME || 'Ajay Kumar Garg Engineering College (AKGEC)',
  shortName: 'AKGEC',
  city: import.meta.env.VITE_COLLEGE_CITY || 'Ghaziabad, India',
  address: '27th Km Milestone, Delhi-Meerut Expressway, Adhyatmik Nagar, Ghaziabad - 201015',
  allowedEmailDomain: (import.meta.env.VITE_ALLOWED_EMAIL_DOMAIN || 'akgec.ac.in').toLowerCase(),
  officialWebsite: 'https://www.akgec.ac.in/',
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
  googleHostedDomain: 'akgec.ac.in',
  enablePreviewFallback: import.meta.env.VITE_ENABLE_API_PREVIEW_FALLBACK !== 'false',
};

export const AKGEC_DEPARTMENTS = [
  'Computer Science & Engineering (CSE)',
  'CSE (Artificial Intelligence & Machine Learning)',
  'CSE (Data Science)',
  'Computer Science (CS)',
  'Computer Science & Information Technology (CSIT)',
  'Information Technology (IT)',
  'Electronics & Communication Engineering (ECE)',
  'Electrical & Electronics Engineering (EN)',
  'Mechanical Engineering (ME)',
  'Civil Engineering (CE)',
  'Master of Computer Applications (MCA)',
  'Master of Technology (M.Tech)',
];

export const ACADEMIC_YEARS = [
  { value: '1', label: '1st Year' },
  { value: '2', label: '2nd Year' },
  { value: '3', label: '3rd Year' },
  { value: '4', label: '4th Year' },
];

export const SEMESTERS_BY_YEAR = {
  '1': ['1st Semester', '2nd Semester'],
  '2': ['3rd Semester', '4th Semester'],
  '3': ['5th Semester', '6th Semester'],
  '4': ['7th Semester', '8th Semester'],
};

export const ROLES = {
  STUDENT: 'student',
  ADMIN: 'admin',
  MANAGEMENT: 'management',
};
