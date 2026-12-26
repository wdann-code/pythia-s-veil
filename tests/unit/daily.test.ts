import { expect, it, vi } from 'vitest';
import { deck, validateDeck, sample, collection, type Day } from '@/domain/daily';
import { createRepository, key, type DailyPort } from '@/adapters/daily';

const day='2026-12-12';
function fixture() {
  const data = new Map<string,string>();
  const port: DailyPort = {
    now: () => ({ date: day, instant: day+'T12:00:00.000Z', zone: 'UTC' }),
    get: k => data.get(k) ?? null, put: (k,v) => { data.set(k,v); },
    keys: () => [...data.keys()], lock: async action => action(),
    uint: vi.fn(()=>21), uuid: () => 'test-id',
  };
  return { data, port, repo: createRepository(port) };
}

it('covers all major arcana and rejects biased tail values and broken decks', () => {
  expect(deck).toHaveLength(22);
  expect(new Set(deck.map((_,i)=>sample(()=>i).id))).toHaveLength(22);
  expect(sample(vi.fn().mockReturnValueOnce(0xffffffff).mockReturnValueOnce(0))).toBe(deck[0]);
  expect(()=>sample(()=>-1)).toThrow();
  expect(()=>validateDeck([...deck.slice(1),deck[1]])).toThrow();
});

it('reuses the first bilingual reading without rolling again, even if theme changes', async () => {
  const {repo,port}=fixture();
  const first=await repo.resolve(day, 'love');
  expect(first.status).toBe('saved');
  const next=await repo.resolve(day, 'career');
  expect(next).toMatchObject({status:'existing',record:first.record});
  expect(port.uint).toHaveBeenCalledTimes(1);
  expect(repo.list().records[0].theme).toBe('love');
  expect(repo.list().records[0].reading['zh-CN'].name).toBe('世界');
});

it('does not draw across midnight or without a lock', async () => {
  const {repo,port}=fixture();
  expect((await repo.resolve('2026-12-11','open')).status).toBe('dateChanged');
  port.lock=undefined;
  expect((await repo.resolve(day,'open')).status).toBe('noLock');
  expect(port.uint).not.toHaveBeenCalled();
});

it('retains the candidate after a quota error, reuses it on retry, and groups duplicate cards', async () => {
  const {repo,port}=fixture();
  const put=port.put;
  port.put=()=>{throw new Error('quota');};
  const failed=await repo.resolve(day,'inner');
  expect(failed.status).toBe('unsaved');
  expect(repo.list().records).toHaveLength(0);
  port.put=put;
  const retry=await repo.resolve(day,'inner',failed.record);
  expect(retry).toMatchObject({status:'saved',record:failed.record});
  expect(port.uint).toHaveBeenCalledTimes(1);
  const previous: Day={...retry.record!, date:'2026-12-11', id:'yesterday'};
  const slots=collection([retry.record!,previous]);
  expect(slots).toHaveLength(22);
  expect(slots.filter(s=>s.history.length)).toHaveLength(1);
  expect(slots[21].history).toHaveLength(2);
});

it('preserves malformed records, unknown versions and impossible dates', async () => {
  const {data,repo,port}=fixture();
  const {record}=await repo.resolve(day,'open');
  for(const value of ['{','null',JSON.stringify({...record, schemaVersion:99}),
    JSON.stringify({...record,cardId:'unknown'}),JSON.stringify({...record,reading:{}})]) {
    data.set(key(day), value);
    expect((await repo.resolve(day,'open')).status).toBe('corrupt');
    expect(data.get(key(day))).toBe(value);
  }
  data.set(key('2026-02-30'),JSON.stringify({...record,date:'2026-02-30'}));
  expect(repo.list().records).toHaveLength(0);
  expect(port.uint).toHaveBeenCalledTimes(1);
});

it('quarantines conflicting draft identities without unlocking, overwriting or rerolling', async () => {
  const {data,repo,port}=fixture();
  const {record}=await repo.resolve(day,'open');
  const saved=record!;
  for (const change of [
    {cardId:deck[0].id},
    {profile:saved.profile==='hope'?'serenity':'hope'},
    ...(['en','zh-CN'] as const).map(locale=>({reading:{...saved.reading,
      [locale]:{...saved.reading[locale],name:deck[0][locale].name}}})),
  ]) {
    const raw=JSON.stringify({...saved,...change});
    data.set(key(day),raw);
    expect(repo.list()).toEqual({records:[],invalid:[day],unavailable:false});
    expect(JSON.parse(repo.unreadable()!)[key(day)]).toBe(raw);
    expect((await repo.resolve(day,'open')).status).toBe('corrupt');
    expect(data.get(key(day))).toBe(raw);
  }
  expect(port.uint).toHaveBeenCalledTimes(1);
});

it('maps the 22 positions one-to-one after a random cut and keeps every position unbiased', () => {
  for (let cut=0;cut<deck.length;cut++) {
    const cards=deck.map((_,i)=>sample(()=>cut,i));
    expect(new Set(cards).size).toBe(deck.length);
    expect(cards[0]).toBe(deck[cut]);
  }
  expect(()=>sample(()=>0,22)).toThrow();
});

it('uses all seven profiles and preserves earlier daily snapshots verbatim', async ()=>{
  expect(new Set(deck.map(c=>c.profile)).size).toBe(7);
  const {repo,port,data}=fixture();
  const {record}=await repo.resolve(day,'open');
  expect(record?.profile).toBe('harmony');
  const old={...record,contentVersion:'draft-1',profile:'serenity'};
  data.set(key(day),JSON.stringify(old));
  expect(await repo.resolve(day,'career')).toEqual({status:'existing',record:old});
  expect(port.uint).toHaveBeenCalledTimes(1);
  data.set(key(day),JSON.stringify({...old,profile:'hope'}));
  expect(repo.list().invalid).toEqual([day]);
});

it('keeps draft-2 text and never redraws after a copy revision', async () => {
  const {data,repo,port}=fixture();
  const {record}=await repo.resolve(day,'open');
  expect(record?.contentVersion).toBe('draft-4');
  const old={...record!,contentVersion:'draft-2'};
  old.reading['zh-CN'].interpretation='旧版每日解读。';
  old.reading.en.suggestion='An earlier suggestion.';
  const raw=JSON.stringify(old);
  data.set(key(day),raw);
  expect(await repo.resolve(day,'inner')).toEqual({status:'existing',record:old});
  expect(data.get(key(day))).toBe(raw);
  expect(port.uint).toHaveBeenCalledTimes(1);
});

it.each([
  [19, 'wonder', 'hope'],
  [12, 'mystery', 'serenity'],
  [15, 'mystery', 'mystery'],
] as const)('uses the approved music for card %i without reassigning older days', async (number, profile, previous) => {
  const { data, repo, port } = fixture();
  vi.mocked(port.uint).mockReturnValue(number);
  const { record } = await repo.resolve(day, 'open');
  expect(record).toMatchObject({ cardId: deck[number].id, contentVersion: 'draft-4', profile });
  for (const contentVersion of ['draft-2', 'draft-3']) {
    const old = { ...record, contentVersion, profile: previous };
    data.set(key(day), JSON.stringify(old));
    expect(await repo.resolve(day, 'love')).toEqual({ status: 'existing', record: old });
    if (previous !== profile) {
      data.set(key(day), JSON.stringify({ ...old, profile }));
      expect(repo.list().invalid).toEqual([day]);
      data.set(key(day), JSON.stringify({ ...record, profile: previous }));
      expect(repo.list().invalid).toEqual([day]);
    }
  }
  expect(port.uint).toHaveBeenCalledTimes(1);
});
