import {
  requireBodyObject,
  requireNonEmptyString,
} from '../../shared/utils/validation';

export interface CreateChatDto {
  userAId: string;
  userBId: string;
}

export function parseCreateChatDto(body: unknown): CreateChatDto {
  const record = requireBodyObject(body);

  return {
    userAId: requireNonEmptyString(record, 'userAId'),
    userBId: requireNonEmptyString(record, 'userBId'),
  };
}
