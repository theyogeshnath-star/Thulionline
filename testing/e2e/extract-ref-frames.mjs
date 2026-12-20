import { chromium } from '@playwright/test';
import { createReadStream, mkdirSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';

const outDir = join(process.cwd(), 'testing', 'reports', 'ref-frames');
mkdirSync(outDir, { recursive: true });

const server = createServer((req, res) => {
  const name = req.url?.replace('/', '') || '';
  const filePath = join(process.cwd(), 'reference', name);
  try {
    const stat = statSync(filePath);
    const range = req.headers.range;
    if (range) {
      const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
      const start = parseInt(startStr, 10);
      const end = endStr ? parseInt(endStr, 10) : stat.size - 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Content-Type': 'video/mp4',
      });
      createReadStream(filePath, { start, end }).pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': stat.size,
        'Accept-Ranges': 'bytes',
        'Content-Type': 'video/mp4',
      });
      createReadStream(filePath).pipe(res);
    }
  } catch {
    res.writeHead(404);
    res.end();
  }
});

await new Promise((resolve) => server.listen(9005, '127.0.0.1', resolve));

const browser = await chromium.launch({ channel: 'msedge' }).catch(() => chromium.launch());

async function extractFrames(videoFile, prefix, width, height) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  const page = await ctx.newPage();
  const url = `http://127.0.0.1:9005/${videoFile}`;
  await page.setContent(`
    <body style="margin:0;background:#000;display:grid;place-items:center;height:100vh;">
      <video id="v" src="${url}" muted playsinline preload="auto" style="max-width:100vw;max-height:100vh;"></video>
    </body>
  `);
  const duration = await page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const v = document.getElementById('v');
        const ready = () => resolve(v.duration);
        if (v.readyState >= 2) return ready();
        v.oncanplay = ready;
        v.onerror = () => reject(new Error('Video load error'));
        setTimeout(() => reject(new Error('Timeout')), 15000);
      }),
  );
  const times = [1.5, 4, 8, 14, 22, 32, 44, 56, 66].filter((t) => t < duration);
  for (let i = 0; i < times.length; i++) {
    await page.evaluate(
      (time) =>
        new Promise((resolve) => {
          const v = document.getElementById('v');
          const done = () => {
            v.removeEventListener('seeked', done);
            setTimeout(resolve, 120);
          };
          v.addEventListener('seeked', done);
          v.currentTime = time;
          setTimeout(resolve, 2000);
        }),
      times[i],
    );
    await page.screenshot({ path: join(outDir, `${prefix}-t${Math.round(times[i])}.png`) });
  }
  await ctx.close();
}

try {
  await extractFrames('THULI_Desktop_Motion_Concept.mp4', 'desktop', 1280, 720);
  await extractFrames('THULI_Mobile_Motion_Concept.mp4', 'mobile', 430, 844);
  console.log('EXTRACTED_OK');
} finally {
  await browser.close();
  server.close();
}
