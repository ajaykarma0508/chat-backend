import type { RouteDefinition } from '../modules/shared/types/http';

interface CompiledRoute {
  definition: RouteDefinition;
  regexp: RegExp;
  paramNames: string[];
}

function compilePath(path: string): { regexp: RegExp; paramNames: string[] } {
  const paramNames: string[] = [];
  const pattern = path
    .split('/')
    .map((segment) => {
      // Convert "/chat/:chatId" into a capture group for params.
      if (segment.startsWith(':')) {
        paramNames.push(segment.slice(1));
        return '([^/]+)';
      }

      return segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('/');

  return {
    regexp: new RegExp(`^${pattern}$`),
    paramNames,
  };
}

export class Router {
  private readonly routes: CompiledRoute[] = [];

  add(definition: RouteDefinition): void {
    const compiled = compilePath(definition.path);
    this.routes.push({
      definition,
      regexp: compiled.regexp,
      paramNames: compiled.paramNames,
    });
  }

  addAll(definitions: RouteDefinition[]): void {
    for (const definition of definitions) {
      this.add(definition);
    }
  }

  match(
    method: string,
    pathname: string,
  ): { handler: RouteDefinition['handler']; params: Record<string, string> } | undefined {
    const normalizedMethod = method.toUpperCase();

    for (const route of this.routes) {
      if (route.definition.method !== normalizedMethod) {
        continue;
      }

      const match = route.regexp.exec(pathname);
      if (!match) {
        continue;
      }

      const params: Record<string, string> = {};
      route.paramNames.forEach((name, index) => {
        params[name] = decodeURIComponent(match[index + 1]);
      });

      return {
        handler: route.definition.handler,
        params,
      };
    }

    return undefined;
  }
}
