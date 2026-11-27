import { HttpError } from '../../../middlewares/error-handler';
import { ChatRepository } from '../repositories/chat.repository';
import type { ChatCreationStrategy } from './chat-creation.strategy';

export function buildDirectPairKey(userAId: string, userBId: string): string {
  return [userAId, userBId].sort().join(':');
}

export class DirectChatStrategy implements ChatCreationStrategy {
  readonly type = 'direct';

  constructor(private readonly chats = new ChatRepository()) {}

  async createOrGet(userIds: string[]) {
    if (userIds.length !== 2) {
      throw new HttpError(400, 'Direct chats require exactly two users');
    }

    const [userAId, userBId] = userIds;
    if (userAId === userBId) {
      throw new HttpError(400, 'Cannot create a direct chat with the same user');
    }

    const pairKey = buildDirectPairKey(userAId, userBId);
    const existing = await this.chats.findDirectByPairKey(pairKey);
    if (existing) {
      return existing;
    }

    return this.chats.createDirectChat([userAId, userBId], pairKey);
  }
}
