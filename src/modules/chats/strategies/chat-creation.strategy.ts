import type { ChatType } from '../../shared/enums/chat-type.enum';
import type { Chat } from '../entities/chat.entity';

export interface CreateChatInput {
  memberIds: string[];
  name?: string;
}

export interface ChatCreationStrategy {
  readonly type: ChatType;
  create(input: CreateChatInput): Promise<Chat>;
}
