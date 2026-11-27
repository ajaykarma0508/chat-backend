import {
  requireBodyObject,
  requireNonEmptyString,
} from '../../shared/utils/validation';

export interface SendMessageDto {
  senderId: string;
  text: string;
}

export function parseSendMessageDto(body: unknown): SendMessageDto {
  const record = requireBodyObject(body);

  return {
    senderId: requireNonEmptyString(record, 'senderId'),
    text: requireNonEmptyString(record, 'text'),
  };
}
