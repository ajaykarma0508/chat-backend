import { z } from 'zod';
import { ChatType } from '../../shared/enums/chat-type.enum';
import { parseDto } from '../../shared/utils/validation';

export const createChatSchema = z
  .object({
    type: z.enum([ChatType.DIRECT, ChatType.GROUP]),
    memberIds: z.array(z.string().uuid()).min(2),
    name: z.string().trim().min(1).max(120).optional(),
  })
  .superRefine((data, ctx) => {
    const uniqueIds = new Set(data.memberIds);
    if (uniqueIds.size !== data.memberIds.length) {
      ctx.addIssue({
        code: 'custom',
        message: 'memberIds must be unique',
        path: ['memberIds'],
      });
    }

    if (data.type === ChatType.DIRECT && data.memberIds.length !== 2) {
      ctx.addIssue({
        code: 'custom',
        message: 'Direct chat requires exactly 2 members',
        path: ['memberIds'],
      });
    }

    if (data.type === ChatType.GROUP && data.memberIds.length < 3) {
      ctx.addIssue({
        code: 'custom',
        message: 'Group chat requires at least 3 members',
        path: ['memberIds'],
      });
    }

    if (data.type === ChatType.GROUP && !data.name) {
      ctx.addIssue({
        code: 'custom',
        message: 'Group chat requires a name',
        path: ['name'],
      });
    }
  });

export type CreateChatDto = z.infer<typeof createChatSchema>;

export function parseCreateChatDto(body: unknown): CreateChatDto {
  return parseDto(createChatSchema, body);
}
