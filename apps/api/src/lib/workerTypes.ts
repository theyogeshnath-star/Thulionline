import type { AdminUserDto } from '@thuli/types';
import type { ValidatedWorkerEnv } from '../config/env';

export interface WorkerBindings {
  readonly DB: D1Database;
  readonly ASSETS?: Fetcher;
  readonly APP_ENV?: string;
  readonly ALLOW_MOCK_PAYMENTS?: string;
  readonly ALLOW_SYNTHETIC_AUTH?: string;
  readonly PAYTM_MODE?: string;
  readonly SESSION_SECRET?: string;
  readonly CSRF_SECRET?: string;
  readonly PAYTM_MID?: string;
  readonly PAYTM_MERCHANT_KEY?: string;
  readonly GOOGLE_OIDC_CLIENT_ID?: string;
  readonly GOOGLE_OIDC_CLIENT_SECRET?: string;
  readonly ADMIN_ALLOWLIST_EMAILS?: string;
}

export interface ApiVariables {
  requestId: string;
  envConfig: ValidatedWorkerEnv;
  adminUser?: AdminUserDto;
  adminCsrfToken?: string;
}

export interface HonoAppEnv {
  Bindings: WorkerBindings;
  Variables: ApiVariables;
}
