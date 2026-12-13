import { test, expect } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

test('a gesture starts test audio, the reveal crossfades once, and preferences survive reload', async ({page}) => {
  await page.addInitScript(() => {
    const nodes: AudioBufferSourceNode[] = [];
    const create = AudioContext.prototype.createBufferSource;
    AudioContext.prototype.createBufferSource = function() {
      const source = create.call(this);
      nodes.push(source);
      return source;
    };
    const ramps: number[] = [];
    const ramp = AudioParam.prototype.linearRampToValueAtTime;
    AudioParam.prototype.linearRampToValueAtTime = function(value, time) {
      ramps.push(value);
      return ramp.call(this, value, time);
    };
    Object.assign(window, { probe: () => ({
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
  await button('Sound settings').click();
  expect((await probe()).loops).toBe(0);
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
  await expect(page.locator('.experience')).toHaveAttribute('data-profile','hope');
  await expect.poll(async ()=>(await probe()).bells).toBe(1);
  expect((await probe()).ramps.slice(count)).toEqual(expect.arrayContaining([0,1]));
  await button('简体中文').click();
  await button('查看收藏').click();
  await expect(page.getByRole('heading',{name:'指引记录'})).toBeVisible();
  expect(await probe()).toMatchObject({loops:2,stereo:2,bells:1});
  await page.reload();
  await button('声音设置').click();
  await expect(page.getByRole('slider',{name:'背景音乐'})).toHaveValue('36');
  expect(await probe()).toMatchObject({loops:0,bells:0});
});

test('blocked audio and damaged preferences cannot block a reading', async ({page})=>{
  await page.addInitScript(()=>{
    localStorage.setItem('pv:prefs:v1','bad');
    Object.defineProperty(window,'AudioContext',{value:undefined});
  });
  await page.goto('/#ritual');
  await page.getByRole('radio',{name:/Daily Arcana/}).check();
  await page.getByRole('button',{name:'Begin ritual'}).click();
  await page.getByRole('button',{name:'Card 11 of 22'}).click();
  await expect(page.getByRole('article')).toBeVisible();
  await page.getByRole('button',{name:'简体中文'}).click();
  expect(await page.evaluate(()=>localStorage.getItem('pv:prefs:v1'))).toBe('bad');
});
