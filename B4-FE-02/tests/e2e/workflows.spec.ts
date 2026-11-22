import { expect, test, type Page } from '@playwright/test';

import { openSample } from './helpers.ts';

async function openWorkflowsDialog(page: Page) {
  await page.getByRole('button', { name: 'Workflows' }).click();
  return page.getByRole('dialog', { name: 'Workflows' });
}

test('keeps several workflows, each with its own draft, through a reload', async ({ page }) => {
  await openSample(page, 'Invoice approval');
  const steps = page.locator('.react-flow__node');

  await (await openWorkflowsDialog(page)).getByRole('button', { name: 'New workflow' }).click();
  await expect(steps).toHaveCount(0);
  await page.getByRole('button', { name: 'Add a trigger' }).click();
  await page.getByRole('textbox', { name: 'Workflow name' }).fill('Lead follow-up');

  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Workflow name' })).toHaveValue('Lead follow-up');
  await expect(steps).toHaveCount(1);

  const dialog = await openWorkflowsDialog(page);
  await expect(dialog.getByRole('listitem')).toHaveText([
    /Lead follow-up1 stepOpen now/,
    /Invoice approval6 steps/,
  ]);
  await dialog.getByRole('button', { name: 'Open Invoice approval' }).click();
  await expect(steps).toHaveCount(6);

  await (
    await openWorkflowsDialog(page)
  )
    .getByRole('button', { name: 'Delete Lead follow-up' })
    .click();
  await page.getByRole('button', { name: 'Delete workflow' }).click();
  await expect(dialog.getByRole('listitem')).toHaveText([/Invoice approval6 stepsOpen now/]);
});
