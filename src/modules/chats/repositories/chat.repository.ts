import { randomUUID } from 'crypto';
import { In } from 'typeorm';
import { AppDataSource } from '../../../config/database';
import { ChatType } from '../../shared/enums/chat-type.enum';
import { ChatMember } from '../entities/chat-member.entity';
import { Chat } from '../entities/chat.entity';

export interface ChatWithMembers {
  id: string;
  type: ChatType;
  pairKey: string | null;
  createdAt: Date;
  updatedAt: Date;
  memberIds: string[];
}

export class ChatRepository {
  private readonly chats = AppDataSource.getRepository(Chat);
  private readonly members = AppDataSource.getRepository(ChatMember);

  async findDirectByPairKey(pairKey: string): Promise<Chat | null> {
    return this.chats.findOne({
      where: { pairKey, type: ChatType.DIRECT },
      relations: { members: true },
    });
  }

  async createDirectChat(userIds: [string, string], pairKey: string): Promise<Chat> {
    return AppDataSource.transaction(async (manager) => {
      const chatRepo = manager.getRepository(Chat);
      const memberRepo = manager.getRepository(ChatMember);

      const chat = chatRepo.create({
        id: randomUUID(),
        type: ChatType.DIRECT,
        pairKey,
      });
      await chatRepo.save(chat);

      const memberships = userIds.map((userId) =>
        memberRepo.create({
          id: randomUUID(),
          chatId: chat.id,
          userId,
        }),
      );
      await memberRepo.save(memberships);

      chat.members = memberships;
      return chat;
    });
  }

  async findById(chatId: string): Promise<Chat | null> {
    return this.chats.findOne({
      where: { id: chatId },
      relations: { members: true },
    });
  }

  async isMember(chatId: string, userId: string): Promise<boolean> {
    const count = await this.members.count({ where: { chatId, userId } });
    return count > 0;
  }

  async listByUserId(userId: string): Promise<ChatWithMembers[]> {
    const memberships = await this.members.find({ where: { userId } });
    if (memberships.length === 0) {
      return [];
    }

    const chatIds = memberships.map((membership) => membership.chatId);
    const chats = await this.chats.find({
      where: { id: In(chatIds) },
      relations: { members: true },
      order: { updatedAt: 'DESC' },
    });

    return chats.map((chat) => ({
      id: chat.id,
      type: chat.type,
      pairKey: chat.pairKey,
      createdAt: chat.createdAt,
      updatedAt: chat.updatedAt,
      memberIds: chat.members.map((member) => member.userId),
    }));
  }
}
