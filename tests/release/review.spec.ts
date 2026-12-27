import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { compose, deck, type Day } from '../../src/domain/daily';
import { currentVersion } from '../../src/domain/emotion';

async function capture(page: Page, info: TestInfo, label: string) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    // The hall deliberately hides portraits behind the camera. Lazy images
    // there need not load until the grid displays the entire collection.
    const rendered = Array.from(document.images).filter(image => image.getClientRects().length > 0);
    await Promise.all(rendered.map(image => image.decode()));
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await page.screenshot({path: info.outputPath(label+'.jpg'), fullPage: true, quality: 88});
}

// Production static server on localhost, no throttling or routing interception.
// Record an observation, not a device-independent performance threshold.
for (const viewport of [{width:390,height:844}, {width:1440,height:900}]) {
  const {width} = viewport;
  test.describe('review '+width, () => {
    test.use({viewport, deviceScaleFactor: 1, locale:'en-US', timezoneId:'UTC'});

    for (const reducedMotion of ['no-preference','reduce'] as const) {
      test('cold entrance '+reducedMotion, async ({page}, info) => {
        await page.emulateMedia({reducedMotion});
        await page.addInitScript(() => {
          const sample = {lcpMs: 0, element: ''};
          Object.assign(window, {entranceSample: sample});
          new PerformanceObserver(list => {
            for (const entry of list.getEntries()) {
              const paint = entry as LargestContentfulPaint;
              sample.lcpMs = Math.round(paint.startTime);
              sample.element = paint.url.split('/').pop() || paint.element?.tagName || '';
            }
          }).observe({type:'largest-contentful-paint', buffered:true});
        });
        await page.goto('/');
        if (reducedMotion==='no-preference') await expect(page.locator('.needlework')).toBeAttached();
        await expect(page.getByRole('button',{name:'Enter the Veil'})).toBeVisible({timeout:12000});
        await expect(page.locator('.entrance-action')).toHaveCSS('opacity','1');
        await page.waitForFunction(()=>Reflect.get(window,'entranceSample').lcpMs > 0);
        const result = await page.evaluate(() => {
          const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
          const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
          return {
            fcpMs:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime),
            ...Reflect.get(window,'entranceSample'),
            observedMs:Math.round(performance.now()),
            bodyBytes:entries.reduce((sum,e)=>sum+e.encodedBodySize,nav.encodedBodySize),
            arcana:entries.filter(e=>e.name.includes('/arcana/')).length,
          };
        });
        expect(result.arcana).toBe(0);
        expect(result.fcpMs).toBeGreaterThan(0);
        expect(result.lcpMs).toBeGreaterThanOrEqual(result.fcpMs);
        await writeFile(info.outputPath('entry.json'), JSON.stringify(result,null,2));
        await capture(page,info,'entrance');
      });
    }

    for(const count of [0,8,22]){
      test('archive '+count, async ({page},info)=>{
        const days: Day[] = deck.slice(0,count).map(card=>{
          const date='2026-01-'+String(card.number+1).padStart(2,'0');
          return {date,instant:date+'T10:00:00.000Z',zone:'UTC',id:'review-'+card.id,
            schemaVersion:1,contentVersion:currentVersion,cardId:card.id,profile:card.profile,
            theme:'open',reading:compose(card,'open')};
        });
        await page.emulateMedia({reducedMotion:'reduce'});
        await page.addInitScript(records=>{
          for (const day of records) localStorage.setItem('pv:daily:v1:'+day.date,JSON.stringify(day));
        },days);
        const requests = new Set<string>();
        page.on('request',r=>{
          const path = new URL(r.url()).pathname;
          if(path.includes('/arcana/')) requests.add(path.split('/').pop()!);
        });
        await page.goto('/#archive');
        await expect(page.locator('.portrait')).toHaveCount(22);
        await page.getByRole('button',{name:'中 · 简体中文'}).click();
        await expect(page.locator('.hall-heading')).toContainText(count+' / 22 张已收藏');
        await capture(page,info,'hall');
        await page.getByRole('button',{name:'总览'}).click();
        const grid=page.locator('.archive-grid');
        await expect(grid.locator('button[data-unlocked=true]')).toHaveCount(count);
        await expect(grid.locator('img')).toHaveCount(count);
        await capture(page,info,'overview');
        expect([...requests].sort()).toEqual(days.map(day=>day.cardId+'-240.webp'));
        const index=count ? 2 : 0;
        await grid.locator('button').nth(index).click();
        await expect(page.locator('.reading h1')).toHaveText(deck[index]['zh-CN'].name);
        if(count) {
          await expect(page.locator('.album-stage img')).toHaveAttribute('src',/major-02-720\.webp$/);
          await expect(page.locator('.history [aria-current]')).toContainText(days[index].date);
        } else {
          await expect(page.locator('.reading img, .history, .emotion-label')).toHaveCount(0);
        }
        await capture(page,info,count?'reading':'locked');
        expect([...requests].filter(name=>name.includes('-720.'))).toEqual(count?['major-02-720.webp']:[]);
        await page.keyboard.press('Escape');
        await expect(grid.locator('button').nth(index)).toBeFocused();
      });
    }
  });
}
