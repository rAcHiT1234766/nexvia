import { chromium, type Browser, type Page } from '@playwright/test';

import { toSpec } from '@/domain/spec/toSpec';
import { generateLargeWorkflow } from '@/domain/testing/largeWorkflow';

// Measures how smoothly the canvas pans, drags and zooms with large workflows. Run it against a
// production build: npm run build && npm run preview, then npm run measure:canvas.
const baseUrl = process.argv[2] ?? 'http://localhost:4173/';
const SIZES = [200, 500];
const VIEWPORT = { width: 1440, height: 900 };

interface FrameSummary {
  fps: number;
  slowestFrameMs: number;
  longFrames: number;
}

// Runs in the page: records the time of every animation frame for the given duration.
function recordFrameTimes(durationMs: number): Promise<number[]> {
  return new Promise((resolve) => {
    const times: number[] = [];
    const onFrame = (time: number) => {
      times.push(time);
      if ((times[0] ?? time) + durationMs > time) {
        requestAnimationFrame(onFrame);
      } else {
        resolve(times);
      }
    };
    requestAnimationFrame(onFrame);
  });
}

function summarize(times: number[]): FrameSummary {
  const gaps = times.slice(1).map((time, index) => time - (times[index] ?? time));
  const totalMs = (times.at(-1) ?? 0) - (times[0] ?? 0);
  return {
    fps: Math.round((gaps.length / totalMs) * 1000),
    slowestFrameMs: Math.round(Math.max(...gaps)),
    // Frames over 50 ms are the ones people notice as a stutter.
    longFrames: gaps.filter((gap) => gap > 50).length,
  };
}

// Records frames while the interaction runs, so the numbers cover exactly that interaction.
async function measureWhile(page: Page, interact: () => Promise<void>): Promise<FrameSummary> {
  const frames = page.evaluate(recordFrameTimes, 1500);
  await interact();
  return summarize(await frames);
}

async function dragInSteps(
  page: Page,
  from: { x: number; y: number },
  by: { x: number; y: number },
) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  for (let step = 1; step <= 50; step += 1) {
    await page.mouse.move(from.x + (by.x * step) / 50, from.y + (by.y * step) / 50);
    await page.waitForTimeout(16);
  }
  await page.mouse.up();
}

// A fresh context for each size, so the canvas starts empty and the import isn't questioned.
async function measureSize(browser: Browser, size: number) {
  const result = toSpec(generateLargeWorkflow(size), new Date().toISOString());
  if (!result.ok) {
    throw new Error(result.errors.join('\n'));
  }
  const context = await browser.newContext({ viewport: VIEWPORT });
  const page = await context.newPage();
  // tsx wraps functions in __name() to keep their names, so the page needs it to run them.
  await page.addInitScript('globalThis.__name = (target) => target;');
  await page.goto(baseUrl);

  const started = Date.now();
  await page.locator('input[type="file"]').setInputFiles({
    name: `large-${size}.json`,
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(result.spec)),
  });
  await page
    .locator('.react-flow__node')
    .nth(size - 1)
    .waitFor({ state: 'attached' });
  const loadMs = Date.now() - started;
  // Validation runs just after a change, so it's left to finish before the interactions start.
  await page.waitForTimeout(1000);

  const canvas = await page.getByRole('main').boundingBox();
  if (!canvas) {
    throw new Error('The canvas is not on screen.');
  }
  const centre = { x: canvas.x + canvas.width / 2, y: canvas.y + canvas.height / 2 };
  // Fitting the view leaves a margin, so the pane's left edge is free to grab.
  const pan = await measureWhile(page, () =>
    dragInSteps(page, { x: canvas.x + 8, y: centre.y }, { x: 400, y: 0 }),
  );
  const nodeBox = await page
    .locator('.react-flow__node')
    .nth(Math.floor(size / 2))
    .boundingBox();
  if (!nodeBox) {
    throw new Error('The node to drag is not on screen.');
  }
  const drag = await measureWhile(page, () =>
    dragInSteps(page, { x: nodeBox.x + 20, y: nodeBox.y + 10 }, { x: 150, y: 100 }),
  );
  await page.mouse.move(centre.x, centre.y);
  const zoom = await measureWhile(page, async () => {
    for (const deltaY of [-120, -120, -120, -120, 120, 120, 120, 120]) {
      await page.mouse.wheel(0, deltaY);
      await page.waitForTimeout(80);
    }
  });
  await context.close();
  return { loadMs, pan, drag, zoom };
}

const browser = await chromium.launch();
const format = ({ fps, slowestFrameMs, longFrames }: FrameSummary) =>
  `${fps} fps, slowest ${slowestFrameMs} ms, ${longFrames} long`;
const lines = ['| Steps | Load | Pan | Drag a step | Zoom |', '| --- | --- | --- | --- | --- |'];
for (const size of SIZES) {
  const { loadMs, pan, drag, zoom } = await measureSize(browser, size);
  lines.push(`| ${size} | ${loadMs} ms | ${format(pan)} | ${format(drag)} | ${format(zoom)} |`);
}
await browser.close();
process.stdout.write(`${lines.join('\n')}\n`);
