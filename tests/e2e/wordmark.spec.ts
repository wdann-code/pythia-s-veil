import { test, expect } from '@playwright/test';

test('stitching follows the title once; language preserves progress and pause finishes it', async ({ page }) => {
  await page.goto('/');
  const title = page.getByRole('heading', { name: 'Pythia’s Veil' });
  const thread = title.locator('img');
  await expect(thread).toBeVisible();
  await expect(thread).toHaveCSS('mask-image', /url\(/);
  const last = title.locator('path').last();
  const time = () => last.evaluate(n => Number(n.getAnimations()[0].currentTime));
  const before = await time();
  await page.getByRole('button', { name: '简体中文' }).click();
  expect(await time()).toBeGreaterThan(before);
  await page.getByRole('button', { name: '暂停环境动效' }).click();
  await expect(thread).toHaveCSS('mask-image', 'none');
  await page.getByRole('button', { name: '继续环境动效' }).click();
  await expect(thread).toHaveCSS('mask-image', 'none');
});

test('glints follow the stitching and disappear on completion', async ({ page }) => {
  await page.goto('/');
  const title = page.getByRole('heading', { name: 'Pythia’s Veil' });
  await expect(title.locator('img')).toHaveCSS('mask-image', /url\(/);
  await expect.poll(() => title.locator('polygon').evaluateAll(nodes =>
    nodes.some(n => Number(getComputedStyle(n.parentElement!).opacity) > .5)
  )).toBe(true);
  await expect(title.locator('img')).toHaveCSS('mask-image', 'none', { timeout: 8000 });
  await expect(title.locator('polygon')).toHaveCount(0);
});

test('reduced motion shows complete thread; missing art leaves a readable heading', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const title = page.getByRole('heading', { name: 'Pythia’s Veil' });
  await expect(title.locator('img')).toHaveCSS('mask-image', 'none');
  await page.route('**/wordmark.webp', route => route.abort());
  await page.reload();
  await expect(title.locator('img')).toHaveCount(0);
  await expect(title).toHaveText('Pythia’s Veil');
  await expect(title).toBeVisible();
});
