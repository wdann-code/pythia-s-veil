import { test, expect, type Page } from '@playwright/test';

test.use({ reducedMotion: 'reduce', hasTouch: true });

async function musicProbe(page:Page) {
  await page.addInitScript(()=>{
    const loops:AudioBufferSourceNode[]=[];
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      start.apply(this,args);
      if(this.loop) loops.push(this);
    };
    Object.assign(window,{musicLoops:()=>loops.map(node=>node.context.state)});
  });
  return ()=>page.evaluate(()=>Reflect.get(window,'musicLoops')());
}

test('direct archive entry and reload unlock music on first interaction without moving a slider',async({page})=>{
  const music=await musicProbe(page);
  await page.goto('/#archive');
  const portrait=page.locator('.portrait:visible').first();
  await expect(portrait).toBeVisible();
  expect(await music()).toEqual([]);
  await portrait.click();
  await expect.poll(music).toEqual(['running']);
  await page.reload();
  await page.locator('.passage').press('ArrowRight');
  await expect.poll(music).toEqual(['running']);
  await page.getByRole('button',{name:'Sound settings'}).click();
  await expect(page.getByRole('slider',{name:'Music'})).toHaveValue('35');
  await page.getByRole('checkbox',{name:'Music'}).uncheck();
  await page.reload();
  await portrait.click();
  await page.getByRole('button',{name:'Sound settings'}).click();
  await expect(page.getByRole('checkbox',{name:'Music'})).not.toBeChecked();
  await expect(page.getByRole('button',{name:'Start audio'})).toHaveCount(0);
  expect(await music()).toEqual([]);
});

test('a first tap on the speaker starts enabled music and keeps the volume controls accessible',async({page})=>{
  const music=await musicProbe(page);
  await page.goto('/#archive');
  await page.getByRole('button',{name:'Sound settings'}).tap();
  await expect(page.getByRole('slider',{name:'Music'})).toHaveValue('35');
  await expect.poll(music).toEqual(['running']);
});

test('a gesture starts test audio, the reveal crossfades once, and preferences survive reload', async ({page}) => {
  await page.addInitScript(() => {
    const live=new Set<AudioBufferSourceNode>();
    const nodes: AudioBufferSourceNode[] = [];
    const create = AudioContext.prototype.createBufferSource;
    AudioContext.prototype.createBufferSource = function() {
      const source = create.call(this);
      nodes.push(source);
      live.add(source);
      source.addEventListener('ended',()=>live.delete(source));
      return source;
    };
    const ramps: number[] = [];
    const ramp = AudioParam.prototype.linearRampToValueAtTime;
    AudioParam.prototype.linearRampToValueAtTime = function(value, time) {
      ramps.push(value);
      return ramp.call(this, value, time);
    };
    Object.assign(window, { probe: () => ({
      active:[...live].filter(s=>s.loop).map(s=>nodes.indexOf(s)),
      stereo: nodes.filter(s=>s.loop && s.buffer?.numberOfChannels===2).length,
      loops: nodes.filter(s=>s.loop).length, bells: nodes.filter(s=>!s.loop).length,
      playing: nodes[0]?.context.state === 'running', ramps,
    }) });
    const random = crypto.getRandomValues.bind(crypto);
    Object.defineProperty(crypto,'getRandomValues',{value:(array:Uint32Array)=>
      array instanceof Uint32Array && array.length===1 ? array.fill(0) : random(array)});
  });
  const probe = () => page.evaluate(()=>Reflect.get(window,'probe')());
  const button = (name:string)=>page.getByRole('button',{name,exact:true});
  await page.goto('/#ritual');
  await expect(button('Sound settings')).toBeVisible();
  expect((await probe()).loops).toBe(0);
  await button('Sound settings').click();
  await page.getByRole('checkbox',{name:'Music'}).uncheck();
  await expect(page.getByRole('checkbox',{name:'Sound effects'})).toBeChecked();
  await page.getByRole('checkbox',{name:'Music'}).check();
  await page.getByRole('slider',{name:'Music'}).press('ArrowRight');
  await expect.poll(async ()=>(await probe()).playing).toBe(true);
  await page.keyboard.press('Escape');
  await page.getByRole('radio',{name:/Daily Arcana/}).check();
  await button('Begin ritual').click();

  await expect(page.locator('.experience')).toHaveAttribute('data-profile','serenity');
  const count = (await probe()).ramps.length;
  await button('Card 11 of 22').click();
  await expect(page.locator('.experience')).toHaveAttribute('data-profile','transformation');
  await expect.poll(async ()=>(await probe()).bells).toBe(1);
  await expect.poll(async ()=>(await probe()).ramps.slice(count)).toContain(0);
  await expect.poll(async ()=>(await probe()).active).toHaveLength(2);
  await expect.poll(async ()=>(await probe()).active).toHaveLength(1);
  expect((await probe()).active).not.toContain(0);
  await expect(page.locator('.emotion-label')).toHaveText('Transformation');
  await button('中 · 简体中文').click();
  await page.getByRole('button',{name:/^加入收藏/}).click();
  await button('查看收藏').click();
  await expect(page.getByRole('heading',{name:'指引记录'})).toBeVisible();
  expect(await probe()).toMatchObject({loops:2,stereo:2,bells:1});
  await button('返回收藏').click();
  const root=page.locator('.experience');
  await expect(root).toHaveAttribute('data-profile','serenity');
  const card=page.locator('.portrait[data-unlocked=true]');
  await card.click();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(360);
  await expect(root).toHaveAttribute('data-profile','serenity');
  await card.click();
  await expect(root).toHaveAttribute('data-profile','transformation');
  await button('总览').click();
  await expect(root).toHaveAttribute('data-profile','serenity');
  await page.reload();
  await expect(button('声音设置')).toBeVisible();
  expect(await probe()).toMatchObject({loops:0,bells:0});
  await button('声音设置').click();
  await expect(page.getByRole('slider',{name:'背景音乐'})).toHaveValue('36');
  await expect.poll(probe).toMatchObject({loops:1,bells:0,playing:true});
});

test('blocked audio and damaged preferences cannot block a reading', async ({page})=>{
  await page.addInitScript(()=>{
    localStorage.setItem('pv:prefs:v1','bad');
    Object.defineProperty(window,'AudioContext',{value:undefined});
  });
  await page.goto('/#ritual');
  await page.getByRole('button',{name:'Sound settings'}).click();
  await expect(page.getByRole('status')).toContainText('Preferences only apply');
  await page.keyboard.press('Escape');
  await page.getByRole('radio',{name:/Daily Arcana/}).check();
  await page.getByRole('button',{name:'Begin ritual'}).click();
  await page.getByRole('button',{name:'Card 11 of 22'}).click();
  await expect(page.getByRole('article')).toBeVisible();
  await page.getByRole('button',{name:'简体中文'}).click();
  expect(await page.evaluate(()=>localStorage.getItem('pv:prefs:v1'))).toBe('bad');
});
