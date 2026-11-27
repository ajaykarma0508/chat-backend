import { HttpError } from '../../middlewares/error-handler';
import type { ChatType } from '../shared/enums/chat-type.enum';
import { UserService } from '../users/user.service';
import type { CreateChatDto } from './dto/create-chat.dto';
import { ChatFactory } from './factories/chat.factory';
import { ChatRepository, type ChatWithMembers } from './repositories/chat.repository';

export class ChatService {
  constructor(
    private readonly chats: ChatRepository,
    private readonly users: UserService,
    private readonly strategies: ChatFactory,
  ) {}

  async create(dto: CreateChatDto): Promise<{ chatId: string; type: ChatType }> {
    await this.users.findByIds(dto.memberIds);
    const strategy = this.strategies.get(dto.type);
    const chat = await strategy.create({
      memberIds: dto.memberIds,
      name: dto.name,
    });

    return { chatId: chat.id, type: chat.type };
  }

  async findOne(chatId: string) {
    const chat = await this.chats.findOne(chatId);
    if (!chat) {
      throw new HttpError(404, `Chat not found: ${chatId}`);
    }

    return chat;
  }

  async findAllByUserId(userId: string): Promise<ChatWithMembers[]> {
    await this.users.findOne(userId);
    return this.chats.findAllByUserId(userId);
  }

  async assertMember(chatId: string, userId: string): Promise<void> {
    await this.findOne(chatId);
    const isMember = await this.chats.isMember(chatId, userId);
    if (!isMember) {
      throw new HttpError(403, `User ${userId} is not a member of chat ${chatId}`);
    }
  }
}
