import http from 'http';
import { URL } from 'url';
import { handleError, HttpError } from './middlewares/error-handler';
import { parseJsonBody } from './middlewares/request-validator';
import type { RequestContext } from './modules/shared/types/http';
import type { Router } from './http/router';

async function handleRequest(
  req: http.IncomingMessage,
  res: http.ServerResponse,
  router: Router,
): Promise<void> {
  const method = req.method ?? 'GET';
  const requestUrl = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
  const matched = router.match(method, requestUrl.pathname);

  if (!matched) {
    throw new HttpError(404, `Route not found: ${method} ${requestUrl.pathname}`);
  }

  const body =
    method === 'GET' || method === 'HEAD' || method === 'DELETE'
      ? undefined
      : await parseJsonBody(req);

  const ctx: RequestContext = {
    req,
    res,
    params: matched.params,
    query: requestUrl.searchParams,
    body,
  };

  await matched.handler(ctx);
}

export function createApp(router: Router): http.Server {
  return http.createServer((req, res) => {
    void handleRequest(req, res, router).catch((error: unknown) => {
      handleError(res, error);
    });
  });
}
