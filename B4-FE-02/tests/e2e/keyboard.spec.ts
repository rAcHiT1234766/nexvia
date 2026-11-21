import { expect, test, type Locator, type Page } from '@playwright/test';

// Presses Tab until the target has focus, as someone without a mouse would.
async function tabTo(page: Page, target: Locator) {
  for (let presses = 0; presses < 80; presses += 1) {
    if ((await target.and(page.locator(':focus')).count()) > 0) {
      return;
    }
    await page.keyboard.press('Tab');
  }
  throw new Error(`Tab never reached ${target.toString()}`);
}

// AC-7b: build, configure, validate, simulate and export without a mouse.
test('a keyboard-only user can build, check, simulate and export a workflow', async ({ page }) => {
  await page.goto('/');
  const palette = page.getByRole('complementary', { name: 'Blocks and samples' });
  const inspector = page.getByRole('complementary', { name: 'Inspector' });

  await tabTo(page, palette.getByRole('button', { name: /^Trigger/ }));
  await page.keyboard.press('Enter');
  await tabTo(page, palette.getByRole('button', { name: /^Action/ }));
  await page.keyboard.press('Enter');
  await tabTo(page, inspector.getByRole('textbox', { name: 'URL' }));
  await page.keyboard.type('https://example.com/orders');

  await tabTo(page, page.locator('.react-flow__node').filter({ hasText: 'Trigger' }));
  await page.keyboard.press('Enter');
  await tabTo(page, inspector.getByRole('combobox', { name: 'Next step', exact: true }));
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.react-flow__edge')).toHaveCount(1);

  await tabTo(page, page.getByRole('tab', { name: /Problems/ }));
  await page.keyboard.press('Enter');
  await expect(page.getByText('No problems found')).toBeVisible();

  await tabTo(page, page.getByRole('button', { name: 'Simulate', exact: true }));
  await page.keyboard.press('Enter');
  await expect(page.getByText(/^Completed in 2 steps/)).toBeVisible();

  await tabTo(page, page.getByRole('button', { name: 'Exit simulation' }).first());
  await page.keyboard.press('Enter');
  await tabTo(page, page.getByRole('button', { name: 'Export', exact: true }));
  await page.keyboard.press('Enter');
  const download = page.waitForEvent('download');
  await tabTo(page, page.getByRole('dialog').getByRole('button', { name: /^Download/ }));
  await page.keyboard.press('Enter');
  expect((await download).suggestedFilename()).toBe('untitled-workflow.json');
});
