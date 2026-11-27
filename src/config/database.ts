import path from 'path';
import { DataSource } from 'typeorm';
import { ChatMember } from '../modules/chats/entities/chat-member.entity';
import { Chat } from '../modules/chats/entities/chat.entity';
import { User } from '../modules/users/entities/user.entity';
import { env } from './env';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: env.database.host,
  port: env.database.port,
  username: env.database.username,
  password: env.database.password,
  database: env.database.name,
  synchronize: false,
  logging: env.nodeEnv === 'development',
  entities: [User, Chat, ChatMember],
  migrations: [path.join(__dirname, '..', 'migrations', '*.{ts,js}')],
});

export async function initializeDatabase(): Promise<DataSource> {
  if (!AppDataSource.isInitialized) {
    try {
      await AppDataSource.initialize();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to initialize PostgreSQL connection: ${message}`);
    }
  }

  await AppDataSource.runMigrations();
  return AppDataSource;
}

export async function closeDatabase(): Promise<void> {
  if (!AppDataSource.isInitialized) {
    return;
  }

  await AppDataSource.destroy();
}
