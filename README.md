# Chat Backend

Node.js + TypeScript chat backend with:

- **PostgreSQL (TypeORM)** for users and chats
- **Firebase Firestore** for messages, read receipts, and last-seen
- Native Node.js HTTP server (no Express/Nest/Fastify)

## Architecture

Layered modular design for scalability:

- **Controllers** — HTTP input/output
- **Services** — business rules
- **Repositories** — persistence (Postgres / Firestore)
- **Strategies** — chat creation (`DirectChatStrategy`, extensible for groups)
- **DTOs** — request validation

```text
src/
  composition/      # thin app composition root
  config/           # env + database
  http/             # parametric router
  lib/              # Firestore client
  middlewares/      # errors + JSON body parsing
  modules/
    users/          # users.module.ts wires user DI
    chats/          # chats.module.ts wires chat DI
    messages/       # messages.module.ts wires message DI
  routes/
```

## Setup

```bash
cp .env.example .env
# fill Postgres + GOOGLE_APPLICATION_CREDENTIALS

npm install
npm run dev
```

Health check: `GET http://localhost:3000/health`

## APIs

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/users` | Create user `{ displayName }` |
| `POST` | `/chat/create` | Create chat by type `{ type, memberIds, name? }` → `{ chatId, type }` |
| `POST` | `/chat/:chatId/message/send` | Send message `{ senderId, text }` |
| `GET` | `/chat/:chatId/messages?limit=50` | List messages (oldest→newest of latest N) |
| `POST` | `/chat/:chatId/message/:messageId/read` | Mark read `{ userId }` |
| `POST` | `/chat/:chatId/lastseen` | Update last seen `{ userId, messageId }` |
| `GET` | `/user/:userId/chats` | List chats with member IDs |

## Firestore layout

```text
chats/{chatId}/messages/{messageId}
chats/{chatId}/readReceipts/{messageId}_{userId}
chats/{chatId}/lastSeen/{userId}
```

## Notes

- Do not commit `.env` or `service-account.json`
- Schema is synced from TypeORM entities (`synchronize: true`)
