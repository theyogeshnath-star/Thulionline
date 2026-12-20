import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';
import { validateWorkerEnv } from '../../config/env';
import type { HonoAppEnv } from '../../lib/workerTypes';
import { apiErrorHandler } from '../../middleware/errorHandler';
import { devLogin } from './authentication.service';
import { requireAdminAuth, requireCsrf } from './index';

describe('authentication module — security & isolation', () => {
  it('rejects synthetic devLogin in production and staging', async () => {
    const fakeDb = {} as D1Database;
    const prodEnv = validateWorkerEnv({
      APP_ENV: 'production',
      ALLOW_MOCK_PAYMENTS: 'false',
      ALLOW_SYNTHETIC_AUTH: 'false',
      PAYTM_MODE: 'production',
      SESSION_SECRET: 's',
      CSRF_SECRET: 'c',
      PAYTM_MID: 'mid',
      PAYTM_MERCHANT_KEY: 'key',
    });

    await expect(devLogin(fakeDb, prodEnv, 'owner@thuli.local')).rejects.toThrow(
      /strictly disabled outside local/,
    );

    const stagingEnv = validateWorkerEnv({
      APP_ENV: 'staging',
      ALLOW_SYNTHETIC_AUTH: 'false',
    });
    await expect(devLogin(fakeDb, stagingEnv, 'owner@thuli.local')).rejects.toThrow(
      /strictly disabled outside local/,
    );
  });

  it('rejects unauthenticated admin requests with 401', async () => {
    const app = new Hono<HonoAppEnv>();
    app.onError(apiErrorHandler);
    app.get('/admin/orders', requireAdminAuth, (c) => c.json({ ok: true }));

    const res = await app.request('/admin/orders', undefined, {
      DB: {} as D1Database,
    });
    expect(res.status).toBe(401);
  });

  it('rejects state-changing admin requests missing CSRF token with 403', async () => {
    const app = new Hono<HonoAppEnv>();
    app.onError(apiErrorHandler);
    app.use('/admin/*', async (c, next) => {
      c.set('adminCsrfToken', 'expected-csrf-token');
      await next();
    });
    app.post('/admin/test', requireCsrf, (c) => c.json({ ok: true }));

    const missing = await app.request('/admin/test', { method: 'POST' });
    expect(missing.status).toBe(403);

    const valid = await app.request('/admin/test', {
      method: 'POST',
      headers: { 'X-CSRF-Token': 'expected-csrf-token' },
    });
    expect(valid.status).toBe(200);
  });
});
