import type { ChatService } from '../chats/chat.service';
import { MessageController } from './message.controller';
import { MessageService } from './message.service';
import { LastSeenRepository } from './repositories/last-seen.repository';
import { MessageRepository } from './repositories/message.repository';
import { ReadReceiptRepository } from './repositories/read-receipt.repository';

export interface MessagesModuleDeps {
  chatService: ChatService;
}

export interface MessagesModule {
  messageController: MessageController;
}

export function createMessagesModule(deps: MessagesModuleDeps): MessagesModule {
  const messageRepository = new MessageRepository();
  const readReceiptRepository = new ReadReceiptRepository();
  const lastSeenRepository = new LastSeenRepository();
  const messageService = new MessageService(
    messageRepository,
    readReceiptRepository,
    lastSeenRepository,
    deps.chatService,
  );
  const messageController = new MessageController(messageService);

  return {
    messageController,
  };
}
