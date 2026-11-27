import {
  requireBodyObject,
  requireNonEmptyString,
} from '../../shared/utils/validation';

export interface MarkReadDto {
  userId: string;
}

export function parseMarkReadDto(body: unknown): MarkReadDto {
  const record = requireBodyObject(body);

  return {
    userId: requireNonEmptyString(record, 'userId'),
  };
}
