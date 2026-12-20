import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const baseUrl = process.env.PREVIEW_URL || 'http://localhost:9000';
const outDir = join(process.cwd(), 'testing', 'reports');
const artifactDir =
  'C:/Users/Yogesh Nath/.gemini/antigravity/brain/8b47e771-7208-43a8-8c3c-d4ccca0b5b66';

mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const errors = [];

try {
  // Desktop 1440x900
  const desktopCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await desktopCtx.newPage();
  page.on('pageerror', (err) => errors.push(`Desktop pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`Desktop console.error: ${msg.text()}`);
  });

  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  const desktopOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  await page.screenshot({ path: join(outDir, 'desktop-home-1440.png'), fullPage: false });
  await page.screenshot({ path: join(artifactDir, 'desktop-home-1440.png'), fullPage: false });

  // Admin Login -> Admin Dashboard screenshot
  await page.goto(`${baseUrl}/admin/login`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Local Dev Only/i }).click();
  await page.waitForURL('**/admin');
  await page.screenshot({ path: join(outDir, 'desktop-admin-1440.png'), fullPage: false });
  await page.screenshot({ path: join(artifactDir, 'desktop-admin-1440.png'), fullPage: false });
  await desktopCtx.close();

  // Mobile 390x844
  const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mPage = await mobileCtx.newPage();
  mPage.on('pageerror', (err) => errors.push(`Mobile pageerror: ${err.message}`));
  await mPage.goto(baseUrl, { waitUntil: 'networkidle' });
  const mobileOverflow390 = await mPage.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  await mPage.screenshot({ path: join(outDir, 'mobile-home-390.png'), fullPage: false });
  await mPage.screenshot({ path: join(artifactDir, 'mobile-home-390.png'), fullPage: false });

  // Check 360px overflow
  await mPage.setViewportSize({ width: 360, height: 800 });
  const mobileOverflow360 = await mPage.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  await mobileCtx.close();

  console.log(
    JSON.stringify(
      {
        desktopOverflow,
        mobileOverflow390,
        mobileOverflow360,
        errors,
      },
      null,
      2,
    ),
  );
  if (errors.length > 0 || desktopOverflow || mobileOverflow390 || mobileOverflow360) {
    process.exitCode = 1;
  }
} finally {
  await browser.close();
}
