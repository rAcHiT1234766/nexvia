import { expect, test } from '@playwright/test';

import { openSample } from './helpers.ts';

test.skip(
  ({ browserName }) => browserName === 'firefox',
  "Playwright can't grant clipboard access in Firefox",
);

test('opens a copied link in a fresh browser with the same workflow', async ({
  page,
  context,
  browser,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openSample(page, 'Order fulfilment');
  const stepCount = await page.locator('.react-flow__node').count();

  await page.getByRole('button', { name: 'Export' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Copy link' }).click();
  await expect(page.getByText('Copied a link that opens this workflow')).toBeVisible();
  const link = await page.evaluate<string>('navigator.clipboard.readText()');

  const freshContext = await browser.newContext();
  const freshPage = await freshContext.newPage();
  await freshPage.goto(link);

  await expect(freshPage.getByText('Opened the shared workflow "Order fulfilment".')).toBeVisible();
  await expect(freshPage.locator('.react-flow__node')).toHaveCount(stepCount);
  expect(new URL(freshPage.url()).hash).toBe('');
  await freshContext.close();
});

test('explains a damaged link and leaves the canvas as it was', async ({ page }) => {
  await page.goto('/#workflow=not-a-real-workflow');

  await expect(page.getByText("Couldn't open the shared link.")).toBeVisible();
  await expect(page.getByRole('region', { name: 'Get started' })).toBeVisible();
});
