import './env-setup';

export interface EnvConfig {
  nodeEnv: string;
  port: number;
  database: {
    host: string;
    port: number;
    username: string;
    password: string;
    name: string;
  };
  googleApplicationCredentials: string | undefined;
}

function requireString(key: string): string {
  const value = process.env[key];
  if (value === undefined || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function requirePort(key: string, fallback?: number): number {
  const raw = process.env[key] ?? (fallback !== undefined ? String(fallback) : undefined);
  if (raw === undefined || raw.trim() === '') {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  const port = Number(raw);
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error(`Invalid port for ${key}: ${raw}`);
  }

  return port;
}

function loadEnv(): EnvConfig {
  return {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    port: requirePort('PORT', 3000),
    database: {
      host: requireString('DATABASE_HOST'),
      port: requirePort('DATABASE_PORT', 5432),
      username: requireString('DATABASE_USER'),
      password: process.env.DATABASE_PASSWORD ?? '',
      name: requireString('DATABASE_NAME'),
    },
    googleApplicationCredentials: process.env.GOOGLE_APPLICATION_CREDENTIALS || undefined,
  };
}

export const env: EnvConfig = loadEnv();
