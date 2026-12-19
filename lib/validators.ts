import {
  CATEGORIES,
  Category,
  DIVISIONS,
  Division,
  PR_STATUSES,
  PRStatus,
} from './types';

export function cleanText(value: unknown, maxLen = 250): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function isValidDivision(value: unknown): value is Division {
  return (
    typeof value === 'string' &&
    (DIVISIONS as readonly string[]).includes(value)
  );
}

export function isValidCategory(value: unknown): value is Category {
  return (
    typeof value === 'string' &&
    (CATEGORIES as readonly string[]).includes(value)
  );
}

export function isValidPRStatus(value: unknown): value is PRStatus {
  return (
    typeof value === 'string' &&
    (PR_STATUSES as readonly string[]).includes(value)
  );
}

export function isValidId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length >= 1 &&
    value.length <= 100 &&
    /^[a-zA-Z0-9_-]+$/.test(value)
  );
}

export function toSafeInt(
  value: unknown,
  min = 0,
  max = 100_000_000_000
): number | null {
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  const rounded = Math.round(num);
  if (rounded < min || rounded > max) return null;
  return rounded;
}
