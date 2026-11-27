import type { UserService } from '../users/user.service';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { ChatFactory } from './factories/chat.factory';
import { ChatRepository } from './repositories/chat.repository';
import { DirectChatStrategy } from './strategies/direct-chat.strategy';
import { GroupChatStrategy } from './strategies/group-chat.strategy';

export interface ChatsModuleDeps {
  userService: UserService;
}

export interface ChatsModule {
  chatService: ChatService;
  chatController: ChatController;
}

export function createChatsModule(deps: ChatsModuleDeps): ChatsModule {
  const chatRepository = new ChatRepository();
  const directChatStrategy = new DirectChatStrategy(chatRepository);
  const groupChatStrategy = new GroupChatStrategy(chatRepository);
  const chatFactory = new ChatFactory(directChatStrategy, groupChatStrategy);
  const chatService = new ChatService(
    chatRepository,
    deps.userService,
    chatFactory,
  );
  const chatController = new ChatController(chatService);

  return {
    chatService,
    chatController,
  };
}
