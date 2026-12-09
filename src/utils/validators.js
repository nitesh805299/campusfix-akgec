import { COLLEGE_CONFIG } from '@/config/college';

const ALLOWED_DOMAIN = COLLEGE_CONFIG.allowedEmailDomain; // 'akgec.ac.in'

/**
 * Normalizes an email address by trimming surrounding whitespace and converting to lowercase.
 */
export function normalizeEmail(rawEmail = '') {
  return String(rawEmail).trim().toLowerCase();
}

/**
 * Strictly validates that an email belongs to @akgec.ac.in.
 * Rejects personal domains (gmail.com, yahoo.com, outlook.com, etc.) and subdomains.
 */
export function validateCollegeEmail(rawEmail) {
  const email = normalizeEmail(rawEmail);

  if (!email) {
    return {
      valid: false,
      normalized: email,
      error: 'College email address is required.',
    };
  }

  const basicEmailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
  if (!basicEmailRegex.test(email)) {
    return {
      valid: false,
      normalized: email,
      error: 'Enter a valid college email address (e.g., student@akgec.ac.in).',
    };
  }

  const parts = email.split('@');
  if (parts.length !== 2 || !parts[0]) {
    return {
      valid: false,
      normalized: email,
      error: 'Enter a valid email address.',
    };
  }

  const [, domain] = parts;
  const expectedSuffix = `@${ALLOWED_DOMAIN}`;

  if (!email.endsWith(expectedSuffix) || domain !== ALLOWED_DOMAIN) {
    return {
      valid: false,
      normalized: email,
      error: `Only official @${ALLOWED_DOMAIN} college emails are permitted. Personal accounts (e.g. @${domain}) are rejected.`,
    };
  }

  return {
    valid: true,
    normalized: email,
    error: '',
  };
}

/**
 * Evaluates password strength for student signup & password reset.
 */
export function evaluatePasswordStrength(password = '') {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const score = Object.values(checks).filter(Boolean).length;
  let label = 'Weak';
  if (score >= 5) label = 'Strong';
  else if (score >= 3) label = 'Moderate';

  return { checks, score, label };
}

export function validateLoginForm({ email, password }) {
  const errors = {};
  const emailCheck = validateCollegeEmail(email);

  if (!emailCheck.valid) {
    errors.email = emailCheck.error;
  }

  if (!password || !password.trim()) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalizedEmail: emailCheck.normalized,
  };
}

export function validateSignupForm(values) {
  const errors = {};

  if (!values.fullName || values.fullName.trim().length < 3) {
    errors.fullName = 'Please enter your full name (at least 3 characters).';
  }

  const emailCheck = validateCollegeEmail(values.email);
  if (!emailCheck.valid) {
    errors.email = emailCheck.error;
  }

  const uniRoll = String(values.universityRollNo || '').trim();
  if (!uniRoll) {
    errors.universityRollNo = 'University Roll Number is required.';
  } else if (!/^[A-Za-z0-9]{6,20}$/.test(uniRoll)) {
    errors.universityRollNo = 'Enter a valid AKTU University Roll Number (6–20 alphanumeric digits).';
  }

  const stuRoll = String(values.studentRollNo || '').trim();
  if (!stuRoll) {
    errors.studentRollNo = 'College Student Roll Number / ID is required.';
  } else if (!/^[A-Za-z0-9-]{4,20}$/.test(stuRoll)) {
    errors.studentRollNo = 'Enter a valid AKGEC Student Roll Number.';
  }

  if (!values.department) {
    errors.department = 'Please select your department.';
  }

  if (!values.currentYear) {
    errors.currentYear = 'Please select your current year.';
  }

  if (!values.currentSemester) {
    errors.currentSemester = 'Please select your current semester.';
  }

  const strength = evaluatePasswordStrength(values.password);
  if (!values.password) {
    errors.password = 'Password is required.';
  } else if (strength.score < 4) {
    errors.password =
      'Use at least 8 characters with uppercase, lowercase, number, and special character.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalizedEmail: emailCheck.normalized,
  };
}

export function validateForgotPasswordEmail(email) {
  const emailCheck = validateCollegeEmail(email);
  return {
    isValid: emailCheck.valid,
    error: emailCheck.error,
    normalizedEmail: emailCheck.normalized,
  };
}
