import { test, expect } from '@playwright/test';

test('keyboard entry, back/forward, locale and no console/network errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto('/');
  await expect(page.locator('.needlework')).toBeAttached();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Enter the Veil' })).toBeVisible({ timeout: 1000 });
  await page.getByRole('button', { name: 'Enter the Veil' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Choose your ritual' })).toBeFocused();
  await expect(page).toHaveURL(/#ritual$/);
  await page.getByRole('radio', { name: /Daily Arcana/ }).check();
  await page.getByRole('button', { name: '简体中文' }).click();
  await page.goBack();
  await expect(page.getByRole('button', { name: '进入帷幕' })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('radio', { name: /每日指引/ })).toBeChecked();
  await expect(page.getByRole('button', { name: '开始仪式' })).toBeEnabled({ timeout: 10000 });
  expect(errors).toEqual([]);
});

test('rapid entry adds only one history entry', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('art-stage').click();
  const before = await page.evaluate(() => history.length);
  await page.getByRole('button', { name: 'Enter the Veil' }).evaluate(button => {
    (button as HTMLButtonElement).click(); (button as HTMLButtonElement).click(); (button as HTMLButtonElement).click();
  });
  await expect(page.getByRole('heading', { name: 'Choose your ritual' })).toBeVisible();
  expect(await page.evaluate(() => history.length)).toBe(before + 1);
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
  test(`layout ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport); await page.goto('/');
    await page.getByRole('button', { name: 'Pause ambient motion' }).click();
    await expect(page.getByRole('button', { name: 'Enter the Veil' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const label = viewport.width === 1440 ? 'desktop' : viewport.width === 390 ? 'mobile' : null;
    if (label) await page.screenshot({ path: `docs/verification/m1-a/veil-card-02/entrance-${label}.png`, fullPage: true });
    await page.getByRole('button', { name: 'Enter the Veil' }).click();
    await expect(page.getByRole('heading', { name: 'Choose your ritual' })).toBeVisible();
    await expect(page.locator('.scene-entrance')).toHaveCount(0);
    await expect.poll(() => page.locator('.floor-shadow').evaluate(n => Number(getComputedStyle(n).opacity))).toBeLessThanOrEqual(.11);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (label) await page.screenshot({ path: `docs/verification/m1-a/veil-card-02/ritual-${label}.png`, fullPage: true });
  });
}

test('system reduced motion stops all ambient layers and transition transforms', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/');
  await expect(page.locator('[data-motion]')).toHaveAttribute('data-motion', 'still');
  expect(await page.locator('.float-layer').evaluateAll(nodes => nodes.every(n => getComputedStyle(n).animationName === 'none'))).toBe(true);
  await page.getByRole('button', { name: 'Enter the Veil' }).click();
  await expect(page.getByRole('heading', { name: 'Choose your ritual' })).toBeFocused();
});

test('art failure leaves an operable entrance', async ({ page }) => {
  await page.route('**/assets/prototype/**', route => route.abort());
  await page.goto('/');
  await page.getByRole('button', { name: 'Enter the Veil' }).click();
  await expect(page.getByRole('heading', { name: 'Choose your ritual' })).toBeVisible();
});

test('rapid reverse navigation restores focus even when a scene is still exiting', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Enter the Veil' }).click();
  await page.getByRole('button', { name: 'Return to entrance' }).evaluate(button => (button as HTMLButtonElement).click());
  await expect(page.locator('.scene-selection')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Enter the Veil' })).toBeFocused();
  await page.getByRole('button', { name: 'Enter the Veil' }).click();
  await page.goBack(); await page.goForward();
  await expect(page.locator('.scene-entrance')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Choose your ritual' })).toBeFocused();
  expect(await page.evaluate(() => !!document.activeElement?.closest('[inert], [aria-hidden=true]'))).toBe(false);
});

test('deep link and refresh restore the selection without hydration errors', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#ritual');
  await expect(page.getByRole('heading', { name: 'Choose your ritual' })).toBeFocused();
  const historyLength = await page.evaluate(() => history.length);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Choose your ritual' })).toBeFocused();
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
  expect(errors).toEqual([]);
});

test('motion changes at runtime; pause and system preference remain distinguishable', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('.float-layer').evaluateAll(nodes => nodes.every(n => getComputedStyle(n).animationPlayState === 'running'))).toBe(true);
  await page.getByRole('button', { name: 'Pause ambient motion' }).click();
  expect(await page.locator('.float-layer').evaluateAll(nodes => nodes.every(n => getComputedStyle(n).animationPlayState === 'paused'))).toBe(true);
  await page.getByRole('button', { name: 'Resume ambient motion' }).click();
  await page.getByRole('button', { name: 'Enter the Veil' }).click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('[data-motion]')).toHaveAttribute('data-motion', 'still');
  await expect(page.getByRole('button', { name: 'Motion reduced by your system preference' })).toBeDisabled();
  expect(await page.locator('.float-layer').evaluateAll(nodes => nodes.every(n => getComputedStyle(n).animationName === 'none'))).toBe(true);
  await expect(page.getByRole('heading', { name: 'Choose your ritual' })).toBeVisible();
});

for (const width of [320, 390]) {
  test(`Chinese layout and keyboard ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 }); await page.goto('/');
    await page.getByRole('button', { name: '简体中文' }).click();
    await page.getByRole('button', { name: '暂停环境动效' }).click();
    if (width === 390) await page.screenshot({ path: 'docs/verification/m1-a/veil-card-02/entrance-mobile-zh.png', fullPage: true });
    await page.getByRole('button', { name: '进入帷幕' }).focus(); await page.keyboard.press('Space');
    await expect(page.getByRole('heading', { name: '选择你的仪式' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('radio', { name: /每日指引/ })).toBeFocused();
    await page.keyboard.press('Space');
    await expect(page.getByRole('radio', { name: /每日指引/ })).toBeChecked();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (width === 390) await page.screenshot({ path: 'docs/verification/m1-a/veil-card-02/ritual-mobile-zh.png', fullPage: true });
  });
}
