import { sendJson } from '../../middlewares/error-handler';
import type { RequestContext } from '../shared/types/http';
import { parseCreateChatDto } from './dto/create-chat.dto';
import { ChatService } from './chat.service';

export class ChatController {
  constructor(private readonly chats: ChatService) {}

  create = async (ctx: RequestContext): Promise<void> => {
    const dto = parseCreateChatDto(ctx.body);
    const result = await this.chats.create(dto);
    sendJson(ctx.res, 200, result);
  };

  findAllByUserId = async (ctx: RequestContext): Promise<void> => {
    const chats = await this.chats.findAllByUserId(ctx.params.userId);

    sendJson(ctx.res, 200, {
      chats: chats.map((chat) => ({
        chatId: chat.id,
        type: chat.type,
        name: chat.name,
        memberIds: chat.memberIds,
        createdAt: chat.createdAt.toISOString(),
        updatedAt: chat.updatedAt.toISOString(),
      })),
    });
  };
}
