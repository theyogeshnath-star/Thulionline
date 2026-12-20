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

  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  // Capture cinematic intro while active
  const skipBtn = page.getByRole('button', { name: /Skip Intro/i });
  await skipBtn.waitFor({ state: 'visible', timeout: 3000 });
  await page.screenshot({ path: join(outDir, 'phase1-1-intro-1440.png'), fullPage: false });
  await page.screenshot({ path: join(artifactDir, 'phase1-1-intro-1440.png'), fullPage: false });

  // Skip intro and verify homepage
  await skipBtn.click();
  await page.waitForTimeout(300);
  const desktopOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  await page.screenshot({ path: join(outDir, 'phase1-1-home-1440.png'), fullPage: false });
  await page.screenshot({ path: join(artifactDir, 'phase1-1-home-1440.png'), fullPage: false });

  // Shop / Product route
  await page.goto(`${baseUrl}/product/authentic-aroma`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(outDir, 'phase1-1-product-1440.png'), fullPage: false });
  await page.screenshot({ path: join(artifactDir, 'phase1-1-product-1440.png'), fullPage: false });

  // Our Story route
  await page.goto(`${baseUrl}/our-story`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(outDir, 'phase1-1-story-1440.png'), fullPage: false });
  await page.screenshot({ path: join(artifactDir, 'phase1-1-story-1440.png'), fullPage: false });

  // Track route
  await page.goto(`${baseUrl}/track`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(outDir, 'phase1-1-track-1440.png'), fullPage: false });
  await page.screenshot({ path: join(artifactDir, 'phase1-1-track-1440.png'), fullPage: false });

  await desktopCtx.close();

  // Mobile 390x844
  const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mPage = await mobileCtx.newPage();
  mPage.on('pageerror', (err) => errors.push(`Mobile pageerror: ${err.message}`));
  await mPage.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  const mSkip = mPage.getByRole('button', { name: /Skip Intro/i });
  if (await mSkip.isVisible().catch(() => false)) {
    await mSkip.click();
    await mPage.waitForTimeout(250);
  }
  const mobileOverflow390 = await mPage.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  await mPage.screenshot({ path: join(outDir, 'phase1-1-home-390.png'), fullPage: false });
  await mPage.screenshot({ path: join(artifactDir, 'phase1-1-home-390.png'), fullPage: false });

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
