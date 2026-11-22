import { expect, test, type Page } from '@playwright/test';

import { bottomPanel, canvasNode, openSample } from './helpers.ts';

async function saveVersion(page: Page, message: string) {
  await page.getByRole('button', { name: 'Save version' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('What changed? (optional)').fill(message);
  await dialog.getByRole('button', { name: 'Save version' }).click();
}

test('saves versions, compares them and rolls back to the first', async ({ page }) => {
  await openSample(page, 'Invoice approval');
  const condition = canvasNode(page, 'Amount over 10,000?');

  await saveVersion(page, 'First version');
  await condition.click();
  await page.getByRole('complementary', { name: 'Inspector' }).getByLabel('Value').fill('5000');
  await saveVersion(page, 'Lower the limit');
  await expect(condition).toContainText('> 5000');

  await bottomPanel(page)
    .getByRole('tab', { name: /History/ })
    .click();
  await page.getByRole('button', { name: 'Compare v1' }).click();
  const compare = page.getByRole('dialog', { name: 'Compare versions' });
  await expect(compare).toContainText("Changed 'Amount over 10,000?'");
  await compare.getByRole('button', { name: 'Close' }).click();

  await page.getByRole('button', { name: 'Restore v1' }).click();

  await expect(page.getByText('Restored v1 as v3.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Compare v3' })).toBeVisible();
  await expect(condition).toContainText('> 10000');
});
