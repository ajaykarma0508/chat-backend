import { HttpError } from '../../middlewares/error-handler';
import { ChatService } from '../chats/chat.service';
import { LastSeenRepository } from './repositories/last-seen.repository';
import { MessageRepository } from './repositories/message.repository';
import { ReadReceiptRepository } from './repositories/read-receipt.repository';

export class MessageService {
  constructor(
    private readonly messages: MessageRepository,
    private readonly receipts: ReadReceiptRepository,
    private readonly lastSeen: LastSeenRepository,
    private readonly chats: ChatService,
  ) {}

  async create(chatId: string, senderId: string, text: string) {
    await this.chats.assertMember(chatId, senderId);
    return this.messages.create(chatId, senderId, text);
  }

  async findAll(chatId: string, limit: number) {
    await this.chats.findOne(chatId);
    return this.messages.findAll(chatId, limit);
  }

  async findOne(chatId: string, messageId: string) {
    const message = await this.messages.findOne(chatId, messageId);
    if (!message) {
      throw new HttpError(404, `Message not found: ${messageId}`);
    }

    return message;
  }

  async updateRead(chatId: string, messageId: string, userId: string) {
    await this.chats.assertMember(chatId, userId);
    await this.findOne(chatId, messageId);
    return this.receipts.update(chatId, messageId, userId);
  }

  async updateLastSeen(chatId: string, userId: string, messageId: string) {
    await this.chats.assertMember(chatId, userId);
    await this.findOne(chatId, messageId);
    return this.lastSeen.update(chatId, userId, messageId);
  }
}
