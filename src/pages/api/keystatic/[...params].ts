import type { APIRoute } from 'astro';
import { makeGenericAPIRouteHandler } from '@keystatic/core/api/generic';
import keystaticConfig from '../../../../keystatic.config';

export const prerender = false;

// Filled in at build time from Cloudflare build variables.
declare const __KEYSTATIC_CLIENT_ID__: string;
declare const __KEYSTATIC_CLIENT_SECRET__: string;
declare const __KEYSTATIC_SECRET__: string;

/**
 * Replaces the route the Keystatic integration injects, which reads
 * credentials through astro:env. A deploy rewrites the Worker's variables
 * from the wrangler file, so nothing set in the dashboard survives.
 * Fall back to the Worker runtime in case they are set there after all.
 */
function pick(locals: App.Locals, baked: string, key: string) {
  if (baked) return baked;
  const runtime = (locals as Record<string, any>)?.runtime?.env?.[key];
  return typeof runtime === 'string' && runtime ? runtime : undefined;
}

export const ALL: APIRoute = async (context) => {
  const clientId = pick(
    context.locals,
    __KEYSTATIC_CLIENT_ID__,
    'KEYSTATIC_GITHUB_CLIENT_ID'
  );
  const clientSecret = pick(
    context.locals,
    __KEYSTATIC_CLIENT_SECRET__,
    'KEYSTATIC_GITHUB_CLIENT_SECRET'
  );
  const secret = pick(context.locals, __KEYSTATIC_SECRET__, 'KEYSTATIC_SECRET');

  if (!clientId || !clientSecret || !secret) {
    const report = {
      missing: [
        !clientId && 'KEYSTATIC_GITHUB_CLIENT_ID',
        !clientSecret && 'KEYSTATIC_GITHUB_CLIENT_SECRET',
        !secret && 'KEYSTATIC_SECRET',
      ].filter(Boolean),
      hint: 'Set these as build variables in Cloudflare, then redeploy.',
    };
    return new Response(JSON.stringify(report, null, 2), {
      status: 500,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  }

  const handler = makeGenericAPIRouteHandler(
    { config: keystaticConfig, clientId, clientSecret, secret },
    { slugEnvName: 'PUBLIC_KEYSTATIC_GITHUB_APP_SLUG' }
  );

  const { body, headers, status } = await handler(context.request);
  return new Response(body, { status, headers });
};
