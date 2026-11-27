import { HttpError } from '../../../middlewares/error-handler';
import { ChatType } from '../../shared/enums/chat-type.enum';
import { ChatRepository } from '../repositories/chat.repository';
import type { ChatCreationStrategy, CreateChatInput } from './chat-creation.strategy';

// Sorted so (A,B) and (B,A) resolve to the same direct chat.
export function buildDirectPairKey(userAId: string, userBId: string): string {
  return [userAId, userBId].sort().join(':');
}

export class DirectChatStrategy implements ChatCreationStrategy {
  readonly type = ChatType.DIRECT;

  constructor(private readonly chats: ChatRepository) {}

  async create(input: CreateChatInput) {
    if (input.memberIds.length !== 2) {
      throw new HttpError(400, 'Direct chats require exactly two users');
    }

    const [userAId, userBId] = input.memberIds;
    const pairKey = buildDirectPairKey(userAId, userBId);
    // Create-or-get: reuse existing 1:1 chat when the pair already exists.
    const existing = await this.chats.findOneByPairKey(pairKey);
    if (existing) {
      return existing;
    }

    return this.chats.create({
      type: ChatType.DIRECT,
      memberIds: input.memberIds,
      pairKey,
      name: null,
    });
  }
}
