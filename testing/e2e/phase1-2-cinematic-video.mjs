import { chromium } from '@playwright/test';
import { mkdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';

const baseUrl = process.env.PREVIEW_URL || 'http://localhost:9000';
const videoDir = join(process.cwd(), 'testing', 'reports', 'videos');
const outDir = join(process.cwd(), 'testing', 'reports');
const artifactDir =
  'C:/Users/Yogesh Nath/.gemini/antigravity/brain/8b47e771-7208-43a8-8c3c-d4ccca0b5b66';

mkdirSync(videoDir, { recursive: true });

const browser = await chromium.launch();
const errors = [];

try {
  // 1. Desktop 1280x720 Video Recording of Intro + Scroll + All 4 Cinematic Navigation Transitions
  const videoCtx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: videoDir, size: { width: 1280, height: 720 } },
  });
  const page = await videoCtx.newPage();
  page.on('pageerror', (err) => errors.push(`Desktop pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`Desktop console.error: ${msg.text()}`);
  });

  // Opening Brand Film (let full ~3.4s film play through to reveal Home)
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3800);

  // Capture mid-scroll & verify Home
  const desktopOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(600);
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(600);
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(600);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);

  // Navigate: Home -> Shop (/product/authentic-aroma)
  await page.locator('header nav a', { hasText: 'Shop' }).click();
  await page.waitForTimeout(1900);
  await page.screenshot({ path: join(outDir, 'phase1-2-shop-1280.png'), fullPage: false });

  // Navigate: Shop -> Our Story (/our-story)
  await page.locator('header nav a', { hasText: 'Our story' }).click();
  await page.waitForTimeout(1900);

  // Navigate: Our Story -> Track My Parcel (/track)
  await page.locator('header nav a', { hasText: 'Track parcel' }).click();
  await page.waitForTimeout(1900);

  // Navigate: Track -> Cart (/cart)
  await page.locator('header a', { hasText: /Bag/i }).click();
  await page.waitForTimeout(1900);

  const videoPath = await page.video()?.path();
  await videoCtx.close();

  const finalVideoPath = join(videoDir, 'phase1-2-cinematic-walkthrough.webm');
  if (videoPath) {
    renameSync(videoPath, finalVideoPath);
    // Copy to artifact dir as well
    const { copyFileSync } = await import('node:fs');
    copyFileSync(finalVideoPath, join(artifactDir, 'phase1-2-cinematic-walkthrough.webm'));
  }

  // 2. Mobile 390x844 & 360x800 Overflow Check
  const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mPage = await mobileCtx.newPage();
  mPage.on('pageerror', (err) => errors.push(`Mobile pageerror: ${err.message}`));
  await mPage.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  const skipBtn = mPage.getByRole('button', { name: /Skip Intro/i });
  if (await skipBtn.isVisible().catch(() => false)) {
    await skipBtn.click();
    await mPage.waitForTimeout(250);
  }
  const mobileOverflow390 = await mPage.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  await mPage.setViewportSize({ width: 360, height: 800 });
  const mobileOverflow360 = await mPage.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  await mobileCtx.close();

  console.log(
    JSON.stringify(
      {
        videoRecorded: Boolean(videoPath),
        videoPath: finalVideoPath,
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
