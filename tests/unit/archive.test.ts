import {expect,it} from 'vitest';
import {archiveLocation,archiveView,restoreArchive,swipeStep} from '@/domain/archive';

it('rejects invalid locations and resolves history to the card being left on collapse',()=>{
  for(const invalid of ['archive/flow/22','archive/detail/-1','archive/flow/3/2026-01-01','archive/overview/2.5','archive/overview/00']){
    expect(archiveLocation(invalid)).toBeNull();
  }
  expect(archiveLocation('archive/flow/3')).toBeNull();
  expect(archiveView('hall',30)).toBe('archive/hall/21');
  expect(archiveView('hall',-1)).toBe('archive/hall/0');
  expect(restoreArchive('archive/detail/9','archive/overview/3')).toBe('archive/overview/9');
  expect(restoreArchive('archive/solo/9','archive')).toBe('archive/hall/9');
  expect(restoreArchive('archive/solo/8','archive/hall/9')).toBe('archive/hall/8');
  expect(restoreArchive('archive/overview/3','archive/detail/8')).toBe('archive/detail/8');
});

it('requires horizontal intent and distance or speed and stops at one step',()=>{
  expect(swipeStep(6,0,1,250)).toBe(0);
  expect(swipeStep(-99,110,100,250)).toBe(0);
  expect(swipeStep(45,5,200,250)).toBe(0);
  expect(swipeStep(-24,4,50,250)).toBe(1);
  expect(swipeStep(580,3,1000,250)).toBe(-1);
});
