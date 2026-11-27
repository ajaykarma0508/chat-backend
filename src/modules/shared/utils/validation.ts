import { z } from 'zod';
import { HttpError } from '../../../middlewares/error-handler';

export function parseDto<T>(schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new HttpError(400, z.prettifyError(result.error));
  }

  return result.data;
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
