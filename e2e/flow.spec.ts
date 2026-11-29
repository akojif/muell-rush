import { expect, test } from '@playwright/test';
import { onboard, waitForPlay } from './helpers';

test('home page is simple and offers PRESS START', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Müll Rush' })).toBeVisible();
  await expect(page.getByText('Depends on where you live.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'PRESS START' })).toBeVisible();
  // Escape from city select returns home.
  await page.getByRole('button', { name: 'PRESS START' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'PRESS START' })).toBeVisible();
});

test('new player: onboarding, tutorial, first sort', async ({ page }) => {
  await onboard(page, 'Tester', 'Graz');
  await expect(page.getByText('Graz').first()).toBeVisible();

  await page.getByRole('button', { name: /Classic/ }).click();
  const tutorial = page.getByRole('dialog', { name: 'HOW TO PLAY' });
  await expect(tutorial).toBeVisible();
  await expect(tutorial).toContainText('Graz has its own rules:');
  // The round does not start behind the tutorial.
  await page.waitForTimeout(1500);
  await expect(page.getByRole('timer')).toHaveAccessibleName('60 s');

  await tutorial.getByRole('button', { name: /LET’S GO/ }).click();
  await expect(tutorial).toBeHidden();
  await waitForPlay(page);

  // Any bin: either the score goes up or a life is lost.
  const lives = page.getByLabel(/LIVES: \d/);
  await page.locator('[data-bin]').first().click();
  await expect(async () => {
    const score = Number(await page.locator('header b').first().textContent());
    const label = (await lives.getAttribute('aria-label')) ?? '';
    expect(score > 0 || label.endsWith('2')).toBe(true);
  }).toPass({ timeout: 5000 });
});

test('tutorial is only shown once', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: /Practice/ }).click();
  await page.getByRole('dialog', { name: 'HOW TO PLAY' }).getByRole('button', { name: /LET’S GO/ }).click();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.goto('/');
  await page.getByRole('button', { name: /Continue as Tester/ }).click();
  await page.getByRole('button', { name: /Practice/ }).click();
  await page.waitForTimeout(800);
  await expect(page.getByRole('dialog', { name: 'HOW TO PLAY' })).toHaveCount(0);
});

test('practice round explains every item', async ({ page }) => {
  await onboard(page);
  await page.getByRole('button', { name: /Practice/ }).click();
  await page.getByRole('button', { name: /LET’S GO/ }).click();
  await waitForPlay(page);
  await page.locator('[data-bin]').first().click();
  await expect(page.getByRole('button', { name: /NEXT ITEM/ })).toBeVisible();
  await page.getByRole('button', { name: /NEXT ITEM/ }).click();
  await expect(page.getByRole('button', { name: /NEXT ITEM/ })).toBeHidden();
});

test('returning player continues straight to the menu', async ({ page }) => {
  await onboard(page, 'Mia');
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'PRESS START' })).toHaveCount(0);
  await page.getByRole('button', { name: /Continue as Mia/ }).click();
  await expect(page.getByRole('heading', { name: 'Ready, Mia?' })).toBeVisible();
});

test('works offline after the first visit', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForTimeout(500);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('button', { name: 'PRESS START' })).toBeVisible();
});
