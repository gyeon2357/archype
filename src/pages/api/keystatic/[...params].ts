import type { APIRoute } from 'astro';
import { makeGenericAPIRouteHandler } from '@keystatic/core/api/generic';
import keystaticConfig from '../../../../keystatic.config';

export const prerender = false;

/**
 * Replaces the route the Keystatic integration injects.
 * That one reads credentials through astro:env, which stays empty on
 * Cloudflare. Read them straight off the Worker runtime instead, with
 * the other two sources as a fallback.
 */
function readEnv(locals: App.Locals, key: string): string | undefined {
  const runtime = (locals as Record<string, any>)?.runtime?.env;
  const fromRuntime = runtime?.[key];
  if (typeof fromRuntime === 'string' && fromRuntime) return fromRuntime;

  const fromProcess =
    typeof process !== 'undefined' ? process.env?.[key] : undefined;
  if (typeof fromProcess === 'string' && fromProcess) return fromProcess;

  return undefined;
}

export const ALL: APIRoute = async (context) => {
  const clientId = readEnv(context.locals, 'KEYSTATIC_GITHUB_CLIENT_ID');
  const clientSecret = readEnv(context.locals, 'KEYSTATIC_GITHUB_CLIENT_SECRET');
  const secret = readEnv(context.locals, 'KEYSTATIC_SECRET');

  // Nothing to authenticate with: answer with the key names each source
  // carries, so the gap is readable in the browser. Names only, no values.
  if (!clientId || !clientSecret || !secret) {
    const runtime = (context.locals as Record<string, any>)?.runtime?.env;
    const report = {
      missing: [
        !clientId && 'KEYSTATIC_GITHUB_CLIENT_ID',
        !clientSecret && 'KEYSTATIC_GITHUB_CLIENT_SECRET',
        !secret && 'KEYSTATIC_SECRET',
      ].filter(Boolean),
      runtimeKeys: runtime ? Object.keys(runtime).sort() : null,
      processKeys:
        typeof process !== 'undefined' && process.env
          ? Object.keys(process.env).sort()
          : null,
    };
    return new Response(JSON.stringify(report, null, 2), {
      status: 500,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  }

  const handler = makeGenericAPIRouteHandler(
    {
      config: keystaticConfig,
      clientId,
      clientSecret,
      secret,
    },
    { slugEnvName: 'PUBLIC_KEYSTATIC_GITHUB_APP_SLUG' }
  );

  const { body, headers, status } = await handler(context.request);
  return new Response(body, { status, headers });
};
