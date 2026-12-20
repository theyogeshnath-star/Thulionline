import { chromium } from '@playwright/test';
import { copyFileSync, mkdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';

const baseUrl = process.env.PREVIEW_URL || 'http://localhost:9001';
const outDir = join(process.cwd(), 'testing', 'reports');
const videoDir = join(outDir, 'videos');
const framesDir = join(outDir, 'phase1-3-frames');
const artifactDir =
  'C:/Users/Yogesh Nath/.gemini/antigravity/brain/8b47e771-7208-43a8-8c3c-d4ccca0b5b66';

mkdirSync(videoDir, { recursive: true });
mkdirSync(framesDir, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const results = { viewports: {}, transitions: {}, commerce: {}, edgeCases: {} };

try {
  // 1. Desktop 1280x720 Video + GATE 1-3 + GATE 5 Commerce Flow
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: videoDir, size: { width: 1280, height: 720 } },
  });
  const page = await ctx.newPage();
  page.on('pageerror', (err) => errors.push(`Desktop pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`Desktop console.error: ${msg.text()}`);
  });

  // GATE 2: Superhero Opening intermediate frames (0%, ~30%, ~60%, ~85%, 100%)
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(framesDir, '01-intro-crouch.png') });
  await page.waitForTimeout(750);
  await page.screenshot({ path: join(framesDir, '02-intro-jump.png') });
  await page.waitForTimeout(950);
  await page.screenshot({ path: join(framesDir, '03-intro-land-dust.png') });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: join(framesDir, '04-home-revealed.png') });

  // GATE 1: Home neutral/ambient PaatiRig check
  results.homeRig = await page.evaluate(() => {
    const svg = document.querySelector('.hero-main svg.thuli-rig');
    if (!svg) return { ok: false };
    const mouths = Array.from(svg.querySelectorAll('g[data-mouth]'));
    const visible = mouths.filter(
      (m) => window.getComputedStyle(m).visibility !== 'hidden' && window.getComputedStyle(m).display !== 'none',
    );
    return { ok: visible.length === 1, visibleMouths: visible.length };
  });

  // Fast & reversed natural scroll
  await page.mouse.wheel(0, 1200);
  await page.waitForTimeout(350);
  await page.mouse.wheel(0, -1200);
  await page.waitForTimeout(350);

  // GATE 3: Home -> Shop (2.35s bottom-to-top + paper-tear)
  await page.locator('header nav a', { hasText: 'Shop' }).click();
  await page.waitForTimeout(1150);
  const midShopCloneCount = await page.locator('.thuli-outgoing-surface').count();
  await page.screenshot({ path: join(framesDir, '05-mid-home-to-shop.png') });
  await page.waitForTimeout(1450);
  const postShopCloneCount = await page.locator('.thuli-outgoing-surface').count();
  results.transitions.homeToShop = { midShopCloneCount, postShopCloneCount, url: page.url() };

  // GATE 5: Add-to-Bag bottle throw (1 -> Bag (1), then +1 -> Bag (2))
  const addBtn = page.getByRole('button', { name: /Add to bag/i });
  await addBtn.click();
  await page.waitForTimeout(450);
  await page.screenshot({ path: join(framesDir, '06-bottle-throw-mid.png') });
  await page.waitForTimeout(800);
  results.commerce.bagAfter1 = await page.locator('[data-thuli-bag="true"]').textContent();

  // Shop -> Cart (2.35s bottom-to-top)
  await page.locator('[data-thuli-bag="true"]').click();
  await page.waitForTimeout(2600);
  results.commerce.cart1Total = await page.locator('.total').textContent();

  // Increment to 2 bottles -> ₹560, then 3 bottles -> checkout blocked
  await page.getByRole('button', { name: 'Add one' }).click();
  await page.waitForTimeout(150);
  results.commerce.cart2Total = await page.locator('.total').textContent();
  await page.getByRole('button', { name: 'Add one' }).click();
  await page.waitForTimeout(150);
  results.commerce.cart3Blocked = await page.locator('text=/3\\+ bottles|carrier|quote/i').first().isVisible();
  // Back to 2 bottles and proceed to immediate Checkout
  await page.getByRole('button', { name: 'Remove one' }).click();
  await page.getByRole('button', { name: /Checkout/i }).click();
  await page.waitForTimeout(200);
  results.commerce.checkoutUrl = page.url();

  // Checkout -> Our Story -> Track
  await page.locator('header nav a', { hasText: 'Our story' }).click();
  await page.waitForTimeout(2600);
  await page.screenshot({ path: join(framesDir, '07-story-settled.png') });

  await page.locator('header nav a', { hasText: 'Track parcel' }).click();
  await page.waitForTimeout(1150);
  await page.screenshot({ path: join(framesDir, '08-mid-track-scooter.png') });
  await page.waitForTimeout(1550);
  await page.screenshot({ path: join(framesDir, '09-track-settled.png') });

  // Rapid consecutive clicks + Back/Forward
  await page.locator('header nav a', { hasText: 'Home' }).click();
  await page.waitForTimeout(300);
  await page.locator('header nav a', { hasText: 'Shop' }).click();
  await page.waitForTimeout(2600);
  results.edgeCases.afterRapidClicksUrl = page.url();

  await page.goBack();
  await page.waitForTimeout(300);
  await page.goForward();
  await page.waitForTimeout(300);
  results.edgeCases.backForwardUrl = page.url();
  results.edgeCases.residualCloneCount = await page.locator('.thuli-outgoing-surface').count();

  const videoPath = await page.video()?.path();
  await ctx.close();

  const finalVideoPath = join(videoDir, 'phase1-3-gates.webm');
  if (videoPath) {
    renameSync(videoPath, finalVideoPath);
    copyFileSync(finalVideoPath, join(artifactDir, 'phase1-3-gates.webm'));
  }

  // 2. 6-Viewport Responsive Check (1920, 1440, 1280, 430, 390, 360)
  const viewports = [
    { name: '1920x1080', width: 1920, height: 1080 },
    { name: '1440x900', width: 1440, height: 900 },
    { name: '1280x720', width: 1280, height: 720 },
    { name: '430x932', width: 430, height: 932 },
    { name: '390x844', width: 390, height: 844 },
    { name: '360x800', width: 360, height: 800 },
  ];
  for (const vp of viewports) {
    const vCtx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const vPage = await vCtx.newPage();
    vPage.on('pageerror', (err) => errors.push(`${vp.name} pageerror: ${err.message}`));
    await vPage.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    const skip = vPage.getByRole('button', { name: /Skip Intro/i });
    if (await skip.isVisible().catch(() => false)) {
      await skip.click();
      await vPage.waitForTimeout(200);
    }
    const overflow = await vPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    results.viewports[vp.name] = { overflow };
    await vCtx.close();
  }

  // 3. Reduced Motion Check
  const rmCtx = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  const rmPage = await rmCtx.newPage();
  await rmPage.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await rmPage.waitForTimeout(200);
  results.edgeCases.reducedMotionIntroSkipped = !(await rmPage.getByRole('button', { name: /Skip Intro/i }).isVisible().catch(() => false));
  await rmCtx.close();

  console.log(JSON.stringify({ videoRecorded: Boolean(videoPath), finalVideoPath, results, errors }, null, 2));

  const anyOverflow = Object.values(results.viewports).some((v) => v.overflow);
  if (
    errors.length > 0 ||
    anyOverflow ||
    !results.homeRig?.ok ||
    results.transitions.homeToShop.midShopCloneCount !== 1 ||
    results.transitions.homeToShop.postShopCloneCount !== 0 ||
    results.commerce.bagAfter1 !== 'Bag (1)' ||
    !results.commerce.cart3Blocked ||
    results.edgeCases.residualCloneCount !== 0 ||
    !results.edgeCases.reducedMotionIntroSkipped
  ) {
    process.exitCode = 1;
  }
} finally {
  await browser.close();
}
