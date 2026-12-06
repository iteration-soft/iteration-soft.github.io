import type { BillingCycle } from '../data/products';

const GMAIL_REGEX = /^[a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9])?@(?:gmail|googlemail)\.com$/;
const TELEGRAM_HANDLE_REGEX = /^@?[a-zA-Z0-9_]{4,32}$/;
const TX_ID_REGEX = /^[a-zA-Z0-9_-]{10,128}$/;
const WALLET_ADDRESS_REGEX = /^[a-zA-Z0-9]{20,96}$/;

export function normalizeGmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidGmail(email: string): boolean {
  const normalized = normalizeGmail(email);
  if (!normalized || normalized.includes('..')) {
    return false;
  }
  return GMAIL_REGEX.test(normalized);
}

export interface RegistrationInput {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  telegramHandle?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateRegistration(input: RegistrationInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.fullName.trim().length < 2) {
    errors.fullName = 'Enter your full name (at least 2 characters).';
  }

  if (!isValidGmail(input.email)) {
    errors.email = 'Please register using a valid Gmail address (@gmail.com).';
  }

  if (input.password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  } else if (!/[a-zA-Z]/.test(input.password) || !/[0-9]/.test(input.password)) {
    errors.password = 'Password must include at least one letter and one number.';
  }

  if (input.confirmPassword !== input.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  const trimmedTg = (input.telegramHandle ?? '').trim();
  if (trimmedTg && !TELEGRAM_HANDLE_REGEX.test(trimmedTg)) {
    errors.telegramHandle = 'Telegram handle must be 4–32 letters, numbers, or underscores.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateLogin(input: { email: string; password: string }): ValidationResult {
  const errors: Record<string, string> = {};

  if (!isValidGmail(input.email)) {
    errors.email = 'Enter the Gmail address associated with your account.';
  }

  if (!input.password || input.password.length < 1) {
    errors.password = 'Enter your account password.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface PaymentProofInput {
  hasScreenshot: boolean;
  txId: string;
  senderAddress: string;
}

export interface PaymentProofValidationResult {
  valid: boolean;
  providedCount: number;
  error?: string;
  fieldErrors: Record<string, string>;
}

export function validatePaymentProof(input: PaymentProofInput): PaymentProofValidationResult {
  const tx = input.txId.trim();
  const sender = input.senderAddress.trim();
  const fieldErrors: Record<string, string> = {};

  let providedCount = 0;
  if (input.hasScreenshot) providedCount += 1;
  if (tx.length > 0) providedCount += 1;
  if (sender.length > 0) providedCount += 1;

  if (providedCount === 0) {
    return {
      valid: false,
      providedCount: 0,
      error: 'Upload a payment screenshot, enter a transaction ID, or provide your sender wallet address (at least one is required).',
      fieldErrors,
    };
  }

  if (tx.length > 0 && !TX_ID_REGEX.test(tx)) {
    fieldErrors.txId = 'Transaction ID must be 10–128 alphanumeric characters without spaces.';
  }

  if (sender.length > 0 && !WALLET_ADDRESS_REGEX.test(sender)) {
    fieldErrors.senderAddress = 'Sender wallet address must be 20–96 alphanumeric characters.';
  }

  const hasFieldErrors = Object.keys(fieldErrors).length > 0;
  return {
    valid: !hasFieldErrors,
    providedCount,
    error: hasFieldErrors ? 'Review the highlighted verification fields below.' : undefined,
    fieldErrors,
  };
}

export interface PlanPricingSummary {
  totalUsdt: number;
  monthlyEquivalentUsdt: number;
  savingsUsdt: number;
}

export function calculatePlanPrice(monthlyUsdt: number, cycle: BillingCycle): PlanPricingSummary {
  if (cycle === 'monthly') {
    return {
      totalUsdt: monthlyUsdt,
      monthlyEquivalentUsdt: monthlyUsdt,
      savingsUsdt: 0,
    };
  }

  const fullYear = monthlyUsdt * 12;
  const discountedTotal = Math.round(fullYear * 0.8);
  const monthlyEquivalent = Math.round((discountedTotal / 12) * 100) / 100;
  return {
    totalUsdt: discountedTotal,
    monthlyEquivalentUsdt: monthlyEquivalent,
    savingsUsdt: fullYear - discountedTotal,
  };
}

export function getRemainingVerificationMs(
  deadlineIso: string,
  nowMs: number = Date.now(),
): number {
  const deadlineMs = Date.parse(deadlineIso);
  if (Number.isNaN(deadlineMs)) {
    return 0;
  }
  return Math.max(0, deadlineMs - nowMs);
}

export function formatCountdown(remainingMs: number): string {
  const clampedSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const minutes = Math.floor(clampedSeconds / 60);
  const seconds = clampedSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
