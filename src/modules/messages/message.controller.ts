import { sendJson } from '../../middlewares/error-handler';
import type { RequestContext } from '../shared/types/http';
import { optionalPositiveInt } from '../shared/utils/validation';
import { parseMarkReadDto } from './dto/mark-read.dto';
import { parseSendMessageDto } from './dto/send-message.dto';
import { parseUpdateLastSeenDto } from './dto/update-last-seen.dto';
import { MessageService } from './message.service';

export class MessageController {
  constructor(private readonly messages: MessageService) {}

  create = async (ctx: RequestContext): Promise<void> => {
    const dto = parseSendMessageDto(ctx.body);
    const message = await this.messages.create(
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

  findAll = async (ctx: RequestContext): Promise<void> => {
    const limit = optionalPositiveInt(ctx.query.get('limit'), 'limit', 50, 100);
    const messages = await this.messages.findAll(ctx.params.chatId, limit);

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

  updateRead = async (ctx: RequestContext): Promise<void> => {
    const dto = parseMarkReadDto(ctx.body);
    const receipt = await this.messages.updateRead(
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
