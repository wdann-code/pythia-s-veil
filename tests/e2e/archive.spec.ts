import {test,expect,type Page} from '@playwright/test';
import {deck,compose,type Day} from '../../src/domain/daily';
import {currentVersion} from '../../src/domain/emotion';

test.use({reducedMotion:'reduce'});
const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
function entry(index:number,day=index+1):Day {
  const card=deck[index],date='2026-01-'+String(day).padStart(2,'0');
  return {date,id:'fixture-'+day,instant:date+'T10:00:00.000Z',zone:'UTC',theme:'open',
    cardId:card.id,reading:compose(card,'open'),profile:card.profile,schemaVersion:1,contentVersion:currentVersion};
}
async function hall(page:Page,days:Day[]=[]){
  await page.addInitScript(data=>{
    for(const d of data) localStorage.setItem('pv:daily:v1:'+d.date,JSON.stringify(d));
  },days);
  await page.goto('/#archive');
  await expect(page.locator('.passage')).toBeVisible();
  await expect(page.locator('.portrait')).toHaveCount(22);
}
async function overview(page:Page,days:Day[]=[]){
  await hall(page,days);
  await button(page,'Overview').click();
  await expect(page.locator('.archive-grid button')).toHaveCount(22);
}
test('uncollected slots can be explored without unlocking artwork, music or readings',async({page})=>{
  await overview(page);
  const slot=page.locator('.archive-grid button').nth(3);
  await expect(slot).toBeEnabled();
  await slot.click();
  await expect(page.getByRole('heading',{name:'The Empress'})).toBeFocused();
  await expect(page.locator('.experience')).toHaveAttribute('data-profile','serenity');
  await expect(page.locator('.daily-face, .history, .emotion-label')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(slot).toBeFocused();
});
test('keyboard and browser back preserve the most recent card and historical reading',async({page})=>{
  const old={...entry(9,24),theme:'love' as const,reading:compose(deck[9],'love')};
  await overview(page,[...deck.map((_,i)=>entry(i)),old]);
  await expect(page.getByText('22 / 22 arcana collected')).toBeVisible();
  const slots=page.locator('.archive-grid button');
  await slots.first().focus();
  for(let i=0;i<3;i++)await page.keyboard.press('ArrowRight');
  await expect(slots.nth(3)).toBeFocused();
  await page.keyboard.press('Enter');
  for(let i=0;i<5;i++)await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('heading',{name:'Strength'})).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('heading',{name:'The Hermit'})).toBeFocused();
  await expect(page.locator('.history button')).toHaveCount(2);
  await expect(page.getByText(old.reading.en.interpretation,{exact:true})).toBeVisible();
  await page.locator('.history button').last().click();
  await expect(page.getByText(entry(9).reading.en.interpretation,{exact:true})).toBeVisible();
  await page.goBack();
  await expect(slots.nth(9)).toBeFocused();
});

test('all 22 saved readings use their own profile and remain in place across language changes',async({page})=>{
  await overview(page,deck.map((_,i)=>entry(i)));
  await page.locator('.archive-grid button').first().click();
  const region=page.locator('.experience');
  const heading=page.locator('.reading h1');
  await expect(button(page,'Previous card')).toBeDisabled();
  for(const [i,card] of deck.entries()){
    if(i) await page.keyboard.press('ArrowRight');
    await expect(heading).toHaveText(card.en.name);
    await expect(region).toHaveAttribute('data-profile',card.profile);
  }
  await expect(button(page,'Next card')).toBeDisabled();
  await button(page,'简体中文').click();
  await expect(heading).toHaveText("世界");
  await button(page,'声音设置').click();
  const volume=page.getByRole('slider',{name:'背景音乐'});
  await volume.press('ArrowLeft');
  await page.keyboard.press('Escape');
  await expect(heading).toHaveText("世界");
  await expect(page.locator('.emotion-label')).toHaveText('联结与温暖');
});

test('the original hall stays first, and collapse returns to the current portrait',async({page})=>{
  await hall(page,[entry(8),entry(9),entry(9,24)]);
  await expect(button(page,'Gallery')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.archive-grid')).toHaveCount(0);
  const strength=button(page,'Strength');
  await strength.click();
  await button(page,'Open reading').click();
  await expect(page.getByRole('heading',{name:'Strength'})).toBeVisible();
  await button(page,'Next card').click();
  await expect(page.locator('.history button')).toHaveCount(2);
  await page.locator('.history button').last().click();
  await button(page,'Back to archive').click();
  const hermit=button(page,'The Hermit');
  await expect(hermit).toHaveAttribute('aria-pressed','true');
  await expect(hermit).toBeFocused();
  await page.keyboard.press('Enter');
  await button(page,'Previous card').click();
  await page.goBack();
  await expect(strength).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('.portrait[aria-pressed=true]')).toHaveCount(0);
  await expect(page.locator('.passage')).toBeVisible();
});

test('mouse dragging, resize and direct return to overview',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await overview(page,deck.slice(3,11).map((_,i)=>entry(i+3)));
  await expect(page.getByText('8 / 22 arcana collected')).toBeVisible();
  const grid=page.locator('.archive-grid button');
  await grid.nth(8).click();
  const art=page.locator('.album-art .album-stage');
  const box=(await art.boundingBox())!;
  await page.mouse.move(box.x+.75*box.width,box.y+box.height/2);
  await page.mouse.down();
  await page.mouse.move(box.x+.2*box.width,box.y+box.height/2,{steps:6});
  await page.mouse.up();
  await expect(page.getByRole('heading',{name:'The Hermit'})).toBeVisible();
  await page.setViewportSize({width:390,height:844});
  await button(page,'Back to overview').click();
  await expect(grid.nth(9)).toBeFocused();
  await expect(grid.nth(9)).toBeInViewport();
  await expect(page.locator('.album-stage')).toHaveCount(0);
});

test('touch swipes, native vertical reading and locked cards at narrow width',async({browser})=>{
  const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:320,height:568},reducedMotion:'reduce'});
  try {
    const cdp=await page.context().newCDPSession(page);
    async function swipe(x:number,y:number,dx:number,dy=0){
      for(let i=0;i<=6;i++) await cdp.send('Input.dispatchTouchEvent',{
        type:i?'touchMove':'touchStart',touchPoints:[{x:x+dx*i/6,y:y+dy*i/6}]});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }
    await overview(page,[entry(8),entry(9)]);
    const grid=page.locator('.archive-grid button');
    await grid.nth(3).tap();
    for(let i=4;i<=8;i++){
      await swipe(231,283,-166);
      await expect(page.locator('.reading h1')).toHaveText(deck[i].en.name);
    }
    await expect(page.getByRole('heading',{name:'Strength'})).toBeVisible();
    await swipe(224,270,-152);
    await expect(page.getByRole('heading',{name:'The Hermit'})).toBeVisible();
    await swipe(151,383,-2,-170);
    await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(0);
    await expect(page.getByRole('heading',{name:'The Hermit'})).toBeVisible();
    await button(page,'Back to overview').tap();
    await expect(grid.nth(9)).toBeInViewport();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await page.close();}
});

test('rejects a date belonging to another card, even on a direct visit',async({page})=>{
  await overview(page,[entry(8)]);
  await page.goto('/#archive/detail/4/2026-01-09');
  await expect(page).toHaveURL(/#archive\/overview\/4$/);
  await expect(page.locator('.archive-grid button').nth(4)).toBeFocused();
  await expect(page.locator('.history')).toHaveCount(0);
});
