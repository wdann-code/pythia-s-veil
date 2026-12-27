import {test, expect, type Page} from '@playwright/test';

test.use({reducedMotion:'reduce'});
const button=(p: Page, name: string) => p.getByRole('button',{name,exact:true});
async function draw(p: Page) {
  await p.goto('/#ritual');
  await p.getByRole('radio',{name:/Daily Arcana/}).check();
  await p.getByRole('radio',{name:'Love & connection'}).check();
  await button(p,'Begin ritual').click();
  await expect(p.locator('.fan button')).toHaveCount(22);
  await expect(p.locator('.fan')).toHaveText('');
}
const days=(p: Page) => p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('pv:daily:')).map(k=>JSON.parse(localStorage[k])));

test('two tabs, one daily result, bilingual snapshot and archive after reload',async ({page,context})=>{
  const other=await context.newPage();
  await Promise.all([draw(page),draw(other)]);
  await Promise.all([page,other].map(p=>button(p,'Card 11 of 22').click()));
  for(const p of [page,other]) await expect(p).toHaveURL(/#reading\//);
  const records=await days(page);
  expect(records).toHaveLength(1);
  const [day]=records;
  expect(day.theme).toBe('love');
  for(const p of [page,other]) {

    await expect(p.getByRole('heading',{name:day.reading.en.name,exact:true})).toBeVisible();
    await expect(p.locator('.daily-face img')).toHaveAttribute('src',new RegExp('/arcana/'+day.cardId+'-720[.]webp$'));
  }
  await page.reload();
  await expect(page.getByText(day.reading.en.reflection,{exact:true})).toBeVisible();
  await button(page,'中 · 简体中文').click();
  await expect(page.getByText(day.reading['zh-CN'].interpretation,{exact:true})).toBeVisible();
  await page.getByRole('button',{name:/^加入收藏/}).click();
  await button(page,'查看收藏').click();
  await expect(page.getByRole('heading',{name:'指引记录'})).toBeVisible();
  await button(page,'返回收藏').click();
  await expect(page.locator('.passage')).toBeVisible();
  await button(page,'总览').click();
  await expect(page.locator('.archive-grid > *')).toHaveCount(22);
  await expect(page.locator('.archive-grid button[data-unlocked=true]')).toHaveCount(1);
  await page.locator('.archive-grid button[data-unlocked=true]').click();
  await expect(page.getByRole('article').getByText(day.reading['zh-CN'].reflection,{exact:true})).toBeVisible();
  await button(page,'返回仪式').click();
  await button(page,'查看今日指引').click();
  expect(await days(page)).toEqual(records);
});

test('unsaved card stays available and retry saves the same card',async ({page})=>{
  await draw(page);
  await page.evaluate(()=>{
    const put=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){
      if(k.startsWith('pv:daily:')) throw new DOMException('QuotaExceededError');
      put.call(this,k,v);
    };
    Object.assign(window,{restoreWrite(){Storage.prototype.setItem=put;}});
  });
  await button(page,'Card 11 of 22').click();
  await expect(button(page,'Retry saving')).toBeVisible();
  const name=await page.locator('.reading h1').innerText();
  expect(await days(page)).toHaveLength(0);
  await button(page,'The Archive').click();
  await expect(page.locator('.passage')).toBeVisible();
  await page.goBack();
  await expect(page.locator('.reading h1')).toHaveText(name);
  await page.evaluate(()=>Reflect.get(window,'restoreWrite')());
  await button(page,'Retry saving').click();
  await expect(button(page,'Retry saving')).toHaveCount(0);
  expect((await days(page))[0].reading.en.name).toBe(name);
});

test('a verified day survives failed indexing and focus until storage can be checked again',async ({page})=>{
  await draw(page);
  await page.evaluate(()=>{
    const get=Storage.prototype.getItem;
    let verified=false;
    Storage.prototype.getItem=function(key){
      const value=get.call(this,key);
      if(key.startsWith('pv:daily:') && value) {
        if(verified) throw new DOMException('Blocked');
        verified=true;
      }
      return value;
    };
    Object.assign(window,{restoreRead(){Storage.prototype.getItem=get;}});
  });
  await button(page,'Card 11 of 22').click();
  await expect(button(page,'Check again')).toBeVisible();
  const records=await days(page);
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await expect(page.locator('.reading h1')).toHaveText(records[0].reading.en.name);
  await expect(button(page,'View in Archive')).toHaveCount(0);
  await page.evaluate(()=>Reflect.get(window,'restoreRead')());
  await button(page,'Check again').click();
  await page.locator('.card-star').click();
  await expect(button(page,'View in Archive')).toBeVisible();
  expect(await days(page)).toEqual(records);
});

test('missing links return to selection and damaged records stay locked and exportable',async ({page})=>{
  await page.goto('/#reading/2020-01-01');
  await expect(page).toHaveURL(/#ritual$/);
  const key=await page.evaluate(()=>{
    const key='pv:daily:v1:'+new Intl.DateTimeFormat('sv-SE').format(new Date());
    localStorage.setItem(key,'{broken');
    return key;
  });
  await page.reload();
  await expect(button(page,'Check again')).toBeVisible();
  await button(page,'The Archive').click();
  await expect(page.locator('.passage .daily-face')).toHaveCount(0);
  await button(page,'Overview').click();
  await expect(page.locator('.archive-grid button[data-unlocked=false]')).toHaveCount(22);
  await expect(page.locator('.archive-grid img')).toHaveCount(0);
  const download=page.waitForEvent('download');
  await button(page,'Export unreadable entries').click();
  const file=await download;
  const fs=await import('node:fs/promises');
  expect(JSON.parse(await fs.readFile(await file.path(),'utf-8'))).toEqual({[key]:'{broken'});
  expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe('{broken');
});

test('wheel and side taps browse the curved fan without committing',async ({page})=>{
  await page.setViewportSize({width:1280,height:840});
  await draw(page);
  const center=page.locator('.fan button[tabindex="0"]');
  const initial=(await center.boundingBox())!;
  await page.mouse.move(640,initial.y+initial.height/2);
  await page.mouse.wheel(0,128);
  await expect(center).toHaveAccessibleName('Card 12 of 22');
  await page.mouse.wheel(-128,1);
  await expect(center).toHaveAccessibleName('Card 11 of 22');
  const side=button(page,'Card 12 of 22');
  expect((await side.boundingBox())!.width).toBeLessThan(initial.width*.75);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(page.locator('.experience')).toHaveAttribute('data-motion','flow');
  await side.click();
  await expect.poll(async()=> (await side.boundingBox())!.width).toBeCloseTo(initial.width,0);
  await expect(center).toHaveAccessibleName('Card 12 of 22');
  expect(await days(page)).toHaveLength(0);
  await side.click();
  await expect(side).toHaveClass(/chosen/);
  expect(await days(page)).toHaveLength(1);
});

test('tapping to stop a fast wheel glide cannot use the daily draw',async ({page})=>{
  await draw(page);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(page.locator('.experience')).toHaveAttribute('data-motion','flow');
  const middle=button(page,'Card 11 of 22');
  // Keep the tap within the first frame of the glide.
  await middle.evaluate(el=>{
    el.dispatchEvent(new WheelEvent('wheel',{deltaX:700,bubbles:true,cancelable:true}));
    for (const type of ['pointerdown','pointerup','click']) {
      el.dispatchEvent(new PointerEvent(type,{pointerType:'touch',pointerId:2,isPrimary:true,bubbles:true,detail:1}));
    }
  });
  await expect(middle).toBeEnabled();
  await expect(page.locator('.fan button[tabindex="0"]')).toHaveAccessibleName('Card 11 of 22');
  expect(await days(page)).toHaveLength(0);
});

test('mobile swipe moves the fan without drawing, one tap reveals even if artwork fails',async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await draw(page);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(button(page,'Next cards')).toHaveCount(0);
  const fan=page.locator('.fan');
  const card=button(page,'Card 11 of 22');
  const box=(await card.boundingBox())!;
  const x=box.x+box.width/2, y=box.y+box.height/2;
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x-130,y,{steps:12});
  await page.mouse.up();
  await expect.poll(async()=> (await card.boundingBox())!.x).toBeLessThan(box.x-30);
  expect(await days(page)).toHaveLength(0);
  await expect.poll(async()=> (await button(page,'Card 15 of 22').boundingBox())!.x).toBeCloseTo(box.x,0);
  await page.route('**/arcana/*.webp',r=>r.abort());
  await button(page,'Card 15 of 22').evaluate(b=>{(b as HTMLButtonElement).click(); (b as HTMLButtonElement).click();});
  await expect(fan.locator('button.chosen')).toHaveCount(1);
  await expect(fan.locator('button:disabled')).toHaveCount(22);
  await expect(page.locator('article h1')).toBeFocused({timeout:8000});
  await expect(page.locator('.daily-face img')).toHaveCount(0);
  await page.unroute('**/arcana/*.webp');
  await button(page,'Retry artwork').click();
  await expect(page.locator('.daily-face img')).toBeVisible();
  expect(await days(page)).toHaveLength(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('gallery walks, focuses and returns to the same card',async ({page})=>{
  await draw(page);
  await button(page,'Card 11 of 22').click();
  await page.locator('.card-star').click();
  await button(page,'View in Archive').click();
  await button(page,'Back to archive').click();
  const hall=page.locator('.passage');
  await expect(hall).toBeVisible();
  const saved=hall.locator('.portrait[data-unlocked=true]:visible').first();
  await saved.click();
  await expect(button(page,'Open reading')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(button(page,'Open reading')).toHaveCount(0);
  await hall.focus();
  const before=await hall.getAttribute('data-position');
  await page.keyboard.press('ArrowRight');
  await expect(hall).not.toHaveAttribute('data-position',before!);
  await page.keyboard.press('ArrowLeft');
  await saved.click();
  await button(page,'Open reading').click();
  await expect(page.getByRole('article')).toBeVisible();
  await button(page,'Back to archive').click();
  await expect(saved).toBeVisible();
});

test('a touch swipe only moves the fan, skip cuts to the saved result, then touch explores the hall',async ({browser})=>{
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try {
    const c=await page.context().newCDPSession(page);
    async function swipe(x:number,y:number) {
      const send=(type:'touchStart'|'touchMove'|'touchEnd',x:number) =>
        c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
      await send('touchStart',x);
      for(let dx=10;dx<=110;dx+=10) await send('touchMove',x-dx);
      await send('touchEnd',x-110);
    }
    await draw(page);
    const box=(await button(page,'Card 11 of 22').boundingBox())!;
    await swipe(185,box.y+box.height/2);
    expect(await days(page)).toHaveLength(0);
    await expect.poll(async()=> Math.round((await button(page,'Card 15 of 22').boundingBox())!.x)).toBe(Math.round(box.x));
    await page.emulateMedia({reducedMotion:'no-preference'});
    await expect(page.locator('.experience')).toHaveAttribute('data-motion','flow');
    await button(page,'Card 15 of 22').tap();
    await button(page,'Show result').tap();
    await expect(page.getByRole('article')).toBeVisible();
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('.card-star').tap();
    await button(page,'View in Archive').tap();
    await button(page,'Back to archive').tap();
    const hall=page.locator('.passage');
    await expect(hall).toBeVisible();
    await expect(button(page,'Overview')).toBeInViewport({ratio:1});
    const before=await hall.getAttribute('data-position');
    await swipe(190,280);
    await expect(hall).not.toHaveAttribute('data-position',before!);
    await expect(button(page,'Step back')).toHaveCount(0);
    expect(await days(page)).toHaveLength(1);
  } finally { await page.close(); }
});

for (const [width,height] of [[1280,840],[1366,768],[390,844],[320,568],[844,390]]) {
  test('one central card and a fast gust that leaves 21 cards in view at '+width,async ({page})=>{
    await page.setViewportSize({width,height});
    await draw(page);
    const cards=page.locator('.fan button');
    const middle=button(page,'Card 11 of 22');
    const intro=(await page.locator('.invitation').boundingBox())!;
    expect((await middle.boundingBox())!.y).toBeGreaterThan(intro.y+intro.height);
    const boxes=await cards.evaluateAll(nodes=>nodes.map(el=>{
      const {x,width}=el.getBoundingClientRect();
      return x+width/2;
    }));
    expect(Math.abs(boxes[10]-width/2)).toBeLessThan(1);
    expect(boxes[1]-boxes[0]).toBeLessThan(boxes[10]-boxes[9]);
    expect(boxes[21]-boxes[20]).toBeLessThan(boxes[11]-boxes[10]);
    await expect(cards.first()).toBeInViewport({ratio:1});
    await expect(cards.last()).toBeInViewport({ratio:1});
    await middle.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(button(page,'Card 10 of 22')).toBeFocused();
    await page.emulateMedia({reducedMotion:'no-preference'});
    await expect(page.locator('.experience')).toHaveAttribute('data-motion','flow');
    await page.keyboard.press('Enter');
    await expect(page.locator('.fan .chosen')).toHaveCount(1);
    // Seek the real CSS animations, so assertions are independent of frame rate.
    const samples=await cards.evaluateAll(nodes=>{
      const animations=nodes.map(n=>n.getAnimations().find(a=>a instanceof CSSAnimation)!);
      animations.forEach(a=>a.pause());
      return [0,700,2600,3900,1150].map(time=>{
        animations.forEach(a=>{a.currentTime=time;});
        return nodes.map(el=>{
          const {left,top,right,bottom}=el.getBoundingClientRect();
          return {left,top,right,bottom,y:(top+bottom)/2,visible:Number(getComputedStyle(el).opacity)};
        });
      });
    });
    const [initial,burst,fall,settled,suspended]=samples.map(frame=>frame.filter((_,i)=>i!==9));
    const avg=(data:typeof initial)=>data.reduce((sum,b)=>sum+b.y,0)/data.length;
    expect(avg(initial)-avg(burst)).toBeGreaterThan(height*.13);
    const near=samples[4][9];
    expect(near.bottom-near.top).toBeGreaterThan((samples[0][9].bottom-samples[0][9].top)*1.08);
    expect(near.left).toBeGreaterThan(0);
    expect(near.top).toBeGreaterThan(0);
    expect(Math.abs(avg(suspended)-avg(burst))).toBeLessThan(height*.035);
    expect(avg(fall)).toBeGreaterThan(avg(burst));
    expect(avg(settled)).toBeGreaterThan(avg(fall));
    expect(samples[3][9].bottom).toBeLessThan(Math.min(...settled.map(b=>b.top)));
    expect(settled.every(b=>b.visible>.65 && b.left>=0 && b.right<=width && b.bottom<=height)).toBe(true);
  });
}

test('a rejected save cannot be retried after the winning tab removes its record',async ({page,context})=>{
  const other=await context.newPage();
  await draw(page);
  await draw(other);
  await page.evaluate(()=>{
    const put=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){
      if(key.startsWith('pv:daily:')) throw new DOMException('Full','QuotaExceededError');
      put.call(this,key,value);
    };
  });
  await button(page,'Card 11 of 22').click();
  await expect(button(page,'Retry saving')).toBeVisible();
  await button(other,'Card 11 of 22').click();
  await expect(page.getByText('Your existing reading for this day has been restored.')).toBeVisible();
  const [winner]=await days(other);
  await expect(page.locator('.reading h1')).toHaveText(winner.reading.en.name);
  await other.evaluate(date=>localStorage.removeItem('pv:daily:v1:'+date),winner.date);
  await expect(page.getByRole('heading',{name:'This reading is not available in this browser.'})).toBeVisible();
  await expect(button(page,'Retry saving')).toHaveCount(0);
  await expect(page.locator('.daily-face')).toHaveCount(0);
  expect(await days(page)).toHaveLength(0);
});

test('a daily card joins the hall only after starring and keeps its reading after removal',async({page,context})=>{
  await draw(page);
  await button(page,'Card 11 of 22').click();
  const star=page.getByRole('button',{name:/^Add to archive/});
  await expect(star).toHaveAttribute('aria-pressed','false');
  await expect(star.locator('path')).toHaveCSS('fill','none');
  const [record]=await days(page);
  const other=await context.newPage();
  await other.goto('/#archive/overview/0');
  const unlocked=other.locator('.archive-grid button[data-unlocked=true]');
  await expect(other.locator('.archive-grid button')).toHaveCount(22);
  await expect(unlocked).toHaveCount(0);
  await star.press('Space');
  const gold=page.getByRole('button',{name:/^Remove from archive/});
  await expect(gold).toHaveAttribute('aria-pressed','true');
  await expect(gold.locator('path')).toHaveCSS('fill','rgb(255, 206, 77)');
  await expect(unlocked).toHaveCount(1);
  await page.reload();
  await expect(gold).toBeVisible();
  await gold.click();
  await expect(unlocked).toHaveCount(0);
  await page.reload();
  await expect(star).toBeVisible();
  await expect(page.locator('.reading h1')).toHaveText(record.reading.en.name);
  expect(await days(page)).toEqual([record]);
  await other.goto('/#archive/'+record.date);
  await expect(other).toHaveURL(/#ritual$/);
});

test('a failed star write never claims the card was collected',async({page})=>{
  await draw(page);
  await button(page,'Card 11 of 22').click();
  await expect(page.locator('.reading h1')).toBeVisible();
  await page.evaluate(()=>{
    const put=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v) {
      if(k.startsWith('pv:star:')) throw new DOMException('Full','QuotaExceededError');
      put.call(this,k,v);
    };
  });
  await page.locator('.card-star').click();
  await expect(page.locator('.card-star')).toHaveAttribute('aria-pressed','false');
  await expect(page.getByRole('alert').filter({hasText:'Could not update your archive'})).toBeVisible();
  expect(await days(page)).toHaveLength(1);
});
