import { z } from 'zod';

export const devLoginSchema = z.object({
  email: z.string().trim().email().default('owner@thuli.local'),
});
