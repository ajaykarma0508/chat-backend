import { sendJson } from '../../../middlewares/error-handler';
import type { RequestContext } from '../../shared/types/http';
import { optionalPositiveInt } from '../../shared/utils/validation';
import { parseCreateChatDto } from '../dto/create-chat.dto';
import { parseMarkReadDto } from '../../messages/dto/mark-read.dto';
import { parseSendMessageDto } from '../../messages/dto/send-message.dto';
import { parseUpdateLastSeenDto } from '../../messages/dto/update-last-seen.dto';
import { MessageService } from '../../messages/services/message.service';
import { ChatService } from '../services/chat.service';

export class ChatController {
  constructor(
    private readonly chats = new ChatService(),
    private readonly messages = new MessageService(),
  ) {}

  createOrGet = async (ctx: RequestContext): Promise<void> => {
    const dto = parseCreateChatDto(ctx.body);
    const result = await this.chats.createOrGetDirectChat(dto.userAId, dto.userBId);
    sendJson(ctx.res, 200, result);
  };

  sendMessage = async (ctx: RequestContext): Promise<void> => {
    const dto = parseSendMessageDto(ctx.body);
    const message = await this.messages.sendMessage(
      ctx.params.chatId,
      dto.senderId,
      dto.text,
    );

    sendJson(ctx.res, 201, {
      messageId: message.id,
      chatId: message.chatId,
      senderId: message.senderId,
      text: message.text,
      timestamp: message.timestamp,
    });
  };

  getMessages = async (ctx: RequestContext): Promise<void> => {
    const limit = optionalPositiveInt(ctx.query.get('limit'), 'limit', 50, 100);
    const messages = await this.messages.getMessages(ctx.params.chatId, limit);

    sendJson(ctx.res, 200, {
      messages: messages.map((message) => ({
        messageId: message.id,
        chatId: message.chatId,
        senderId: message.senderId,
        text: message.text,
        timestamp: message.timestamp,
      })),
    });
  };

  markRead = async (ctx: RequestContext): Promise<void> => {
    const dto = parseMarkReadDto(ctx.body);
    const receipt = await this.messages.markMessageRead(
      ctx.params.chatId,
      ctx.params.messageId,
      dto.userId,
    );

    sendJson(ctx.res, 200, receipt);
  };

  updateLastSeen = async (ctx: RequestContext): Promise<void> => {
    const dto = parseUpdateLastSeenDto(ctx.body);
    const lastSeen = await this.messages.updateLastSeen(
      ctx.params.chatId,
      dto.userId,
      dto.messageId,
    );

    sendJson(ctx.res, 200, lastSeen);
  };
}
