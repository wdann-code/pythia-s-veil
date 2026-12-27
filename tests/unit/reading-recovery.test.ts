import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { dailyRepository } from '@/adapters/daily';
import { browserNavigation } from '@/adapters/platform/navigation';
import { compose, deck, type Day } from '@/domain/daily';
import { useDaily } from '@/features/experience/use-daily';

afterEach(()=>vi.restoreAllMocks());

it('keeps the other tab’s verified result over a rejected candidate when reads then fail',async ()=>{
  const date='2026-12-13';
  function day(index:number):Day {
    const card=deck[index];
    return {schemaVersion:1,contentVersion:'draft-1',id:card.id,date,instant:date+'T00:00:00.000Z',
      zone:'UTC',theme:'open',cardId:card.id,profile:card.profile,reading:compose(card,'open')};
  }
  const candidate=day(0), winner=day(1);
  vi.spyOn(dailyRepository,'today').mockReturnValue(date);
  const list=vi.spyOn(dailyRepository,'list').mockReturnValue({records:[],invalid:[],unavailable:false});
  vi.spyOn(dailyRepository,'resolve').mockResolvedValue({status:'unsaved',record:candidate});
  const restore=vi.fn();
  const {result}=renderHook(()=>useDaily(`reading/${date}`,browserNavigation,restore));
  await act(()=>result.current.commit(candidate));
  expect(result.current.unsaved).toBe(true);
  list.mockReturnValue({records:[winner],invalid:[],unavailable:false});
  act(()=>{ result.current.refresh(); });
  expect(result.current.record).toBe(winner);
  list.mockReturnValue({records:[],invalid:[],unavailable:true});
  act(()=>{ result.current.refresh(); });
  expect(result.current.record).toBe(winner);
  expect(result.current.unsaved).toBe(false);
  expect(result.current.library.records).toHaveLength(0);
  expect(result.current.issue).toBe('restored');

  // A later deletion must not revive the losing tab's old save action.
  list.mockReturnValue({records:[],invalid:[],unavailable:false});
  act(()=>{ result.current.refresh(); });
  expect(result.current.record).toBeUndefined();
  expect(result.current.current).toBeUndefined();
  expect(result.current.unsaved).toBe(false);
  expect(result.current.issue).toBeNull();
});
