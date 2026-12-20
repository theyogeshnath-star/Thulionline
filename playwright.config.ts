import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './testing/e2e',
  timeout: 45_000,
  use: {
    baseURL: 'http://localhost:9000',
    headless: true,
  },
});
