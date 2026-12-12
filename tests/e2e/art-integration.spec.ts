import { test, expect } from '@playwright/test';

test('Daily Arcana lifts and glows without moving its label or drawing a ring', async ({ page }) => {
  await page.goto('/#ritual');
  const daily = page.locator('.ritual-option').first();
  const orb = daily.locator('.option-art');
  const label = daily.locator('.option-title');
  await expect(page.locator('.selection-heading .needlework')).toBeAttached();
  await expect(orb).toHaveCSS('filter', 'blur(12px)');
  await expect(orb).toHaveCSS('filter', 'none', { timeout: 9000 });
  await expect(page.locator('.scene-entrance')).toHaveCount(0);
  const top = () => orb.evaluate(el => el.getBoundingClientRect().top + scrollY);
  const before = await top();
  const labelTop = await label.evaluate(el => el.getBoundingClientRect().top + scrollY);
  await orb.click();
  await expect.poll(top).toBeLessThan(before - 5);
  await expect(orb).toHaveCSS('outline-style', 'none');
  await expect(orb).not.toHaveCSS('box-shadow', 'none');
  expect(await label.evaluate(el => el.getBoundingClientRect().top + scrollY)).toBeCloseTo(labelTop);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(top).toBeCloseTo(before);
  await expect(orb).not.toHaveCSS('box-shadow', 'none');
});

for (const width of [390, 1440]) {
  test(`loads only the matching environment and shared WebP layers at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const images: string[] = [];
    page.on('response', response => {
      const url = new URL(response.url());
      if (response.ok() && response.headers()['content-type'] === 'image/webp')
        images.push(url.pathname.split('/').pop()!);
    });
    await page.goto('/');
    await page.mouse.move(width * .6, 350);
    await expect(page.locator('.parallax-flower')).toHaveCSS('transform', 'none');
    expect(images.sort()).toEqual([
      `environment-${width === 390 ? 768 : 1536}.webp`, 'face.webp', 'flower.webp', 'pearl.webp', 'sphere.webp', 'wordmark.webp',
    ]);
  });
}

test('art parallax follows a mouse, resets on pause, and leaves card separate', async ({ page }) => {
  await page.goto('/');
  const stage = page.getByTestId('art-stage');
  const box = await stage.boundingBox();
  if (!box) throw new Error('Missing artwork stage');
  await page.mouse.move(box.x + box.width * .85, box.y + box.height * .4);
  await expect.poll(() => page.locator('.parallax-flower').evaluate(n => getComputedStyle(n).transform)).not.toBe('none');
  await expect.poll(() => page.locator('.parallax-flower').evaluate(n => new DOMMatrix(getComputedStyle(n).transform).m41)).toBeGreaterThan(1);
  await page.getByRole('button', { name: 'Pause ambient motion' }).click();
  await expect.poll(() => page.locator('.parallax-flower').evaluate(n => new DOMMatrix(getComputedStyle(n).transform).m41)).toBe(0);
  await expect(page.locator('.orb .card-position .study-card')).toHaveCount(1);
  await expect(page.locator('.orb .orb-optics-front')).toHaveCount(1);
});

test('clicking the ritual sphere selects native radio; disabled sphere cannot select', async ({ page }) => {
  await page.goto('/#ritual');
  await page.locator('.ritual-option').first().locator('.option-art').click();
  await expect(page.getByRole('radio', { name: /Daily Arcana/ })).toBeChecked();
  const disabled = page.getByRole('radio', { name: /Threefold/ });
  await expect(disabled).toBeDisabled();
  // Locator.click waits for the associated disabled radio to become enabled.
  const sphere = await page.locator('.is-unavailable .option-art').boundingBox();
  if (!sphere) throw new Error('Missing disabled sphere');
  await page.mouse.click(sphere.x + sphere.width / 2, sphere.y + sphere.height / 2);
  await expect(page.getByRole('radio', { name: /Daily Arcana/ })).toBeChecked();
  await expect(disabled).not.toBeChecked();
  await page.getByRole('radio', { name: /Daily Arcana/ }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('radio', { name: /Daily Arcana/ })).toBeFocused();
});
