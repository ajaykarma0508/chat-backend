import { HttpError } from '../../../middlewares/error-handler';
import { UserService } from '../../users/services/user.service';
import { ChatRepository, type ChatWithMembers } from '../repositories/chat.repository';
import type { ChatCreationStrategy } from '../strategies/chat-creation.strategy';
import { DirectChatStrategy } from '../strategies/direct-chat.strategy';

export class ChatService {
  constructor(
    private readonly chats = new ChatRepository(),
    private readonly users = new UserService(),
    private readonly directChatStrategy: ChatCreationStrategy = new DirectChatStrategy(),
  ) {}

  async createOrGetDirectChat(userAId: string, userBId: string): Promise<{ chatId: string }> {
    await this.users.assertUsersExist([userAId, userBId]);
    const chat = await this.directChatStrategy.createOrGet([userAId, userBId]);
    return { chatId: chat.id };
  }

  async getChatOrThrow(chatId: string) {
    const chat = await this.chats.findById(chatId);
    if (!chat) {
      throw new HttpError(404, `Chat not found: ${chatId}`);
    }

    return chat;
  }

  async assertMembership(chatId: string, userId: string): Promise<void> {
    await this.getChatOrThrow(chatId);
    const isMember = await this.chats.isMember(chatId, userId);
    if (!isMember) {
      throw new HttpError(403, `User ${userId} is not a member of chat ${chatId}`);
    }
  }

  async listUserChats(userId: string): Promise<ChatWithMembers[]> {
    await this.users.getUserOrThrow(userId);
    return this.chats.listByUserId(userId);
  }
}
