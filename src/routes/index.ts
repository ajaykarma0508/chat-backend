import { sendJson } from '../middlewares/error-handler';
import { Router } from '../http/router';
import { ChatController } from '../modules/chats/controllers/chat.controller';
import type { RouteDefinition } from '../modules/shared/types/http';
import { UserController } from '../modules/users/controllers/user.controller';

const users = new UserController();
const chats = new ChatController();

const routeDefinitions: RouteDefinition[] = [
  {
    method: 'GET',
    path: '/health',
    handler: async ({ res }) => {
      sendJson(res, 200, { status: 'ok' });
    },
  },
  {
    method: 'POST',
    path: '/users',
    handler: users.createUser,
  },
  {
    method: 'POST',
    path: '/chat/create',
    handler: chats.createOrGet,
  },
  {
    method: 'POST',
    path: '/chat/:chatId/message/send',
    handler: chats.sendMessage,
  },
  {
    method: 'GET',
    path: '/chat/:chatId/messages',
    handler: chats.getMessages,
  },
  {
    method: 'POST',
    path: '/chat/:chatId/message/:messageId/read',
    handler: chats.markRead,
  },
  {
    method: 'POST',
    path: '/chat/:chatId/lastseen',
    handler: chats.updateLastSeen,
  },
  {
    method: 'GET',
    path: '/user/:userId/chats',
    handler: users.listChats,
  },
];

export const router = new Router();
router.addAll(routeDefinitions);
