import { z } from 'zod';
import { parseDto } from '../../shared/utils/validation';

export const updateLastSeenSchema = z.object({
  userId: z.string().uuid(),
  messageId: z.string().uuid(),
});

export type UpdateLastSeenDto = z.infer<typeof updateLastSeenSchema>;

export function parseUpdateLastSeenDto(body: unknown): UpdateLastSeenDto {
  return parseDto(updateLastSeenSchema, body);
}
