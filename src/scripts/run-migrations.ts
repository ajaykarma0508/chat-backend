import 'reflect-metadata';
import '../config/env-setup';
import { closeDatabase, initializeDatabase } from '../config/database';

async function main(): Promise<void> {
  await initializeDatabase();
  console.log('Migrations completed');
  await closeDatabase();
}

main().catch((error: unknown) => {
  console.error('Migration failed:', error);
  process.exit(1);
});
