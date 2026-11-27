import { z } from 'zod';
import { parseDto } from '../../shared/utils/validation';

export const markReadSchema = z.object({
  userId: z.string().uuid(),
});

export type MarkReadDto = z.infer<typeof markReadSchema>;

export function parseMarkReadDto(body: unknown): MarkReadDto {
  return parseDto(markReadSchema, body);
}
