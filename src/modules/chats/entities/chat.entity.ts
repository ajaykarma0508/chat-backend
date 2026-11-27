import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ChatType } from '../../shared/enums/chat-type.enum';
import type { ChatMember } from './chat-member.entity';

@Entity({ name: 'chats' })
export class Chat {
  @PrimaryColumn({ type: 'uuid' })
  id!: string;

  @Column({ type: 'varchar', length: 20 })
  type!: ChatType;

  @Column({ type: 'varchar', length: 120, nullable: true })
  name!: string | null;

  // Unique for direct chats only; null for groups.
  @Index({ unique: true })
  @Column({ type: 'varchar', length: 100, nullable: true })
  pairKey!: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany('ChatMember', (member: ChatMember) => member.chat)
  members!: ChatMember[];
}
