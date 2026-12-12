import { describe, expect, it } from 'vitest';
import { initialState, transition, deriveExperience } from '@/domain/experience';

describe('M1-A entrance boundary', () => {
  it('enters immediately and a repeated ENTER has no effect', () => {
    const entered = transition(initialState, { type: 'ENTER' });
    expect(entered.view).toBe('selection');
    expect(transition(entered, { type: 'ENTER' })).toBe(entered);
  });
  it('keeps language, pause and selection when returning to the entrance', () => {
    let state = transition(initialState, { type: 'ENTER' });
    state = transition(state, { type: 'SELECT_DAILY' });
    state = transition(state, { type: 'SET_LOCALE', locale: 'zh-CN' });
    state = transition(state, { type: 'TOGGLE_MOTION' });
    state = transition(state, { type: 'RESTORE_VIEW', view: 'entrance' });
    expect(state).toEqual({ view: 'entrance', locale: 'zh-CN', ambientPaused: true, mode: 'daily' });
  });
  it('ignores selection at the entrance; does not create a reading', () => {
    expect(transition(initialState, { type: 'SELECT_DAILY' })).toBe(initialState);
  });
  it('derives one serenity baseline and stops motion for user/system preference', () => {
    expect(deriveExperience(initialState, false).profile).toBe('serenity');
    expect(deriveExperience(initialState, true).animate).toBe(false);
    expect(deriveExperience({ ...initialState, ambientPaused: true }, false).animate).toBe(false);
    expect(deriveExperience(initialState, false).animate).toBe(true);
  });
});
