import { z } from 'zod';
import { parseDto } from '../../shared/utils/validation';

export const sendMessageSchema = z.object({
  senderId: z.string().uuid(),
  text: z.string().trim().min(1).max(4000),
});

export type SendMessageDto = z.infer<typeof sendMessageSchema>;

export function parseSendMessageDto(body: unknown): SendMessageDto {
  return parseDto(sendMessageSchema, body);
}
