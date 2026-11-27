import { FieldValue } from '@google-cloud/firestore';
import { getFirestore } from '../../../lib/firestore-client';

export interface LastSeenRecord {
  chatId: string;
  userId: string;
  messageId: string;
  updatedAt: string;
}

export class LastSeenRepository {
  private lastSeenCollection(chatId: string) {
    return getFirestore().collection('chats').doc(chatId).collection('lastSeen');
  }

  async update(
    chatId: string,
    userId: string,
    messageId: string,
  ): Promise<LastSeenRecord> {
    const updatedAt = new Date().toISOString();

    await this.lastSeenCollection(chatId)
      .doc(userId)
      .set(
        {
          chatId,
          userId,
          messageId,
          updatedAt,
          serverUpdatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );

    return { chatId, userId, messageId, updatedAt };
  }
}
