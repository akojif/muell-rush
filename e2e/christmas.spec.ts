import { expect, test } from '@playwright/test';
import { onboard } from './helpers';

test.describe('Christmas edition', () => {
  test('in December: snow, edition note and festive items in Sorting A–Z', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-20T10:00:00Z') });
    await onboard(page, 'Noel', 'Linz');
    await page.getByRole('button', { name: /Sorting A–Z/ }).click();
    await page.getByRole('button', { name: /Christmas edition/ }).click();
    const tree = page.locator('article', { hasText: 'Christmas tree (undecorated)' });
    await expect(tree).toContainText('Organic');
    await expect(page.locator('article')).toHaveCount(6);

    await page.goto('/');
    await expect(page.getByText('🎄 Christmas edition until 6 January')).toBeVisible();
  });

  test('outside the season nothing festive shows', async ({ page }) => {
    await page.clock.install({ time: new Date('2027-02-10T10:00:00Z') });
    await onboard(page, 'Mara', 'Graz');
    await page.getByRole('button', { name: /Sorting A–Z/ }).click();
    await expect(page.getByRole('button', { name: /Christmas edition/ })).toHaveCount(0);
    await expect(page.locator('article', { hasText: 'Christmas tree' })).toHaveCount(0);
  });
});
