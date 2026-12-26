import { test, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { compose, deck, type Day } from '../../src/domain/daily';
import { currentVersion, type Profile } from '../../src/domain/emotion';

// M3 listening baseline. Duration and left-channel RMS × 100000 for the
// one-second windows starting at 0, 4 and 10 seconds, before mixer gains.
// Identify the music independently of the profile printed by the page.
const reference: Record<Profile, number[]> = {
  wonder: [20, 9208, 5666, 9044],
  serenity: [24, 7501, 6029, 5413],
  harmony: [24, 8792, 6403, 6189],
  power: [18, 8950, 6796, 7660],
  transformation: [24, 7340, 6842, 6712],
  mystery: [24, 7094, 4885, 4658],
  hope: [24, 8115, 6247, 6580],
};

declare global {
  interface Window {
    reviewLoop: () => AudioBuffer | undefined;
  }
}

test('each archived card settles on its own soundtrack after the crossfade', async ({ page }) => {
  test.setTimeout(150_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const days: Day[] = deck.map(card => {
    const date = '2026-01-' + String(card.number + 1).padStart(2, '0');
    return {
      date, id: 'fixture-' + card.id, instant: date + 'T10:00:00.000Z', zone: 'UTC',
      schemaVersion: 1, contentVersion: currentVersion, cardId: card.id, profile: card.profile,
      theme: 'open', reading: compose(card, 'open'),
    };
  });
  const previous = new Map<number, Profile>([[12, 'serenity'], [19, 'hope']]);
  for (const [number, profile] of previous) {
    const date = '2025-12-' + number;
    days.push({
      ...days[number], id: 'previous-' + number, date, instant: date + 'T10:00:00.000Z',
      contentVersion: 'draft-3', profile,
    });
  }
  await page.addInitScript(records => {
    for (const day of records) localStorage.setItem('pv:daily:v1:' + day.date, JSON.stringify(day));
    const live = new Set<AudioBufferSourceNode>();
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      start.apply(this, args);
      if (!this.loop) return;
      live.add(this);
      this.addEventListener('ended', () => live.delete(this), { once: true });
    };
    window.reviewLoop = () => {
      const [node] = live;
      if (live.size === 1 && node.context.state === 'running') return node.buffer ?? undefined;
    };
  }, days);
  await page.goto('/#archive');
  await page.getByRole('button', { name: 'Overview', exact: true }).click();
  await page.locator('.archive-grid button').first().click();
  const output = process.env.MUSIC_REVIEW_DIR;
  if (output) await mkdir(output, { recursive: true });
  async function checkMusic(profile: Profile) {
    await expect(page.locator('.experience')).toHaveAttribute('data-profile', profile);
    await expect.poll(() => page.evaluate(() => {
      const buffer = window.reviewLoop();
      if (!buffer || buffer.numberOfChannels !== 2 || buffer.sampleRate !== 22050) return null;
      const data = buffer.getChannelData(0);
      const rms = [0, 4, 10].map(time => {
        let sum = 0;
        for (let i = time * buffer.sampleRate; i < (time + 1) * buffer.sampleRate; i++) sum += data[i] ** 2;
        return Math.round(100000 * Math.sqrt(sum / buffer.sampleRate));
      });
      return [buffer.duration, ...rms];
    }), { message: 'Expected soundtrack ' + profile, timeout: 11000 }).toEqual(reference[profile]);
  }

  const checked = new Set<Profile>();
  for (const card of deck) {
    if (card.number) await page.keyboard.press('ArrowRight');
    await expect(page.locator('.reading h1')).toHaveText(card.en.name);
    await checkMusic(card.profile);
    const old = previous.get(card.number);
    if (old) {
      await page.locator('.history button').filter({ hasText: 'draft-3' }).click();
      await checkMusic(old);
      await page.locator('.history button').filter({ hasText: currentVersion }).click();
      await checkMusic(card.profile);
    }

    // Optional offline listening proof. Keep raw samples outside the app.
    if (output && !checked.has(card.profile)) {
      const samples = await page.evaluate(() => {
        const buffer = window.reviewLoop()!;
        const data = new Float32Array(buffer.length * 2);
        for (let i = 0; i < 2; i++) {
          const channel = buffer.getChannelData(i);
          for (let j = 0; j < channel.length; j++) data[2 * j + i] = channel[j];
        }
        return new Uint8Array(data.buffer).toBase64();
      });
      await writeFile(join(output, card.profile + '.f32le'), Buffer.from(samples, 'base64'));
    }
    checked.add(card.profile);
  }
  expect(checked.size).toBe(Object.keys(reference).length);
});
