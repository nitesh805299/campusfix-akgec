/**
 * Backend-Aligned Input Validators
 * Matches Django DRF /auth/register/ and /auth/login/ requirements:
 * - employee_student_id: trimmed & uppercased, required
 * - full_name: required, max 150 chars
 * - phone: optional, max 15 chars
 * - password: min 8 chars (plus Django AUTH_PASSWORD_VALIDATORS on server)
 */

export function normalizeMemberId(rawId = '') {
  return String(rawId).trim().toUpperCase();
}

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

export function validateMemberId(rawId) {
  const normalized = normalizeMemberId(rawId);
  if (!normalized) {
    return {
      valid: false,
      normalized,
      error: 'Student / Employee ID is required.',
    };
  }
  if (normalized.length < 3 || normalized.length > 50 || /\s/.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: 'Enter a valid Student / Employee ID without spaces (e.g. AKGEC12345).',
    };
  }
  return { valid: true, normalized, error: '' };
}

export function validateLoginForm({ employeeStudentId, password }) {
  const errors = {};
  const idCheck = validateMemberId(employeeStudentId);
  if (!idCheck.valid) {
    errors.employeeStudentId = idCheck.error;
  }

  if (!password || !String(password).trim()) {
    errors.password = 'Password is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalizedId: idCheck.normalized,
  };
}

export function validateSignupForm(values) {
  const errors = {};

  const fullName = String(values.fullName || '').trim();
  if (!fullName || fullName.length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  } else if (fullName.length > 150) {
    errors.fullName = 'Full name cannot exceed 150 characters.';
  }

  const idCheck = validateMemberId(values.employeeStudentId);
  if (!idCheck.valid) {
    errors.employeeStudentId = idCheck.error;
  }

  const phone = String(values.phone || '').trim();
  if (phone && (phone.length > 15 || !/^[+\d\s()-]{7,15}$/.test(phone))) {
    errors.phone = 'Enter a valid phone number (up to 15 digits).';
  }

  if (!values.password) {
    errors.password = 'Password is required.';
  } else if (values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters (Django security rule).';
  } else if (/^\d+$/.test(values.password)) {
    errors.password = 'Password cannot be entirely numeric.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalizedId: idCheck.normalized,
  };
}
