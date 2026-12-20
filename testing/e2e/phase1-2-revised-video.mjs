import { chromium } from '@playwright/test';
import { copyFileSync, mkdirSync, renameSync } from 'node:fs';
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
  const videoCtx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: videoDir, size: { width: 1280, height: 720 } },
  });
  const page = await videoCtx.newPage();
  page.on('pageerror', (err) => errors.push(`Desktop pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`Desktop console.error: ${msg.text()}`);
  });

  // 1. Superhero Opening (~3.2s) -> seamless reveal into Home
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3400);

  // 2. Natural homepage scrolling (check overflow & let ScrollTrigger choreographies play)
  const desktopOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  await page.mouse.wheel(0, 650);
  await page.waitForTimeout(700);
  await page.mouse.wheel(0, 650);
  await page.waitForTimeout(700);
  await page.mouse.wheel(0, 650);
  await page.waitForTimeout(700);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);

  // 3. Home -> Shop animated paper-tear transition
  await page.locator('header nav a', { hasText: 'Shop' }).click();
  await page.waitForTimeout(900);

  // 4. Product Add-to-Bag bottle throw -> Bag count updates to 1
  await page.getByRole('button', { name: /Add to bag/i }).click();
  await page.waitForTimeout(1000);
  const bagText = await page.locator('[data-thuli-bag="true"]').textContent();

  // 5. Our Story (Paati narrating to children)
  await page.locator('header nav a', { hasText: 'Our story' }).click();
  await page.waitForTimeout(1100);
  await page.screenshot({ path: join(outDir, 'phase1-2-rev-story-1280.png'), fullPage: false });

  // 6. Cart (Paati packing selected bottle)
  await page.locator('[data-thuli-bag="true"]').click();
  await page.waitForTimeout(1100);

  // 7. Track My Parcel (Scooter delivery in Tamil town)
  await page.locator('header nav a', { hasText: 'Track parcel' }).click();
  await page.waitForTimeout(1300);
  await page.screenshot({ path: join(outDir, 'phase1-2-rev-track-1280.png'), fullPage: false });

  const videoPath = await page.video()?.path();
  await videoCtx.close();

  const finalVideoPath = join(videoDir, 'phase1-2-revised-walkthrough.webm');
  if (videoPath) {
    renameSync(videoPath, finalVideoPath);
    copyFileSync(finalVideoPath, join(artifactDir, 'phase1-2-revised-walkthrough.webm'));
  }

  // Mobile 390x844 & 360x800 overflow check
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
        bagText,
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
