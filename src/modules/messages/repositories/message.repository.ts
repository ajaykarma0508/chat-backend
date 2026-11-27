import { FieldValue, Timestamp } from '@google-cloud/firestore';
import { randomUUID } from 'crypto';
import { getFirestore } from '../../../lib/firestore-client';

export interface MessageRecord {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  timestamp: string;
}

export class MessageRepository {
  private messagesCollection(chatId: string) {
    return getFirestore().collection('chats').doc(chatId).collection('messages');
  }

  async create(chatId: string, senderId: string, text: string): Promise<MessageRecord> {
    const id = randomUUID();
    const docRef = this.messagesCollection(chatId).doc(id);
    const now = Timestamp.now();

    await docRef.set({
      chatId,
      senderId,
      text,
      timestamp: now,
      createdAt: FieldValue.serverTimestamp(),
    });

    return {
      id,
      chatId,
      senderId,
      text,
      timestamp: now.toDate().toISOString(),
    };
  }

  async findOne(chatId: string, messageId: string): Promise<MessageRecord | null> {
    const snapshot = await this.messagesCollection(chatId).doc(messageId).get();
    if (!snapshot.exists) {
      return null;
    }

    const data = snapshot.data();
    if (!data) {
      return null;
    }

    const timestamp =
      data.timestamp instanceof Timestamp
        ? data.timestamp.toDate().toISOString()
        : new Date().toISOString();

    return {
      id: snapshot.id,
      chatId,
      senderId: String(data.senderId),
      text: String(data.text),
      timestamp,
    };
  }

  async findAll(chatId: string, limit: number): Promise<MessageRecord[]> {
    // Newest-first query, then reverse so the API returns oldest → newest.
    const snapshot = await this.messagesCollection(chatId)
      .orderBy('timestamp', 'desc')
      .limit(limit)
      .get();

    const messages = snapshot.docs.map((doc) => {
      const data = doc.data();
      const timestamp =
        data.timestamp instanceof Timestamp
          ? data.timestamp.toDate().toISOString()
          : new Date().toISOString();

      return {
        id: doc.id,
        chatId,
        senderId: String(data.senderId),
        text: String(data.text),
        timestamp,
      };
    });

    return messages.reverse();
  }
}
