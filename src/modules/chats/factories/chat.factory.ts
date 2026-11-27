import { HttpError } from '../../../middlewares/error-handler';
import { ChatType } from '../../shared/enums/chat-type.enum';
import type { ChatCreationStrategy } from '../strategies/chat-creation.strategy';
import { DirectChatStrategy } from '../strategies/direct-chat.strategy';
import { GroupChatStrategy } from '../strategies/group-chat.strategy';

/** Picks direct vs group creation strategy from chat type. */
export class ChatFactory {
  private readonly strategies: Map<ChatType, ChatCreationStrategy>;

  constructor(
    directChatStrategy: DirectChatStrategy,
    groupChatStrategy: GroupChatStrategy,
  ) {
    this.strategies = new Map<ChatType, ChatCreationStrategy>([
      [ChatType.DIRECT, directChatStrategy],
      [ChatType.GROUP, groupChatStrategy],
    ]);
  }

  get(type: ChatType): ChatCreationStrategy {
    const strategy = this.strategies.get(type);
    if (!strategy) {
      throw new HttpError(400, `Unsupported chat type: ${type}`);
    }

    return strategy;
  }
}
