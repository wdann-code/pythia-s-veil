import { test, expect } from '@playwright/test';

test('a late wordmark never exposes the scene early and the button appears last', async ({ page }) => {
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/wordmark.webp', async route => { await pending; await route.continue(); });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const art = page.locator('.entrance-art');
  const enter = page.locator('.entrance-action button');
  try {
    await expect(page.locator('.study-card img')).toHaveJSProperty('complete', true);
    expect(await art.evaluate(el => getComputedStyle(el).opacity)).toBe('0');
    await expect(enter).toBeHidden();
  } finally {
    release();
  }
  await expect(page.locator('.needlework')).toBeAttached();
  await expect(art).toHaveCSS('opacity', '0');
  await expect(enter).toBeHidden();
  await expect.poll(() => art.evaluate(el => Number(getComputedStyle(el).opacity)), { timeout: 10000 }).toBeGreaterThan(.1);
  await expect(enter).toBeVisible();
  await expect(art).toHaveCSS('filter', 'none', { timeout: 100 });
  await expect(art).toHaveCSS('opacity', '1');
  await enter.click();
  await expect(page.getByRole('heading', { name: 'Choose your ritual' })).toBeFocused();
});

test('stitching follows the title once; language preserves progress and pause finishes it', async ({ page }) => {
  await page.goto('/');
  const title = page.getByRole('heading', { name: 'Pythia’s Veil' });
  const thread = title.locator('img');
  await expect(thread).toBeVisible();
  await expect(thread).toHaveCSS('mask-image', /url\(/);
  const last = title.locator('path').last();
  const stitching = await last.evaluateHandle(n => n.getAnimations()[0]);
  const time = () => stitching.evaluate(animation => Number(animation.currentTime));
  await expect.poll(time).toBeGreaterThan(0);
  const before = await time();
  await page.getByRole('button', { name: '简体中文' }).click();
  // A language switch may complete within one frame. Check identity as well as progress.
  expect(await last.evaluate((n,original)=>n.getAnimations()[0]===original,stitching)).toBe(true);
  await expect.poll(time).toBeGreaterThan(before);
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
