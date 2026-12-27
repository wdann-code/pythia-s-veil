import {test,expect,type Page} from '@playwright/test';

test.use({reducedMotion:'reduce'});
const key='pv:session:v1';
const button=(p:Page,name:string)=>p.getByRole('button',{name,exact:true});
const session=(p:Page)=>p.evaluate(k=>JSON.parse(sessionStorage.getItem(k) ?? 'null'),key);
async function enter(p:Page) {
  await p.goto('/#ritual');
  await p.getByRole('radio',{name:/Threefold Oracle/}).check({timeout:4000});
  await p.getByRole('radio',{name:'Inner self'}).check();
  await button(p,'Begin ritual').click();
  await expect(p.locator('.fan button')).toHaveCount(22);
}
async function choose(p:Page) {
  const center=button(p,'Card 11 of 22');
  await center.focus();
  for(const key of ['Enter','Space','Enter']) await p.keyboard.press(key);
}

test('a pick leaves the fan, floats into its place, and the backs flip in sequence',async ({page})=>{
  await enter(page);
  await page.emulateMedia({reducedMotion:'no-preference'});
  const center=page.locator('.fan button[tabindex="0"]');
  const start=(await center.boundingBox())!;
  await center.click();
  const past=button(page,'Remove Past');
  await expect(page.locator('.fan button')).toHaveCount(21);
  await expect(past.locator('.card-back')).toHaveCount(1);
  const path=await past.evaluate(el=>{
    const flight=el.getAnimations()[0];
    flight.pause();
    return [0,.5,1].map(t=>{
      flight.currentTime=Number(flight.effect!.getTiming().duration)*t;
      const {top,left,width,height}=el.getBoundingClientRect();
      return {x:left+width/2,y:top+height/2};
    });
  });
  expect(Math.abs(path[0].x-start.x-start.width/2)).toBeLessThan(4);
  expect(Math.abs(path[0].y-start.y-start.height/2)).toBeLessThan(6);
  expect(path[1].y).toBeLessThan(path[0].y);
  expect(path[2].y).toBeLessThan(path[0].y-90);
  await center.click();
  await center.click();
  await expect(page.locator('.fan button')).toHaveCount(19);
  await expect(page.locator('.oracle-order .card-back')).toHaveCount(3);
  await button(page,'Confirm three cards').click();
  const backs=page.locator('.oracle-cards button');
  await expect(backs).toHaveCount(3);
  await expect(button(page,'Reveal Future')).toBeDisabled();
  await button(page,'Reveal Past').click();
  await expect(page.locator('.oracle-cards .daily-face')).toHaveCount(1);
  await expect(button(page,'Reveal Present')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(button(page,'Reveal Future')).toBeFocused();
  await button(page,'Reveal Future').click();
  await expect(page.locator('article')).toHaveCount(3);
  expect((await session(page)).revealed).toBe(3);
});

test('holding Enter cannot confirm, and resuming motion cannot repeat a flip',async ({page})=>{
  await enter(page);
  await button(page,'Card 11 of 22').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await page.keyboard.down('Enter');
  await expect(button(page,'Confirm three cards')).toBeFocused();
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  expect(await session(page)).toBeNull();
  await button(page,'Confirm three cards').click();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(page.locator('.experience')).toHaveAttribute('data-motion','flow');
  await button(page,'Reveal Past').click();
  await page.locator('.oracle-turn').evaluate(el=>el.getAnimations()[0].pause());
  await button(page,'Motion · Pause ambient motion').click();
  await button(page,'Stillness · Resume ambient motion').click();
  expect(await page.locator('.oracle-turn').evaluate(el=>el.getAnimations().length)).toBe(0);
  expect((await session(page)).revealed).toBe(1);
});

test('ordered picks, cancellation, a single confirmation, bilingual reveal and locked archive',async ({page})=>{
  await enter(page);
  await choose(page);
  await button(page,'Remove Present').click();
  const confirm=button(page,'Confirm three cards');
  await expect(confirm).toBeDisabled();
  await expect(page.locator('.fan button')).toHaveCount(20);
  await expect(button(page,'Card 12 of 22')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  expect(await session(page)).toBeNull();
  await confirm.evaluate(el=>{(el as HTMLElement).click();(el as HTMLElement).click();});
  await expect(button(page,'Reveal Past')).toBeVisible();
  const first=await session(page);
  expect(first).toMatchObject({theme:'inner',slots:[10,12,13],revealed:0});
  expect(new Set(first.cards.map((c:{cardId:string})=>c.cardId)).size).toBe(3);
  await expect(page.locator('article')).toHaveCount(0);
  await button(page,'Reveal Past').click();
  await expect(page.locator('article')).toHaveCount(1);
  await expect(page.locator('.experience')).toHaveAttribute('data-profile','serenity');
  await page.reload();
  await expect(button(page,'Reveal Present')).toBeVisible();
  await button(page,'中 · 简体中文').click();
  await expect(page.getByText(first.cards[0].reading['zh-CN'].reflection,{exact:true})).toBeVisible();
  await button(page,'揭晓现在').click();
  await expect(page.locator('article')).toHaveCount(2);
  await expect(page.locator('.experience')).toHaveAttribute('data-profile','serenity');
  await button(page,'查看全部').click();
  await expect(page.getByText(first.summary['zh-CN'],{exact:true})).toBeVisible();
  await expect(page.locator('article')).toHaveCount(3);
  await expect(page.locator('.experience')).toHaveAttribute('data-profile',first.profile);
  expect(await session(page)).toEqual({...first,revealed:3});
  const art = page.locator('.oracle-cards img');
  await expect(art).toHaveCount(3);
  for (const [i,entry] of first.cards.entries()) {
    await expect(art.nth(i)).toHaveAttribute('src',new RegExp('/arcana/'+entry.cardId+'-720[.]webp$'));
  }
  await button(page,'我的收藏').click();
  await button(page,'总览').click();
  await expect(page.locator('.archive-grid button[data-unlocked=false]')).toHaveCount(22);
  await page.goBack();
  await expect(page.locator('article')).toHaveCount(3);
  await button(page,'重新抽牌').click();
  await expect(page.locator('.oracle-pick .folio')).toContainText('内在探索');
  await expect(page.locator('.fan button')).toHaveCount(22);
  await expect(page.locator('.oracle-token')).toHaveCount(0);
  expect(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('pv:daily:')))).toEqual([]);
});

test('back to the saved spread and forward to a blocked second spread preserves both',async ({page})=>{
  await enter(page);
  await choose(page);
  await button(page,'Confirm three cards').click();
  await button(page,'Show all').click();
  const first=await session(page);
  await button(page,'Draw again').click();
  await page.evaluate(()=>{
    const put=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){
      if(k==='pv:session:v1') throw new DOMException('Blocked');
      put.call(this,k,v);
    };
    Object.assign(window,{allowWrite(){Storage.prototype.setItem=put;}});
  });
  await choose(page);
  await button(page,'Confirm three cards').click();
  await button(page,'Reveal Past').click();
  const text=await page.locator('article').innerText();
  const url=page.url();
  await page.goBack();
  await expect(page.getByText(first.summary.en,{exact:true})).toBeVisible();
  await page.goForward();
  await expect(page.locator('article')).toHaveText(text,{useInnerText:true});
  await page.evaluate(()=>Reflect.get(window,'allowWrite')());
  await button(page,'Retry saving').click();
  const second=await session(page);
  expect(url).toContain(second.id);
  expect(second.id).not.toBe(first.id);
  expect(second.revealed).toBe(1);
});

test('touch, storage rejection, motion and an in-memory reading',async ({browser})=>{
  const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  try {
    await page.addInitScript(()=>{
      const put=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){
        if(k==='pv:session:v1') throw new DOMException('Blocked');
        put.call(this,k,v);
      };
    });
    await enter(page);
    for (const i of [11,12,13]) {
      const card=button(page,'Card '+i+' of 22');
      await card.tap();
    }
    await button(page,'Confirm three cards').tap();
    await expect(page.getByText(/Refreshing may lose/)).toBeVisible();
    await button(page,'Reveal Past').tap();
    await expect(page.locator('.oracle-cards .daily-face')).toHaveCount(1);
    expect(await page.locator('.oracle-cards').evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await button(page,'Show all').tap();
    await expect(page.locator('article')).toHaveCount(3);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    expect(await session(page)).toBeNull();
  } finally { await page.close(); }
});

test('show all plays one cue, a refresh never replays it and corruption cannot trigger a redraw',async ({page})=>{
  await page.addInitScript(()=>{
    const start=AudioBufferSourceNode.prototype.start;
    let bells=0;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(!this.loop) bells++;
      start.apply(this,args);
    };
    Object.assign(window,{bells:()=>bells});
  });
  const bells=()=>page.evaluate(()=>Reflect.get(window,'bells')());
  await enter(page);
  await choose(page);
  await button(page,'Confirm three cards').click();
  await button(page,'Show all').click();
  await expect(page.locator('article')).toHaveCount(3);
  expect(await bells()).toBe(1);
  const result=await session(page);
  await page.reload();
  await expect(page.locator('article')).toHaveCount(3);
  expect(await session(page)).toEqual(result);
  expect(await bells()).toBe(0);
  await page.evaluate(k=>sessionStorage.setItem(k,'{broken'),key);
  await page.reload();
  await expect(button(page,'Draw again')).toBeVisible();
  await expect(page.locator('article')).toHaveCount(0);
  expect(await page.evaluate(k=>sessionStorage.getItem(k),key)).toBe('{broken');
});

test('only a starred revealed card enters the hall, even after the spread is gone',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await enter(page);
  await choose(page);
  await button(page,'Confirm three cards').click();
  await expect(page.locator('.oracle-back')).toHaveCount(3);
  await expect(page.locator('.card-star')).toHaveCount(0);
  await page.locator('.oracle-back').first().click();
  await expect(page.locator('.card-star')).toHaveCount(1);
  await page.locator('.card-star').click();
  const first=(await session(page)).cards[0];
  await button(page,'Show all').click();
  await expect(page.locator('.card-star')).toHaveCount(3);
  await expect(page.locator('.card-star[aria-pressed=true]')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('.card-star').first()).toHaveAttribute('aria-pressed','true');
  await button(page,'The Archive').click();
  await button(page,'Overview').click();
  const unlocked=page.locator('.archive-grid button[data-unlocked=true]');
  await expect(unlocked).toHaveCount(1);
  await page.evaluate(k=>sessionStorage.removeItem(k),key);
  await page.reload();
  await unlocked.click();
  await expect(page.locator('.reading h1')).toHaveText(first.reading.en.name);
  await expect(page.getByText(first.reading.en.suggestion,{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('pv:daily:')))).toEqual([]);
});
