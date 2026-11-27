import type { MigrationInterface, QueryRunner } from 'typeorm';

export class InitSchema1732740000000 implements MigrationInterface {
  name = 'InitSchema1732740000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "users" (
        "id" uuid NOT NULL,
        "displayName" character varying(120) NOT NULL,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_users_id" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "chats" (
        "id" uuid NOT NULL,
        "type" character varying(20) NOT NULL,
        "pairKey" character varying(100),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_chats_id" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "IDX_chats_pairKey"
      ON "chats" ("pairKey")
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "chat_members" (
        "id" uuid NOT NULL,
        "chatId" uuid NOT NULL,
        "userId" uuid NOT NULL,
        "joinedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_chat_members_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_chat_members_chat"
          FOREIGN KEY ("chatId") REFERENCES "chats"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_chat_members_user"
          FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "IDX_chat_members_chat_user"
      ON "chat_members" ("chatId", "userId")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "chat_members"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "chats"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
  }
}
