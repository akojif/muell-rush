import { expect, test, type Page } from '@playwright/test';
import { onboard } from './helpers';

/** Seed a returning player who played the daily challenge on the given days ago (UTC). */
async function seedPlayer(page: Page, daysAgo: number[]) {
  await page.addInitScript((ago: number[]) => {
    if (localStorage.getItem('muellrush:v2')) return;
    const day = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);
    const id = 'p1';
    localStorage.setItem('muellrush:v2', JSON.stringify({
      version: 2,
      activePlayerId: id,
      leaderboard: [],
      players: {
        [id]: {
          id, name: 'Lea', avatar: '🦔', createdAt: new Date().toISOString(),
          settings: { sound: false, vibration: false, reducedMotion: true, language: 'en', city: 'linz', tutorialDone: true },
          stats: { gamesPlayed: ago.length, totalCorrect: 10, attempts: 12, longestStreak: 4, dailyDates: ago.map(day), achievements: {}, cities: {} },
        },
      },
    }));
  }, daysAgo);
}

test('a streak at risk is shown on the home screen and in the menu', async ({ page }) => {
  await seedPlayer(page, [1, 2, 3]);
  await page.goto('/');
  const resume = page.getByRole('button', { name: /Continue as Lea/ });
  await expect(resume).toContainText('🔥 3 · Play today to keep your streak');
  await resume.click();
  await expect(page.getByRole('button', { name: /Daily challenge/ })).toContainText('3-day streak · Play today to keep it');
});

test('daily challenge: streak on the results screen and a Wordle-style share', async ({ page }) => {
  test.setTimeout(120_000);
  await page.addInitScript(() => {
    // Capture the share sheet instead of opening it.
    Object.defineProperty(navigator, 'share', { configurable: true, value: async (data: { text?: string }) => { (window as unknown as { __shared: string }).__shared = data.text ?? ''; } });
  });
  await onboard(page, 'Ida', 'Vienna');
  await page.getByRole('button', { name: /Daily challenge/ }).click();
  await page.getByRole('button', { name: /LET’S GO/ }).click();
  // Tap the same bin until the round ends (wrong answers cost lives).
  const results = page.getByRole('button', { name: /Play again/i });
  for (let i = 0; i < 200 && !(await results.isVisible()); i++) {
    await page.locator('[data-bin]').first().click({ timeout: 1000 }).catch(() => {});
    await page.waitForTimeout(250);
  }
  await expect(results).toBeVisible();
  await expect(page.getByText('🔥 1-day streak')).toBeVisible();

  await page.getByRole('button', { name: /SHARE/ }).click();
  await expect(page.getByText('Shared!')).toBeVisible();
  const text = await page.evaluate(() => (window as unknown as { __shared: string }).__shared);
  expect(text).toMatch(/^Müll Rush Vienna · \d{1,2} \w{3}\n[🟩🟥]+/u);
  expect(text).toContain('https://muell-rush.vercel.app');
});
