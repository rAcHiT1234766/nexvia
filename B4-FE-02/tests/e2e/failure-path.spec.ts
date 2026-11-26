import { expect, test } from '@playwright/test';

import { bottomPanel, canvasNode, openSample } from './helpers.ts';

test('carries on down the failure path when a step fails', async ({ page }) => {
  await openSample(page, 'Order fulfilment');
  await canvasNode(page, 'Create shipment').click();
  await page
    .getByRole('complementary', { name: 'Inspector' })
    .getByLabel('Status code')
    .fill('503');

  await bottomPanel(page).getByRole('tab', { name: 'Simulation' }).click();
  await page.getByRole('button', { name: 'Run simulation' }).click();
  const steps = page.getByRole('list', { name: 'Steps' }).getByRole('listitem');

  await expect(bottomPanel(page)).toContainText('Completed in 5 steps');
  await expect(steps.nth(3)).toContainText('Create shipmentOn failure');
  await expect(steps.last()).toContainText('Alert shipping team');

  await steps.last().getByRole('button').click();
  await expect(canvasNode(page, 'Create shipment')).toContainText('Failed');
  await expect(canvasNode(page, 'Alert shipping team')).toContainText('Current step');
  await expect(canvasNode(page, 'Send confirmation')).not.toContainText('Completed');
});
