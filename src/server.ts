import 'reflect-metadata';
import './config/env-setup';

import type { Server } from 'http';
import { createApp } from './app';
import { closeDatabase, initializeDatabase } from './config/database';
import { env } from './config/env';
import { createAppControllers } from './composition/create-app';
import { closeFirestore, initializeFirestore } from './lib/firestore-client';
import { createRouter } from './routes';

let server: Server | undefined;
let isShuttingDown = false;

async function start(): Promise<void> {
  console.log(`Starting chat-backend in ${env.nodeEnv} mode...`);

  await initializeDatabase();
  console.log('PostgreSQL connection initialized');

  await initializeFirestore();
  console.log('Firestore client initialized');

  const controllers = createAppControllers();
  const router = createRouter(controllers);
  server = createApp(router);

  await new Promise<void>((resolve, reject) => {
    server!.once('error', reject);
    server!.listen(env.port, () => {
      server!.off('error', reject);
      resolve();
    });
  });

  console.log(`HTTP server listening on port ${env.port}`);
}

async function shutdown(signal: string): Promise<void> {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;
  console.log(`Received ${signal}. Shutting down gracefully...`);

  try {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server!.close((error) => {
          if (error) {
            reject(error);
            return;
          }
          resolve();
        });
      });
      console.log('HTTP server closed');
    }

    await closeDatabase();
    console.log('PostgreSQL connection closed');

    await closeFirestore();
    console.log('Firestore client closed');

    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
}

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});

start().catch((error: unknown) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
