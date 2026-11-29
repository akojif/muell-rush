import { expect, type Page } from '@playwright/test';

/** Home → PRESS START → city select → profile → menu, as a brand-new player. */
export async function onboard(page: Page, name = 'Tester', city: 'Vienna' | 'Graz' | 'Linz' = 'Graz') {
  await page.goto('/');
  await page.getByRole('button', { name: 'PRESS START' }).click();
  await expect(page.getByText('SELECT YOUR CITY')).toBeVisible();
  // Step through the cards until the wanted city is highlighted (works on phone and desktop).
  for (let i = 0; i < 3 && !(await page.getByText('P1').locator('..').getByText(city.toUpperCase()).count()); i++) {
    await page.keyboard.press('ArrowRight');
  }
  await page.getByRole('button', { name: /^START/ }).click();
  await expect(page.getByText('Who’s playing?')).toBeVisible();
  await page.getByRole('textbox').fill(name);
  await page.locator('button[type=submit]').click();
  await expect(page.getByRole('heading', { name: `Ready, ${name}?` })).toBeVisible();
}

/** Wait until the 3-2-1 countdown is over and the first item can be sorted. */
export async function waitForPlay(page: Page) {
  await expect(page.getByRole('timer').or(page.getByText('NO TIMER'))).toBeVisible();
  await page.waitForTimeout(3600);
}
