import { sendJson } from '../../../middlewares/error-handler';
import type { RequestContext } from '../../shared/types/http';
import {
  requireBodyObject,
  requireNonEmptyString,
} from '../../shared/utils/validation';
import { UserService } from '../services/user.service';
import { ChatService } from '../../chats/services/chat.service';

export class UserController {
  constructor(
    private readonly users = new UserService(),
    private readonly chats = new ChatService(),
  ) {}

  createUser = async (ctx: RequestContext): Promise<void> => {
    const body = requireBodyObject(ctx.body);
    const displayName = requireNonEmptyString(body, 'displayName');
    const user = await this.users.createUser(displayName);

    sendJson(ctx.res, 201, {
      id: user.id,
      displayName: user.displayName,
      createdAt: user.createdAt.toISOString(),
    });
  };

  listChats = async (ctx: RequestContext): Promise<void> => {
    const chats = await this.chats.listUserChats(ctx.params.userId);

    sendJson(ctx.res, 200, {
      chats: chats.map((chat) => ({
        chatId: chat.id,
        type: chat.type,
        memberIds: chat.memberIds,
        createdAt: chat.createdAt.toISOString(),
        updatedAt: chat.updatedAt.toISOString(),
      })),
    });
  };
}
