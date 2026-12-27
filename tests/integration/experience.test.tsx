import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Experience } from '@/features/experience/experience';
import type { NavigationPort } from '@/adapters/platform/navigation';

function setup() {
  const navigation: NavigationPort = { current: () => 'entrance', push: vi.fn(), subscribe: () => () => {} };
  render(<Experience navigation={navigation} />);
  return navigation;
}
describe('Entrance interactions', () => {
  it('navigates once under repeated activation and immediately focuses the selection heading', () => {
    const navigation = setup();
    const enter = screen.getByRole('button', { name: 'Enter the Veil' });
    fireEvent.click(enter); fireEvent.click(enter);
    expect(navigation.push).toHaveBeenCalledTimes(1);
    expect(navigation.push).toHaveBeenCalledWith('selection');
    expect(screen.getByRole('heading', { name: 'Choose your ritual' })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Enter the Veil' })).not.toBeInTheDocument();
  });
  it('includes visible language shortcuts in the names available to voice control', () => {
    setup();
    expect(screen.getByRole('button', { name: 'EN · English' })).toHaveTextContent('EN');
    expect(screen.getByRole('button', { name: '中 · 简体中文' })).toHaveTextContent('中');
  });
  it('keeps preferences and selected mode after returning and reentering', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Enter the Veil' }));
    fireEvent.click(screen.getByRole('radio', { name: /Daily Arcana/ }));
    fireEvent.click(screen.getByRole('button', { name: '中 · 简体中文' }));
    fireEvent.click(screen.getByRole('button', { name: '动效 · 暂停环境动效' }));
    fireEvent.click(screen.getByRole('button', { name: '返回入口' }));
    fireEvent.click(screen.getByRole('button', { name: '进入帷幕' }));
    expect(screen.getByRole('radio', { name: /每日指引/ })).toBeChecked();
    expect(screen.getByRole('button', { name: '静止 · 继续环境动效' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: '开始仪式' })).toBeEnabled();
    expect(screen.getByRole('radio', { name: /三重神谕/ })).toBeEnabled();
  });
});
