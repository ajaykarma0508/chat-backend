import { HttpError } from '../../../middlewares/error-handler';
import { ChatType } from '../../shared/enums/chat-type.enum';
import { ChatRepository } from '../repositories/chat.repository';
import type { ChatCreationStrategy, CreateChatInput } from './chat-creation.strategy';

export class GroupChatStrategy implements ChatCreationStrategy {
  readonly type = ChatType.GROUP;

  constructor(private readonly chats: ChatRepository) {}

  async create(input: CreateChatInput) {
    if (input.memberIds.length < 3) {
      throw new HttpError(400, 'Group chats require at least three users');
    }

    if (!input.name) {
      throw new HttpError(400, 'Group chats require a name');
    }

    return this.chats.create({
      type: ChatType.GROUP,
      memberIds: input.memberIds,
      pairKey: null,
      name: input.name,
    });
  }
}
