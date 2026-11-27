import { HttpError } from '../../../middlewares/error-handler';
import { ChatService } from '../../chats/services/chat.service';
import { LastSeenRepository } from '../repositories/last-seen.repository';
import { MessageRepository } from '../repositories/message.repository';
import { ReadReceiptRepository } from '../repositories/read-receipt.repository';

export class MessageService {
  constructor(
    private readonly messages = new MessageRepository(),
    private readonly receipts = new ReadReceiptRepository(),
    private readonly lastSeen = new LastSeenRepository(),
    private readonly chats = new ChatService(),
  ) {}

  async sendMessage(chatId: string, senderId: string, text: string) {
    await this.chats.assertMembership(chatId, senderId);
    return this.messages.create(chatId, senderId, text);
  }

  async getMessages(chatId: string, limit: number) {
    await this.chats.getChatOrThrow(chatId);
    return this.messages.listByChatId(chatId, limit);
  }

  async markMessageRead(chatId: string, messageId: string, userId: string) {
    await this.chats.assertMembership(chatId, userId);

    const message = await this.messages.findById(chatId, messageId);
    if (!message) {
      throw new HttpError(404, `Message not found: ${messageId}`);
    }

    return this.receipts.markRead(chatId, messageId, userId);
  }

  async updateLastSeen(chatId: string, userId: string, messageId: string) {
    await this.chats.assertMembership(chatId, userId);

    const message = await this.messages.findById(chatId, messageId);
    if (!message) {
      throw new HttpError(404, `Message not found: ${messageId}`);
    }

    return this.lastSeen.upsert(chatId, userId, messageId);
  }
}
