import type { IncomingMessage } from 'http';
import { HttpError } from './error-handler';

const DEFAULT_MAX_BODY_BYTES = 1_048_576;

export async function readRawBody(
  req: IncomingMessage,
  maxBytes = DEFAULT_MAX_BODY_BYTES,
): Promise<string> {
  const chunks: Buffer[] = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    const buffer = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
    totalBytes += buffer.length;

    if (totalBytes > maxBytes) {
      throw new HttpError(413, 'Request body too large');
    }

    chunks.push(buffer);
  }

  return Buffer.concat(chunks).toString('utf8');
}

export async function parseJsonBody(req: IncomingMessage): Promise<unknown> {
  const rawBody = await readRawBody(req);

  if (rawBody.trim() === '') {
    return undefined;
  }

  const contentType = req.headers['content-type'] ?? '';
  if (!contentType.includes('application/json')) {
    throw new HttpError(415, 'Content-Type must be application/json');
  }

  try {
    return JSON.parse(rawBody) as unknown;
  } catch {
    throw new HttpError(400, 'Malformed JSON request body');
  }
}
