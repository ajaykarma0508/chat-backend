import { HttpError } from '../../../middlewares/error-handler';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function requireBodyObject(body: unknown): Record<string, unknown> {
  if (!isRecord(body)) {
    throw new HttpError(400, 'Request body must be a JSON object');
  }

  return body;
}

export function requireNonEmptyString(
  body: Record<string, unknown>,
  field: string,
): string {
  const value = body[field];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new HttpError(400, `${field} is required and must be a non-empty string`);
  }

  return value.trim();
}

export function optionalPositiveInt(
  value: string | null,
  field: string,
  fallback: number,
  max: number,
): number {
  if (value === null || value === '') {
    return fallback;
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new HttpError(400, `${field} must be a positive integer`);
  }

  return Math.min(parsed, max);
}
