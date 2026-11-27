import { FieldValue } from '@google-cloud/firestore';
import { getFirestore } from '../../../lib/firestore-client';

export interface ReadReceiptRecord {
  messageId: string;
  userId: string;
  readAt: string;
}

export class ReadReceiptRepository {
  private receiptsCollection(chatId: string) {
    return getFirestore().collection('chats').doc(chatId).collection('readReceipts');
  }

  async update(
    chatId: string,
    messageId: string,
    userId: string,
  ): Promise<ReadReceiptRecord> {
    // One receipt doc per (message, user) pair.
    const receiptId = `${messageId}_${userId}`;
    const docRef = this.receiptsCollection(chatId).doc(receiptId);
    const readAt = new Date().toISOString();

    await docRef.set(
      {
        messageId,
        userId,
        readAt,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    return { messageId, userId, readAt };
  }
}
