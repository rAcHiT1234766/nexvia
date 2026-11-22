import type { Page } from '@playwright/test';

export async function openSample(page: Page, name: string) {
  await page.goto('/');
  await page.getByRole('region', { name: 'Get started' }).getByRole('button', { name }).click();
}

// Steps on the canvas have no accessible name, so they're found by the name on the card.
export function canvasNode(page: Page, name: string) {
  return page.locator('.react-flow__node').filter({ has: page.getByText(name, { exact: true }) });
}

export function bottomPanel(page: Page) {
  return page.getByRole('region', { name: 'Problems, simulation and history' });
}
