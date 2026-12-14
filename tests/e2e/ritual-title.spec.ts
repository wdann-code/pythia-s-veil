import { expect, test } from '@playwright/test';

test('a delayed ritual title keeps both spheres hidden until the stitching finishes', async ({ page }) => {
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/ritual-en.webp', async route => { await pending; await route.continue(); });
  const spheres = page.locator('.option-art');
  const action = page.locator('.selection-action');
  try {
    await page.goto('/#ritual', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.selection-heading')).toBeFocused();
    await expect(spheres).toHaveCount(2);
    await expect(page.locator('.scene-entrance')).toHaveCount(0);
    expect(await spheres.evaluateAll(nodes => nodes.map(n => getComputedStyle(n).opacity))).toEqual(['0', '0']);
    await expect(action).toBeHidden();
  } finally {
    release();
  }
  await expect(page.locator('.selection-heading .needlework')).toBeAttached();
  await expect(spheres.first()).toHaveCSS('opacity', '0');
  await expect(page.locator('.selection-heading .needlework')).toHaveCount(0, { timeout: 9000 });
  await expect(spheres.first()).toHaveCSS('opacity', '1');
  await expect(spheres.last()).toHaveCSS('opacity', '1');
  await expect(page.getByRole('radio',{name:/Threefold Oracle/})).toBeEnabled();
  await expect(action).toBeVisible();
});

for (const zh of [false, true]) {
  test(`ritual title stitches once and keeps focus and native controls (${zh ? 'zh' : 'en'})`, async ({ page }) => {
    await page.goto('/');
    if (zh) await page.getByRole('button', { name: '简体中文' }).click();
    await page.getByRole('button', { name: zh ? '进入帷幕' : 'Enter the Veil' }).click();
    const title = page.getByRole('heading', { name: zh ? '选择你的仪式' : 'Choose your ritual' });
    await expect(title).toBeFocused();
    expect(await page.locator('.entrance-action').isVisible()).toBe(false);
    await expect(title.locator('img')).toHaveCSS('mask-image', /url\(/);
    await expect(page.locator('.selection-content .needlework')).toHaveCount(1);
    await expect(page.locator('.option-art').first()).toHaveCSS('opacity', '0');
    await expect(page.locator('.option-art').last()).toHaveCSS('opacity', '0');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await expect(page.getByRole('radio').first()).toBeChecked();
    await page.getByRole('button', { name: zh ? 'English' : '简体中文' }).click();
    const other = page.getByRole('heading', { name: zh ? 'Choose your ritual' : '选择你的仪式' });
    await expect(other.locator('img')).toHaveCSS('mask-image', 'none');
    await expect(page.getByRole('radio').first()).toBeChecked();
    await expect(page.getByRole('radio', {name: /Threefold|三重神谕/})).toBeEnabled();
  });
}

test('ritual titles respect reduced motion and fall back on image errors', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#ritual');
  const title = page.getByRole('heading', { name: 'Choose your ritual' });
  await expect(title.locator('img')).toHaveCSS('mask-image', 'none');
  await page.route('**/ritual-en.webp', route => route.abort());
  await page.reload();
  await expect(title).toBeFocused();
  await expect(title.locator('img')).toHaveCount(0);
  await expect(title).toHaveText('Choose your ritual');
});

test('small-screen opening centers both titles over soft focus and returns to a visible heading', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  for (const scene of ['entrance', 'selection']) {
    const root = page.locator(`.scene-${scene}`);
    const thread = root.locator('.title-thread');
    const art = root.locator('.entrance-art, .option-art').first();
    await expect(thread.locator('img')).toHaveCSS('mask-image', /url\(/);
    await expect(art).toHaveCSS('filter', 'blur(12px)');
    const opening = await thread.boundingBox();
    if (!opening) throw new Error('Missing title');
    expect(Math.abs(opening.x + opening.width / 2 - 160)).toBeLessThan(3);
    expect(Math.abs(opening.y + opening.height / 2 - 284)).toBeLessThan(3);
    await expect(thread.locator('img')).toHaveCSS('mask-image', 'none', { timeout: 8000 });
    await expect(art).toHaveCSS('filter', 'none');
    await expect(thread).toHaveCSS('transform', 'none');
    await expect(thread).toBeInViewport({ ratio: 1 });
    expect((await thread.boundingBox())!.width).toBeLessThan(opening.width * .9);
    if (scene === 'entrance') await page.getByRole('button', { name: 'Enter the Veil' }).click();
  }
});
