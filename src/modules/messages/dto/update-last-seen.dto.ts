import {
  requireBodyObject,
  requireNonEmptyString,
} from '../../shared/utils/validation';

export interface UpdateLastSeenDto {
  userId: string;
  messageId: string;
}

export function parseUpdateLastSeenDto(body: unknown): UpdateLastSeenDto {
  const record = requireBodyObject(body);

  return {
    userId: requireNonEmptyString(record, 'userId'),
    messageId: requireNonEmptyString(record, 'messageId'),
  };
}
