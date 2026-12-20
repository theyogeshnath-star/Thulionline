import { chromium } from '@playwright/test';
import { copyFileSync, mkdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';

const baseUrl = process.env.PREVIEW_URL || 'http://localhost:9001';
const outDir = join(process.cwd(), 'testing', 'reports');
const videoDir = join(outDir, 'videos');
const framesDir = join(outDir, 'phase1-4-frames');
const artifactDir =
  'C:/Users/Yogesh Nath/.gemini/antigravity/brain/8b47e771-7208-43a8-8c3c-d4ccca0b5b66';

mkdirSync(videoDir, { recursive: true });
mkdirSync(framesDir, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const boundaryViolations = [];
const summary = {
  viewports: {},
  superheroChecks: {},
  transitionChecks: {},
  commerce: {},
  edgeCases: {},
};

async function checkTransitionFrame(page, label) {
  const check = await page.evaluate(() => {
    const header = document.querySelector('header');
    const viewport = document.querySelector('.thuli-motion-viewport');
    const bag = document.querySelector('[data-thuli-bag="true"]');
    const navOverlay = document.querySelector('.thuli-nav-transition');
    const navSvgs = navOverlay ? Array.from(navOverlay.querySelectorAll('svg')) : [];

    const headerRect = header ? header.getBoundingClientRect() : null;
    const vpRect = viewport ? viewport.getBoundingClientRect() : null;
    const bagRect = bag ? bag.getBoundingClientRect() : null;

    const svgOverlapsHeader = navSvgs.some((svg) => {
      const r = svg.getBoundingClientRect();
      // With clip-path: inset(0) on .thuli-motion-viewport, any visual overlap is clipped,
      // AND we also verify the viewport itself starts at or below header.bottom
      return vpRect ? vpRect.top < (headerRect?.bottom ?? 0) - 2 : r.top < (headerRect?.bottom ?? 0) - 2;
    });

    const visibleScooters = Array.from(document.querySelectorAll('svg[aria-label*="scooter" i], .thuli-scooter-scene svg.thuli-rig')).filter(
      (el) => {
        const handoff = el.closest('.thuli-track-scene-handoff');
        const op = handoff ? parseFloat(window.getComputedStyle(handoff).opacity) : parseFloat(window.getComputedStyle(el).opacity);
        return op > 0.1;
      },
    ).length;

    return {
      headerBottom: headerRect ? Math.round(headerRect.bottom) : 0,
      viewportTop: vpRect ? Math.round(vpRect.top) : 0,
      svgOverlapsHeader,
      bagVisible: Boolean(bagRect && bagRect.width > 20 && bagRect.height > 20),
      visibleScooters,
      hasPaperTear: Boolean(document.querySelector('.thuli-paper-tear-mask, .thuli-paper-tear-edge')),
    };
  });

  if (check.svgOverlapsHeader) {
    boundaryViolations.push(`${label}: motion viewport/SVG overlapped header (${check.viewportTop} < ${check.headerBottom})`);
  }
  if (!check.bagVisible) {
    boundaryViolations.push(`${label}: Bag button not visible`);
  }
  if (check.hasPaperTear) {
    boundaryViolations.push(`${label}: Legacy paper-tear element found`);
  }
  return check;
}

try {
  // 1. Desktop 1280x720 Video + 0%-100% Frame Captures
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: videoDir, size: { width: 1280, height: 720 } },
  });
  const page = await ctx.newPage();
  page.on('pageerror', (err) => errors.push(`Desktop pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`Desktop console.error: ${msg.text()}`);
  });

  // Superhero Opening: capture 0%..100% (every 300ms for 3.0s)
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  for (let pct = 0; pct <= 100; pct += 10) {
    await page.screenshot({ path: join(framesDir, `intro-${String(pct).padStart(3, '0')}.png`) });
    if (pct === 0) {
      summary.superheroChecks.noTownBuildings = await page.evaluate(
        () => !document.querySelector('.thuli-superhero-overlay svg[aria-label*="Tamil town" i]'),
      );
    }
    if (pct < 100) {
      await page.waitForTimeout(300);
    }
  }
  await page.waitForTimeout(400);

  // Home -> Shop: capture 0%..100% (every ~225ms for 2.25s)
  await page.locator('header nav a', { hasText: 'Shop' }).click();
  for (let pct = 0; pct <= 100; pct += 10) {
    const check = await checkTransitionFrame(page, `shop-${pct}%`);
    if (pct === 50) {
      summary.transitionChecks.shopMid = check;
    }
    await page.screenshot({ path: join(framesDir, `shop-${String(pct).padStart(3, '0')}.png`) });
    if (pct < 100) {
      await page.waitForTimeout(230);
    }
  }
  await page.waitForTimeout(300);
  summary.transitionChecks.shopPostCloneCount = await page.locator('.thuli-outgoing-surface').count();

  // Add to Bag (bottle throw clears Bag pill) -> Cart ₹310 / ₹560 / 3+ blocked -> Checkout
  await page.getByRole('button', { name: /Add to bag/i }).click();
  await page.waitForTimeout(1150);
  summary.commerce.bagAfter1 = await page.locator('[data-thuli-bag="true"]').textContent();

  await page.locator('[data-thuli-bag="true"]').click();
  await page.waitForTimeout(2500);
  summary.commerce.cart1Total = await page.locator('.total').textContent();
  await page.getByRole('button', { name: 'Add one' }).click();
  await page.waitForTimeout(120);
  summary.commerce.cart2Total = await page.locator('.total').textContent();
  await page.getByRole('button', { name: 'Add one' }).click();
  await page.waitForTimeout(120);
  summary.commerce.cart3Blocked = await page.locator('text=/3\\+ bottles|carrier|quote/i').first().isVisible();
  await page.getByRole('button', { name: 'Remove one' }).click();
  await page.getByRole('button', { name: /Checkout/i }).click();
  await page.waitForTimeout(150);
  summary.commerce.checkoutUrl = page.url();

  // Our Story -> Track Parcel: capture 0%..100% and verify single scooter handoff
  await page.locator('header nav a', { hasText: 'Our story' }).click();
  await page.waitForTimeout(2500);

  await page.locator('header nav a', { hasText: 'Track parcel' }).click();
  let maxScootersDuringTrack = 0;
  for (let pct = 0; pct <= 100; pct += 10) {
    const check = await checkTransitionFrame(page, `track-${pct}%`);
    if (check.visibleScooters > maxScootersDuringTrack) {
      maxScootersDuringTrack = check.visibleScooters;
    }
    await page.screenshot({ path: join(framesDir, `track-${String(pct).padStart(3, '0')}.png`) });
    if (pct < 100) {
      await page.waitForTimeout(230);
    }
  }
  await page.waitForTimeout(400);
  summary.transitionChecks.maxScootersDuringTrack = maxScootersDuringTrack;
  summary.transitionChecks.trackPostCloneCount = await page.locator('.thuli-outgoing-surface').count();

  // Rapid clicks & Back/Forward
  await page.locator('header nav a', { hasText: 'Home' }).click();
  await page.waitForTimeout(250);
  await page.locator('header nav a', { hasText: 'Shop' }).click();
  await page.waitForTimeout(2500);
  summary.edgeCases.afterRapidUrl = page.url();
  await page.goBack();
  await page.waitForTimeout(250);
  await page.goForward();
  await page.waitForTimeout(250);
  summary.edgeCases.residualClones = await page.locator('.thuli-outgoing-surface').count();

  const videoPath = await page.video()?.path();
  await ctx.close();

  const finalVideoPath = join(videoDir, 'phase1-4-boundary-qa.webm');
  if (videoPath) {
    renameSync(videoPath, finalVideoPath);
    copyFileSync(finalVideoPath, join(artifactDir, 'phase1-4-boundary-qa.webm'));
  }

  // 2. All 6 Viewports (1920, 1440, 1280, 430, 390, 360)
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
    summary.viewports[vp.name] = { overflow };
    await vCtx.close();
  }

  // 3. Reduced Motion
  const rmCtx = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  const rmPage = await rmCtx.newPage();
  await rmPage.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await rmPage.waitForTimeout(200);
  summary.edgeCases.reducedMotionIntroSkipped = !(await rmPage.getByRole('button', { name: /Skip Intro/i }).isVisible().catch(() => false));
  await rmCtx.close();

  console.log(JSON.stringify({ videoRecorded: Boolean(videoPath), finalVideoPath, summary, boundaryViolations, errors }, null, 2));

  const anyOverflow = Object.values(summary.viewports).some((v) => v.overflow);
  if (
    errors.length > 0 ||
    boundaryViolations.length > 0 ||
    anyOverflow ||
    !summary.superheroChecks.noTownBuildings ||
    summary.transitionChecks.shopPostCloneCount !== 0 ||
    summary.transitionChecks.trackPostCloneCount !== 0 ||
    summary.transitionChecks.maxScootersDuringTrack > 1 ||
    summary.commerce.bagAfter1 !== 'Bag (1)' ||
    !summary.commerce.cart3Blocked ||
    summary.edgeCases.residualClones !== 0 ||
    !summary.edgeCases.reducedMotionIntroSkipped
  ) {
    process.exitCode = 1;
  }
} finally {
  await browser.close();
}
