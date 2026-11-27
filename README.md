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
  config/           # env + database
  http/             # parametric router
  lib/              # Firestore client
  middlewares/      # errors + JSON body parsing
  modules/
    users/
    chats/
    messages/
  routes/
  migrations/
```

## Setup

```bash
cp .env.example .env
# fill Postgres + GOOGLE_APPLICATION_CREDENTIALS

npm install
npm run migration:run   # optional; also runs on server start
npm run dev
```

Health check: `GET http://localhost:3000/health`

## APIs

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/users` | Create user `{ displayName }` |
| `POST` | `/chat/create` | Create or get 1:1 chat `{ userAId, userBId }` → `{ chatId }` |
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
- `synchronize` is disabled; schema changes go through migrations
