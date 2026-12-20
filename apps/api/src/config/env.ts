/**
 * Centralized, typed environment configuration for Cloudflare Workers.
 * Enforces fail-closed behavior in staging/production when required secrets
 * are missing or when mock/synthetic flags are enabled.
 */
import type { EnvironmentName } from '@thuli/types';

export interface WorkerEnvInput {
  readonly APP_ENV?: string;
  readonly ALLOW_MOCK_PAYMENTS?: string;
  readonly ALLOW_SYNTHETIC_AUTH?: string;
  readonly PAYTM_MODE?: string;
  readonly SESSION_SECRET?: string;
  readonly CSRF_SECRET?: string;
  readonly PAYTM_MID?: string;
  readonly PAYTM_MERCHANT_KEY?: string;
}

export interface ValidatedWorkerEnv {
  readonly appEnv: EnvironmentName;
  readonly allowMockPayments: boolean;
  readonly allowSyntheticAuth: boolean;
  readonly paytmMode: 'mock' | 'staging' | 'production';
}

export function validateWorkerEnv(raw: WorkerEnvInput): ValidatedWorkerEnv {
  const appEnv = (raw.APP_ENV ?? 'local') as EnvironmentName;
  if (appEnv !== 'local' && appEnv !== 'staging' && appEnv !== 'production') {
    throw new Error(`Invalid APP_ENV: ${String(raw.APP_ENV)}`);
  }

  const allowMockPayments = raw.ALLOW_MOCK_PAYMENTS === 'true';
  const allowSyntheticAuth = raw.ALLOW_SYNTHETIC_AUTH === 'true';
  const paytmMode = (raw.PAYTM_MODE ?? (appEnv === 'local' ? 'mock' : appEnv)) as
    | 'mock'
    | 'staging'
    | 'production';

  if (appEnv === 'production') {
    if (allowMockPayments || paytmMode === 'mock') {
      throw new Error('SECURITY VIOLATION: Mock payments are strictly forbidden in production.');
    }
    if (allowSyntheticAuth) {
      throw new Error('SECURITY VIOLATION: Synthetic authentication is strictly forbidden in production.');
    }
    if (!raw.SESSION_SECRET || !raw.CSRF_SECRET) {
      throw new Error('SECURITY VIOLATION: SESSION_SECRET and CSRF_SECRET are required in production.');
    }
    if (!raw.PAYTM_MID || !raw.PAYTM_MERCHANT_KEY) {
      throw new Error('FAIL-CLOSED: Production Paytm credentials are required.');
    }
  }

  if (appEnv === 'staging') {
    if (allowSyntheticAuth) {
      throw new Error('SECURITY VIOLATION: Synthetic authentication is forbidden in staging.');
    }
  }

  return {
    appEnv,
    allowMockPayments,
    allowSyntheticAuth,
    paytmMode,
  };
}
