import { chromium } from '@playwright/test';
import { copyFileSync, mkdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';

const baseUrl = process.env.PREVIEW_URL || 'http://localhost:9001';
const outDir = join(process.cwd(), 'testing', 'reports');
const videoDir = join(outDir, 'videos');
const artifactDir =
  'C:/Users/Yogesh Nath/.gemini/antigravity/brain/8b47e771-7208-43a8-8c3c-d4ccca0b5b66';

mkdirSync(videoDir, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const assertions = {};

try {
  // 1. Desktop 1280x720 Video & Multi-Frame Regression
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: videoDir, size: { width: 1280, height: 720 } },
  });
  const page = await ctx.newPage();
  page.on('pageerror', (err) => errors.push(`Desktop pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`Desktop console.error: ${msg.text()}`);
  });

  // Superhero opening (~3.2s) + intermediate frame check
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(outDir, 'regression-superhero-mid.png'), fullPage: false });
  await page.waitForTimeout(2600);

  // Verify Home hero PaatiRig facial exclusivity & joint connectivity
  assertions.homeRigCheck = await page.evaluate(() => {
    const heroSvg = document.querySelector('.hero-main svg.thuli-rig');
    if (!heroSvg) return { ok: false, reason: 'Missing hero SVG' };
    const mouths = Array.from(heroSvg.querySelectorAll('g[data-mouth]'));
    const visibleMouths = mouths.filter(
      (m) => window.getComputedStyle(m).visibility !== 'hidden' && window.getComputedStyle(m).display !== 'none',
    );
    const svgBox = heroSvg.getBoundingClientRect();
    return {
      ok: visibleMouths.length === 1 && svgBox.width > 100 && svgBox.height > 100,
      visibleMouthsCount: visibleMouths.length,
      svgWidth: Math.round(svgBox.width),
      svgHeight: Math.round(svgBox.height),
    };
  });
  await page.screenshot({ path: join(outDir, 'regression-home-1280.png'), fullPage: false });

  // Natural scroll intermediate frames
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(600);
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(600);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);

  // Home -> Shop (2000ms bottom-to-top + paper-tear)
  await page.locator('header nav a', { hasText: 'Shop' }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: join(outDir, 'regression-shop-mid-transition.png'), fullPage: false });
  await page.waitForTimeout(1600);

  // Repeated Add-to-Cart actions (2 clicks -> Bag (2))
  const addBtn = page.getByRole('button', { name: /Add to bag/i });
  await addBtn.click();
  await page.waitForTimeout(350);
  await addBtn.click();
  await page.waitForTimeout(900);
  assertions.repeatedAddToCartBag = await page.locator('[data-thuli-bag="true"]').textContent();

  // Shop -> Our Story (2000ms bottom-to-top)
  await page.locator('header nav a', { hasText: 'Our story' }).click();
  await page.waitForTimeout(2300);
  await page.screenshot({ path: join(outDir, 'regression-story-1280.png'), fullPage: false });

  // Story -> Track My Parcel (2200ms bottom-to-top) & Scooter Wheel Axle Check
  await page.locator('header nav a', { hasText: 'Track parcel' }).click();
  await page.waitForTimeout(2500);
  const wheelFrame1 = await page.evaluate(() => {
    const svg = document.querySelector('.thuli-scooter-scene svg.thuli-rig');
    if (!svg) return null;
    const circles = Array.from(svg.querySelectorAll('circle[r="44"]'));
    return circles.map((c) => {
      const r = c.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
    });
  });
  await page.waitForTimeout(450);
  const wheelFrame2 = await page.evaluate(() => {
    const svg = document.querySelector('.thuli-scooter-scene svg.thuli-rig');
    if (!svg) return null;
    const circles = Array.from(svg.querySelectorAll('circle[r="44"]'));
    return circles.map((c) => {
      const r = c.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
    });
  });
  assertions.scooterWheelsAttached =
    Array.isArray(wheelFrame1) &&
    wheelFrame1.length === 2 &&
    Array.isArray(wheelFrame2) &&
    wheelFrame2.length === 2 &&
    Math.abs(wheelFrame1[0].x - wheelFrame2[0].x) <= 6 &&
    Math.abs(wheelFrame1[1].x - wheelFrame2[1].x) <= 6;
  await page.screenshot({ path: join(outDir, 'regression-track-1280.png'), fullPage: false });

  // Rapid navigation interruption + Back/Forward
  await page.locator('header nav a', { hasText: 'Home' }).click();
  await page.waitForTimeout(350);
  await page.locator('header nav a', { hasText: 'Cart' }).first().click().catch(async () => {
    await page.locator('[data-thuli-bag="true"]').click();
  });
  await page.waitForTimeout(2300);
  assertions.afterRapidNavUrl = page.url();

  await page.goBack();
  await page.waitForTimeout(400);
  await page.goForward();
  await page.waitForTimeout(400);
  assertions.afterBackForwardUrl = page.url();

  const videoPath = await page.video()?.path();
  await ctx.close();

  const finalVideoPath = join(videoDir, 'phase1-2-rig-regression.webm');
  if (videoPath) {
    renameSync(videoPath, finalVideoPath);
    copyFileSync(finalVideoPath, join(artifactDir, 'phase1-2-rig-regression.webm'));
  }

  // 2. Reduced-Motion Accessibility Check
  const rmCtx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    reducedMotion: 'reduce',
  });
  const rmPage = await rmCtx.newPage();
  rmPage.on('pageerror', (err) => errors.push(`ReducedMotion pageerror: ${err.message}`));
  await rmPage.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await rmPage.waitForTimeout(250);
  const skipVisible = await rmPage.getByRole('button', { name: /Skip Intro/i }).isVisible().catch(() => false);
  assertions.reducedMotionAutoSkippedIntro = !skipVisible;
  await rmCtx.close();

  // 3. Mobile 390x844 & 360x800 Overflow Check
  const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mPage = await mobCtx.newPage();
  mPage.on('pageerror', (err) => errors.push(`Mobile pageerror: ${err.message}`));
  await mPage.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  const mSkip = mPage.getByRole('button', { name: /Skip Intro/i });
  if (await mSkip.isVisible().catch(() => false)) {
    await mSkip.click();
    await mPage.waitForTimeout(250);
  }
  assertions.mobileOverflow390 = await mPage.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  await mPage.setViewportSize({ width: 360, height: 800 });
  assertions.mobileOverflow360 = await mPage.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  await mobCtx.close();

  console.log(JSON.stringify({ videoRecorded: Boolean(videoPath), finalVideoPath, assertions, errors }, null, 2));
  if (
    errors.length > 0 ||
    !assertions.homeRigCheck?.ok ||
    !assertions.scooterWheelsAttached ||
    assertions.repeatedAddToCartBag !== 'Bag (2)' ||
    !assertions.reducedMotionAutoSkippedIntro ||
    assertions.mobileOverflow390 ||
    assertions.mobileOverflow360
  ) {
    process.exitCode = 1;
  }
} finally {
  await browser.close();
}
