import { expect, test, type Locator, type Page } from '@playwright/test';

import { canvasNode, openSample } from './helpers.ts';

async function leftOf(node: Locator): Promise<number> {
  return (await node.boundingBox())?.x ?? Number.NaN;
}

async function dragBy(page: Page, node: Locator, dx: number, dy: number) {
  const box = await node.boundingBox();
  if (!box) {
    throw new Error('The step to drag is not on screen');
  }
  await page.mouse.move(box.x + 20, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(box.x + 20 + dx, box.y + 10 + dy, { steps: 10 });
  await page.mouse.up();
}

test('tidies up a messy workflow, and one undo puts it back', async ({ page }) => {
  await openSample(page, 'Invoice approval');
  const trigger = canvasNode(page, 'Invoice received');
  const archive = canvasNode(page, 'Archive invoice');

  // Move the last step to the left of the first one.
  await dragBy(page, archive, (await leftOf(trigger)) - (await leftOf(archive)) - 120, 80);
  await expect(page.getByRole('button', { name: 'Undo' })).toBeEnabled();
  expect(await leftOf(archive)).toBeLessThan(await leftOf(trigger));

  await page.getByRole('button', { name: 'Tidy up' }).click();
  await expect
    .poll(async () => (await leftOf(archive)) - (await leftOf(trigger)))
    .toBeGreaterThan(0);

  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(async () => (await leftOf(archive)) - (await leftOf(trigger))).toBeLessThan(0);
});
