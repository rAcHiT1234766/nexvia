import { expect, test } from '@playwright/test';

import { canvasNode, openSample } from './helpers.ts';

// AC-2a: the summary on the canvas follows the inspector as the rule is typed.
test('updates the summary on the canvas while a rule is edited', async ({ page }) => {
  await openSample(page, 'Invoice approval');
  const check = canvasNode(page, 'Amount over 10,000?');
  await expect(check).toContainText('trigger.invoice.amount > 10000');

  await check.click();
  const rule = page.getByRole('group', { name: 'Rule 1' });
  await rule.getByRole('combobox', { name: 'Operator' }).selectOption({ label: 'is at least' });
  await rule.getByRole('textbox', { name: 'Value' }).fill('5000');

  await expect(check).toContainText('trigger.invoice.amount ≥ 5000');
});
