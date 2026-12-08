export interface GmailValidationResult {
  valid: boolean;
  normalized: string;
  error?: string;
}

export interface AppLockRuleStatus {
  hasLetter: boolean;
  hasNumber: boolean;
  hasSpecialChar: boolean;
  noSpaces: boolean;
  recommendedLength: boolean;
}

export interface AppLockValidationResult {
  valid: boolean;
  rules: AppLockRuleStatus;
  strengthLabel: 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  strengthScore: number; // 0 to 4
  error?: string;
}

const GENERAL_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_GMAIL_DOMAINS = new Set(['gmail.com', 'googlemail.com']);

/**
 * Validates that the provided email is properly formatted and belongs to Gmail.
 */
export function validateGmailAddress(rawEmail: string): GmailValidationResult {
  const normalized = rawEmail.trim().toLowerCase();

  if (!normalized) {
    return {
      valid: false,
      normalized,
      error: 'Please enter your Gmail address.',
    };
  }

  if (!GENERAL_EMAIL_REGEX.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: 'Please enter a valid email address (for example, name@gmail.com).',
    };
  }

  const [localPart, domain] = normalized.split('@');
  if (!localPart || localPart.length < 1 || !ALLOWED_GMAIL_DOMAINS.has(domain)) {
    return {
      valid: false,
      normalized,
      error: 'Only Gmail accounts (@gmail.com or @googlemail.com) are supported.',
    };
  }

  return {
    valid: true,
    normalized,
  };
}

export interface EmailValidationResult {
  valid: boolean;
  normalized: string;
  error?: string;
}

/**
 * Validates any standard email address for app email/password accounts and password reset.
 */
export function validateEmailAddress(rawEmail: string): EmailValidationResult {
  const normalized = rawEmail.trim().toLowerCase();

  if (!normalized) {
    return {
      valid: false,
      normalized,
      error: 'Please enter an email address.',
    };
  }

  if (normalized.length > 254 || !GENERAL_EMAIL_REGEX.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: 'Please enter a valid email address (for example, name@example.com).',
    };
  }

  return {
    valid: true,
    normalized,
  };
}

/**
 * Validates contact form fields on client and server consistently.
 */
export function validateContactForm(input: {
  name: string;
  subject: string;
  message: string;
}): { valid: boolean; error?: string } {
  const name = input.name.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (name.length < 2 || name.length > 100) {
    return { valid: false, error: 'Please enter your name (2–100 characters).' };
  }
  if (subject.length < 3 || subject.length > 140) {
    return { valid: false, error: 'Please enter a subject (3–140 characters).' };
  }
  if (message.length < 10 || message.length > 2000) {
    return { valid: false, error: 'Please enter a message (10–2000 characters).' };
  }
  return { valid: true };
}

/**
 * Validates login or registration password input.
 */
export function validateAccountPassword(
  password: string,
  mode: 'signin' | 'signup'
): { valid: boolean; error?: string } {
  if (!password) {
    return {
      valid: false,
      error: 'Please enter your password.',
    };
  }

  if (mode === 'signup' && password.length < 6) {
    return {
      valid: false,
      error: 'Account password must be at least 6 characters long.',
    };
  }

  return { valid: true };
}

/**
 * Validates the mandatory App Lock Password against all security criteria:
 * - At least one uppercase or lowercase letter
 * - At least one number
 * - At least one special character (such as @, #, $, or !)
 */
export function validateAppLockPassword(password: string): AppLockValidationResult {
  const hasLetter = /[A-Za-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[^A-Za-z0-9\s]/.test(password);
  const noSpaces = password.length > 0 && !/\s/.test(password);
  const recommendedLength = password.length >= 6;

  const rules: AppLockRuleStatus = {
    hasLetter,
    hasNumber,
    hasSpecialChar,
    noSpaces,
    recommendedLength,
  };

  let score = 0;
  if (hasLetter) score += 1;
  if (hasNumber) score += 1;
  if (hasSpecialChar) score += 1;
  if (password.length >= 8 && /[A-Z]/.test(password) && /[a-z]/.test(password)) {
    score += 1;
  }

  let strengthLabel: AppLockValidationResult['strengthLabel'] = 'Weak';
  if (score === 2) strengthLabel = 'Fair';
  if (score === 3) strengthLabel = 'Strong';
  if (score >= 4) strengthLabel = 'Very Strong';

  if (!password) {
    return {
      valid: false,
      rules,
      strengthLabel: 'Weak',
      strengthScore: 0,
      error: 'Please enter an App Lock password.',
    };
  }

  if (!noSpaces) {
    return {
      valid: false,
      rules,
      strengthLabel,
      strengthScore: score,
      error: 'App Lock password cannot contain spaces.',
    };
  }

  const missing: string[] = [];
  if (!hasLetter) missing.push('at least one uppercase or lowercase letter');
  if (!hasNumber) missing.push('at least one number');
  if (!hasSpecialChar) missing.push('at least one special character (e.g. @, #, $, !)');

  if (missing.length > 0) {
    return {
      valid: false,
      rules,
      strengthLabel,
      strengthScore: score,
      error: `Password must include ${missing.join(', ')}.`,
    };
  }

  return {
    valid: true,
    rules,
    strengthLabel,
    strengthScore: score,
  };
}
