import { z } from 'zod';
import { parseDto } from '../../shared/utils/validation';

export const createUserSchema = z.object({
  displayName: z.string().trim().min(1).max(120),
});

export type CreateUserDto = z.infer<typeof createUserSchema>;

export function parseCreateUserDto(body: unknown): CreateUserDto {
  return parseDto(createUserSchema, body);
}
