import type { IncomingMessage, ServerResponse } from 'http';

export interface RequestContext {
  req: IncomingMessage;
  res: ServerResponse;
  params: Record<string, string>;
  query: URLSearchParams;
  body: unknown;
}

export type RouteHandler = (ctx: RequestContext) => Promise<void> | void;

export interface RouteDefinition {
  method: string;
  path: string;
  handler: RouteHandler;
}
