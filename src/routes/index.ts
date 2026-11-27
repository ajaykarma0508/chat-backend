import { sendJson } from '../middlewares/error-handler';
import type { AppControllers } from '../composition/create-app';
import { Router } from '../http/router';
import type { RouteDefinition } from '../modules/shared/types/http';

export function createRouter(controllers: AppControllers): Router {
  const { users, chats, messages } = controllers;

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
      handler: users.create,
    },
    {
      method: 'POST',
      path: '/chat/create',
      handler: chats.create,
    },
    {
      method: 'POST',
      path: '/chat/:chatId/message/send',
      handler: messages.create,
    },
    {
      method: 'GET',
      path: '/chat/:chatId/messages',
      handler: messages.findAll,
    },
    {
      method: 'POST',
      path: '/chat/:chatId/message/:messageId/read',
      handler: messages.updateRead,
    },
    {
      method: 'POST',
      path: '/chat/:chatId/lastseen',
      handler: messages.updateLastSeen,
    },
    {
      method: 'GET',
      path: '/user/:userId/chats',
      handler: chats.findAllByUserId,
    },
  ];

  const router = new Router();
  router.addAll(routeDefinitions);
  return router;
}
