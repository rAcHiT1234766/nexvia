import { expect, test } from '@playwright/test';

import { bottomPanel, canvasNode, openSample } from './helpers.ts';

test('runs a large invoice down the Yes path', async ({ page }) => {
  await openSample(page, 'Invoice approval');
  await bottomPanel(page).getByRole('tab', { name: 'Simulation' }).click();
  const largeInvoice = { invoice: { id: 'INV-9', amount: 25000 }, approver: { email: 'a@b.co' } };
  await page.getByLabel('Mock event').fill(JSON.stringify(largeInvoice));

  await page.getByRole('button', { name: 'Run simulation' }).click();
  const steps = page.getByRole('list', { name: 'Steps' }).getByRole('listitem');

  await expect(bottomPanel(page)).toContainText('Completed in 6 steps');
  await expect(steps).toHaveCount(6);
  await expect(steps.nth(1)).toContainText('Amount over 10,000?Yes');
  await expect(steps.nth(2)).toContainText('Ask manager to approve');

  // Jumping to the last step shows the whole run on the canvas.
  await steps.last().getByRole('button').click();
  await expect(canvasNode(page, 'Ask manager to approve')).toContainText('Completed');
  await expect(canvasNode(page, 'Archive invoice')).toContainText('Current step');
});

// FR-5.10: nothing can change the workflow while a run is shown, and leaving the run unlocks it.
test('locks editing while a run is shown', async ({ page }) => {
  await openSample(page, 'Invoice approval');
  const editingControls = [
    page.getByRole('region', { name: 'Blocks' }).getByRole('button', { name: /^Action/ }),
    page.getByRole('button', { name: 'Tidy up' }),
  ];
  const workflowName = page.getByRole('textbox', { name: 'Workflow name' });

  await bottomPanel(page).getByRole('tab', { name: 'Simulation' }).click();
  await page.getByRole('button', { name: 'Run simulation' }).click();
  for (const control of editingControls) {
    await expect(control).toBeDisabled();
  }
  await expect(workflowName).not.toBeEditable();

  await page.getByRole('button', { name: 'Exit simulation' }).first().click();
  for (const control of editingControls) {
    await expect(control).toBeEnabled();
  }
  await expect(workflowName).toBeEditable();
});
