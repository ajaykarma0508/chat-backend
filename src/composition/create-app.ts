import { createChatsModule } from '../modules/chats/chats.module';
import { createMessagesModule } from '../modules/messages/messages.module';
import { createUsersModule } from '../modules/users/users.module';
import type { ChatController } from '../modules/chats/chat.controller';
import type { MessageController } from '../modules/messages/message.controller';
import type { UserController } from '../modules/users/user.controller';

export interface AppControllers {
  users: UserController;
  chats: ChatController;
  messages: MessageController;
}

/** Composition root: wires modules and passes only cross-module deps. */
export function createAppControllers(): AppControllers {
  const users = createUsersModule();
  const chats = createChatsModule({
    userService: users.userService,
  });
  const messages = createMessagesModule({
    chatService: chats.chatService,
  });

  return {
    users: users.userController,
    chats: chats.chatController,
    messages: messages.messageController,
  };
}
