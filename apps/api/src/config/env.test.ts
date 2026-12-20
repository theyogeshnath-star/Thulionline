import { describe, expect, it } from 'vitest';
import { validateWorkerEnv } from './env';

describe('validateWorkerEnv — production isolation', () => {
  it('rejects mock payments in production', () => {
    expect(() =>
      validateWorkerEnv({
        APP_ENV: 'production',
        ALLOW_MOCK_PAYMENTS: 'true',
        ALLOW_SYNTHETIC_AUTH: 'false',
        PAYTM_MODE: 'production',
        SESSION_SECRET: 's',
        CSRF_SECRET: 'c',
        PAYTM_MID: 'mid',
        PAYTM_MERCHANT_KEY: 'key',
      }),
    ).toThrow(/Mock payments are strictly forbidden/);
  });

  it('rejects PAYTM_MODE=mock in production', () => {
    expect(() =>
      validateWorkerEnv({
        APP_ENV: 'production',
        ALLOW_MOCK_PAYMENTS: 'false',
        ALLOW_SYNTHETIC_AUTH: 'false',
        PAYTM_MODE: 'mock',
        SESSION_SECRET: 's',
        CSRF_SECRET: 'c',
        PAYTM_MID: 'mid',
        PAYTM_MERCHANT_KEY: 'key',
      }),
    ).toThrow(/Mock payments are strictly forbidden/);
  });

  it('rejects synthetic auth in production and staging', () => {
    expect(() =>
      validateWorkerEnv({
        APP_ENV: 'production',
        ALLOW_MOCK_PAYMENTS: 'false',
        ALLOW_SYNTHETIC_AUTH: 'true',
        PAYTM_MODE: 'production',
        SESSION_SECRET: 's',
        CSRF_SECRET: 'c',
        PAYTM_MID: 'mid',
        PAYTM_MERCHANT_KEY: 'key',
      }),
    ).toThrow(/Synthetic authentication is strictly forbidden/);

    expect(() =>
      validateWorkerEnv({
        APP_ENV: 'staging',
        ALLOW_SYNTHETIC_AUTH: 'true',
      }),
    ).toThrow(/Synthetic authentication is forbidden in staging/);
  });

  it('fails closed when production secrets are missing', () => {
    expect(() =>
      validateWorkerEnv({
        APP_ENV: 'production',
        ALLOW_MOCK_PAYMENTS: 'false',
        ALLOW_SYNTHETIC_AUTH: 'false',
        PAYTM_MODE: 'production',
      }),
    ).toThrow(/SESSION_SECRET and CSRF_SECRET are required/);
  });

  it('allows valid local development config', () => {
    const res = validateWorkerEnv({
      APP_ENV: 'local',
      ALLOW_MOCK_PAYMENTS: 'true',
      ALLOW_SYNTHETIC_AUTH: 'true',
      PAYTM_MODE: 'mock',
    });
    expect(res.appEnv).toBe('local');
    expect(res.allowMockPayments).toBe(true);
    expect(res.allowSyntheticAuth).toBe(true);
  });
});
