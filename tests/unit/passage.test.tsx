import { fireEvent, render, screen, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { collection } from '@/domain/daily';
import { Passage } from '@/features/experience/passage';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it.each([false, true])('keeps keyboard navigation and activation as portraits move (animate=%s)', async animate => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(390);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(678);
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  let paintFrame: FrameRequestCallback | undefined;
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    paintFrame = callback;
    return 1;
  });
  vi.stubGlobal('cancelAnimationFrame', () => { paintFrame = undefined; });
  const settle = () => act(() => paintFrame?.(performance.now() + 1_000));

  render(<Passage slots={collection([])} locale="en" animate={animate} start={0} closeUp={false} open={vi.fn()} face={() => null}/>);
  settle();
  const hall = screen.getByRole('region', {name:'Gallery'});
  const original = within(hall).getAllByRole('button')[0];
  original.focus();
  fireEvent.keyDown(document.activeElement!, {key:'ArrowRight'});
  expect(document.activeElement).not.toBe(original);
  fireEvent.keyDown(document.activeElement!, {key:'ArrowRight'});
  settle();
  expect(hall).toHaveAttribute('data-position', '2000');
  expect(original).not.toBeVisible();
  const portrait = document.activeElement!;
  expect(portrait).toBeVisible();
  expect(within(hall).getAllByRole('button')).toContain(portrait);
  await userEvent.keyboard(animate ? '{Enter}' : ' ');
  settle();
  expect(portrait).toHaveAttribute('aria-pressed', 'true');
  expect(portrait).toHaveFocus();
});
