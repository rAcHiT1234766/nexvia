import { expect, test } from '@playwright/test';

import { bottomPanel, canvasNode } from './helpers.ts';

test('builds a flow by clicking, dragging and connecting, and the problems follow', async ({
  page,
}) => {
  await page.goto('/');
  const palette = page.getByRole('complementary', { name: 'Blocks and samples' });

  await palette.getByRole('button', { name: /^Trigger/ }).click();
  await palette
    .getByRole('button', { name: /^Action/ })
    .dragTo(page.getByRole('main'), { targetPosition: { x: 160, y: 120 } });
  await expect(bottomPanel(page)).toContainText("'Action' isn't connected to anything");

  const output = canvasNode(page, 'Trigger').locator('.react-flow__handle.source');
  const input = canvasNode(page, 'Action').locator('.react-flow__handle.target');
  const inputBox = await input.boundingBox();
  if (!inputBox) {
    throw new Error("The action's input is not on screen.");
  }
  await output.hover();
  await page.mouse.down();
  await page.mouse.move(inputBox.x + inputBox.width / 2, inputBox.y + inputBox.height / 2, {
    steps: 10,
  });
  // Inputs the line can connect to light up while it's being drawn.
  await expect(input).toHaveAttribute('data-can-connect', 'true');
  await page.mouse.up();

  await expect(page.locator('.react-flow__edge')).toHaveCount(1);
  await expect(bottomPanel(page)).not.toContainText("isn't connected");
  await expect(bottomPanel(page)).toContainText("'Action': Enter the URL to call.");
});
