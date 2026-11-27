import { Firestore } from '@google-cloud/firestore';
import { env } from '../../config/env';

let firestore: Firestore | undefined;

export function getFirestore(): Firestore {
  if (!firestore) {
    throw new Error('Firestore has not been initialized. Call initializeFirestore() first.');
  }

  return firestore;
}

export async function initializeFirestore(): Promise<Firestore> {
  if (firestore) {
    return firestore;
  }

  try {
    if (env.googleApplicationCredentials) {
      process.env.GOOGLE_APPLICATION_CREDENTIALS = env.googleApplicationCredentials;
    }

    const client = new Firestore();
    // Lightweight credential/connectivity check without creating collections.
    await client.listCollections();
    firestore = client;
    return firestore;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to initialize Firestore client: ${message}`);
  }
}

export async function closeFirestore(): Promise<void> {
  if (!firestore) {
    return;
  }

  await firestore.terminate();
  firestore = undefined;
}
