import { expect, test } from '@playwright/test';

import { canvasNode, openSample } from './helpers.ts';

test('undoes and redoes deleting a step with its connections', async ({ page }) => {
  await openSample(page, 'Invoice approval');
  const archive = canvasNode(page, 'Archive invoice');
  const edges = page.locator('.react-flow__edge');
  const edgeCount = await edges.count();

  await archive.click();
  await page.keyboard.press('Delete');
  await expect(archive).toHaveCount(0);
  await expect(edges).toHaveCount(edgeCount - 1);

  await page.keyboard.press('ControlOrMeta+z');
  await expect(archive).toBeVisible();
  await expect(edges).toHaveCount(edgeCount);

  await page.getByRole('button', { name: 'Redo' }).click();
  await expect(archive).toHaveCount(0);
});
