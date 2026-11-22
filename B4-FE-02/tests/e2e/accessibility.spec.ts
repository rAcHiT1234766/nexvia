import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import { openSample } from './helpers.ts';

// Playwright's Firefox build crashes when axe reads a region's aria-labelledby elements after
// Playwright has looked that region up by name. docs/AUDIT.md records a Firefox run without it.
test.skip(({ browserName }) => browserName === 'firefox', "axe crashes Playwright's Firefox");

// AC-7c: no serious or critical axe violations on the main screens.
async function seriousViolations(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations
    .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
    .map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(' | ')}`);
}

test('a blank canvas', async ({ page }) => {
  await page.goto('/');
  expect(await seriousViolations(page)).toEqual([]);
});

test('the editor with the Problems tab', async ({ page }) => {
  await openSample(page, 'Invoice approval');
  await page.locator('.react-flow__node').nth(1).click();

  expect(await seriousViolations(page)).toEqual([]);
});

test('the Simulation tab', async ({ page }) => {
  await openSample(page, 'Invoice approval');
  await page.getByRole('button', { name: 'Simulate', exact: true }).click();
  await page.getByRole('button', { name: 'Pause' }).click();

  expect(await seriousViolations(page)).toEqual([]);
});

test('the History tab', async ({ page }) => {
  await openSample(page, 'Invoice approval');
  await page.getByRole('button', { name: 'Save version' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Save version' }).click();
  await page.getByRole('tab', { name: /History/ }).click();

  expect(await seriousViolations(page)).toEqual([]);
});

test('the export dialog', async ({ page }) => {
  await openSample(page, 'Invoice approval');
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Export workflow' })).toBeVisible();

  expect(await seriousViolations(page)).toEqual([]);
});

test('the workflows dialog', async ({ page }) => {
  await openSample(page, 'Invoice approval');
  await page
    .getByRole('region', { name: 'Samples' })
    .getByRole('button', { name: /^Order/ })
    .click();
  await page.getByRole('button', { name: 'Workflows' }).click();
  await expect(page.getByRole('dialog', { name: 'Workflows' })).toBeVisible();

  expect(await seriousViolations(page)).toEqual([]);
});
