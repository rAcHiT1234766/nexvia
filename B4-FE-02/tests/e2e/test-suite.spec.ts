import { expect, test, type Page } from '@playwright/test';

import { bottomPanel, canvasNode, openSample } from './helpers.ts';

async function saveTestCase(page: Page, name: string, event: unknown) {
  await page.getByLabel('Mock event').fill(JSON.stringify(event));
  await page.getByRole('button', { name: 'Save current event' }).click();
  const dialog = page.getByRole('dialog', { name: 'Save test case' });
  await dialog.getByLabel('Name').fill(name);
  await dialog.getByRole('button', { name: 'Save test case' }).click();
}

test('checks the saved test cases after each edit and shows the paths they miss', async ({
  page,
}) => {
  await openSample(page, 'Invoice approval');
  await bottomPanel(page).getByRole('tab', { name: 'Simulation' }).click();
  const testCases = page.getByRole('region', { name: 'Saved test cases' });
  const approver = { email: 'a@b.co' };

  await saveTestCase(page, 'Large invoice', { invoice: { id: 'INV-9', amount: 25000 }, approver });
  await testCases.getByRole('button', { name: 'Expect this result for Large invoice' }).click();
  await expect(testCases).toContainText('Passed: the run completed at Archive invoice.');
  await expect(testCases).toContainText('Tests cover 1 of 2 paths and reach 6 of 6 steps.');

  await testCases.getByRole('button', { name: 'Show untested paths' }).click();
  await expect(page.getByRole('main')).toContainText('No test reaches 1 path');

  await saveTestCase(page, 'Small invoice', { invoice: { id: 'INV-3', amount: 90 }, approver });
  await expect(testCases).toContainText('Tests cover 2 of 2 paths and reach 6 of 6 steps.');
  await expect(page.getByRole('main')).toContainText('Every path and step is tested');

  // A failing step with no failure path now ends the large invoice's run early.
  await canvasNode(page, 'Ask manager to approve').click();
  await page
    .getByRole('complementary', { name: 'Inspector' })
    .getByLabel('Status code')
    .fill('500');
  await expect(testCases).toContainText(
    'Failed: the run failed at Ask manager to approve, but it should have completed at Archive invoice.',
  );
});
