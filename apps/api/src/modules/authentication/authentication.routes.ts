import { Hono, type MiddlewareHandler } from 'hono';
import { constantTimeEqual } from '../../lib/crypto';
import { AppError } from '../../lib/errors';
import type { HonoAppEnv } from '../../lib/workerTypes';
import { devLoginSchema } from './authentication.schema';
import {
  ADMIN_SESSION_COOKIE,
  devLogin,
  getSessionFromCookie,
  logoutSession,
} from './authentication.service';

export const requireAdminAuth: MiddlewareHandler<HonoAppEnv> = async (c, next) => {
  const session = await getSessionFromCookie(c.env.DB, c.req.header('cookie'));
  if (!session.authenticated || !session.user || !session.csrfToken) {
    throw new AppError(401, 'UNAUTHORIZED', 'Admin authentication required.');
  }
  c.set('adminUser', session.user);
  c.set('adminCsrfToken', session.csrfToken);
  await next();
};

export const requireCsrf: MiddlewareHandler<HonoAppEnv> = async (c, next) => {
  const method = c.req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    await next();
    return;
  }
  const expected = c.get('adminCsrfToken');
  const provided = c.req.header('x-csrf-token');
  if (!expected || !provided || !constantTimeEqual(expected, provided)) {
    throw new AppError(403, 'INVALID_CSRF', 'Valid X-CSRF-Token header is required.');
  }
  await next();
};

export function createAuthenticationRoutes(): Hono<HonoAppEnv> {
  const router = new Hono<HonoAppEnv>();

  router.post('/admin/auth/dev-login', async (c) => {
    const body = await c.req.json().catch(() => ({}));
    const parsed = devLoginSchema.parse(body);
    const envConfig = c.get('envConfig');
    const result = await devLogin(c.env.DB, envConfig, parsed.email);

    const secureFlag = envConfig.appEnv === 'local' ? '' : '; Secure';
    c.header(
      'Set-Cookie',
      `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(result.sessionToken)}; Path=/; HttpOnly; SameSite=Lax${secureFlag}; Max-Age=28800`,
    );

    return c.json({
      authenticated: true,
      user: result.user,
      csrfToken: result.csrfToken,
    });
  });

  router.get('/admin/auth/session', async (c) => {
    const session = await getSessionFromCookie(c.env.DB, c.req.header('cookie'));
    return c.json(session);
  });

  router.post('/admin/auth/logout', async (c) => {
    await logoutSession(c.env.DB, c.req.header('cookie'));
    c.header('Set-Cookie', `${ADMIN_SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
    return c.json({ authenticated: false, user: null, csrfToken: null });
  });

  router.get('/admin/auth/google/start', (c) => {
    const clientId = c.env.GOOGLE_OIDC_CLIENT_ID;
    if (!clientId) {
      throw new AppError(
        501,
        'OIDC_NOT_CONFIGURED',
        'Google OIDC client is not configured in this environment.',
      );
    }
    const state = crypto.randomUUID();
    const redirectUri = `${new URL(c.req.url).origin}/api/v1/admin/auth/google/callback`;
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', clientId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'openid email profile');
    authUrl.searchParams.set('state', state);
    return c.redirect(authUrl.toString());
  });

  router.get('/admin/auth/google/callback', (c) => {
    if (!c.env.GOOGLE_OIDC_CLIENT_ID || !c.env.GOOGLE_OIDC_CLIENT_SECRET) {
      throw new AppError(501, 'OIDC_NOT_CONFIGURED', 'Google OIDC secrets are not configured.');
    }
    return c.json({ error: { code: 'OIDC_STAGING_PENDING', message: 'Google OIDC callback activates in staging.' } }, 501);
  });

  return router;
}
