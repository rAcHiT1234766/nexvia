import { expect, test } from '@playwright/test';

import { bottomPanel, canvasNode, openSample } from './helpers.ts';

test('reports a loop as soon as it is made and clears it once fixed', async ({ page }) => {
  await openSample(page, 'Invoice approval');
  const status = page.getByRole('banner').getByRole('status');
  const archive = canvasNode(page, 'Archive invoice');
  const nextStep = page.getByRole('combobox', { name: 'Next step', exact: true });
  await expect(status).toHaveText('Valid');

  await archive.click();
  await nextStep.selectOption({ label: 'Prepare bank transfer' });

  await expect(bottomPanel(page)).toContainText(/form a loop, so the workflow would never finish/);
  await expect(status).toHaveText('1 error');
  await expect(archive).toContainText('1 problem');

  await nextStep.selectOption({ label: 'None, the run ends here' });

  await expect(bottomPanel(page)).toContainText('No problems found');
  await expect(status).toHaveText('Valid');
  await expect(archive).not.toContainText('problem');
});
