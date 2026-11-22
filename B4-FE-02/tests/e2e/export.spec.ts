import { readFile } from 'node:fs/promises';

import { expect, test } from '@playwright/test';

import { openSample } from './helpers.ts';

test('downloads the workflow as a spec file', async ({ page }) => {
  await openSample(page, 'Order fulfilment');
  const stepCount = await page.locator('.react-flow__node').count();

  await page.getByRole('button', { name: 'Export', exact: true }).click();
  const downloading = page.waitForEvent('download');
  await page
    .getByRole('dialog', { name: 'Export workflow' })
    .getByRole('button', { name: /^Download/ })
    .click();
  const download = await downloading;

  expect(download.suggestedFilename()).toBe('order-fulfilment.json');
  const spec: unknown = JSON.parse(await readFile(await download.path(), 'utf8'));
  expect(spec).toMatchObject({ specVersion: '1.1.0', name: 'Order fulfilment' });
  expect(spec).toHaveProperty('nodes.length', stepCount);
});
