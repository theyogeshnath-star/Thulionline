import type { AdminUserDto } from '@thuli/types';

export interface AdminSessionRecord {
  readonly sessionId: string;
  readonly adminUserId: string;
  readonly csrfToken: string;
  readonly expiresAt: string;
  readonly user: AdminUserDto;
}
