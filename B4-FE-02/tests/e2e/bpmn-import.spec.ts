import { expect, test, type Page } from '@playwright/test';

import { bottomPanel } from './helpers.ts';

async function importFile(page: Page, path: string) {
  const fileChooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Import' }).click();
  await (await fileChooser).setFiles(path);
}

test('imports BPMN diagrams and names the parts it leaves out', async ({ page }) => {
  await page.goto('/');

  await importFile(page, 'tests/fixtures/bpmn/invoice-approval.bpmn');
  await expect(page.getByText('Imported "Invoice approval".')).toBeVisible();
  await expect(page.locator('.react-flow__node')).toHaveCount(6);
  await expect(page.locator('.react-flow__edge')).toHaveCount(6);
  // BPMN tasks don't say which API to call, so that's left to fill in.
  await expect(bottomPanel(page)).toContainText("'Prepare bank transfer': Enter the URL to call.");

  await importFile(page, 'tests/fixtures/bpmn/order-handling.bpmn');
  await page.getByRole('button', { name: 'Replace workflow' }).click();
  await expect(
    page.getByText(
      'left out: boundary event "Reservation timed out", parallel gateway "Ship and bill" and parallel gateway.',
      { exact: false },
    ),
  ).toBeVisible();
  await expect(page.locator('.react-flow__node')).toHaveCount(5);
});
