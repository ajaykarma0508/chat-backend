import type { Chat } from '../entities/chat.entity';

export interface ChatCreationStrategy {
  readonly type: string;
  createOrGet(userIds: string[]): Promise<Chat>;
}
