import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BloomDialPreview } from '../components/sanctuary/BloomDialPreview';
import { ACTIVE_TIMER_STORAGE_KEY, createTimerConfig } from './index';

describe('FocusBloom UI & useFocusTimer integration', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-04T12:00:00Z'));
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('starts, pauses, resumes, resets, and updates growth stage & progress ring', () => {
    const config = createTimerConfig({
      durationsMinutes: { focus: 10, shortBreak: 5, longBreak: 15 },
    });

    const { container } = render(<BloomDialPreview config={config} />);

    expect(screen.getByRole('timer').textContent).toBe('10:00');
    expect(screen.getByText('Seedling Stage')).toBeTruthy();
    expect(container.querySelector('[data-growth-stage="seedling"]')).toBeTruthy();

    // Start
    fireEvent.click(screen.getByRole('button', { name: /Start Focus/i }));
    expect(screen.getByRole('button', { name: /Pause/i })).toBeTruthy();

    // Advance 4 minutes -> 40% progress -> Sprouting Gently
    act(() => {
      vi.advanceTimersByTime(4 * 60_000);
    });
    expect(screen.getByRole('timer').textContent).toBe('06:00');
    expect(screen.getByText('Sprouting Gently')).toBeTruthy();
    expect(container.querySelector('[data-growth-stage="sprout"]')).toBeTruthy();

    // Pause and verify clock holds steady
    fireEvent.click(screen.getByRole('button', { name: /Pause/i }));
    expect(screen.getByRole('button', { name: /Resume Focus/i })).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(screen.getByRole('timer').textContent).toBe('06:00');

    // Resume and advance to 90% -> Full Bloom
    fireEvent.click(screen.getByRole('button', { name: /Resume Focus/i }));
    act(() => {
      vi.advanceTimersByTime(5 * 60_000);
    });
    expect(screen.getByRole('timer').textContent).toBe('01:00');
    expect(screen.getByText('Full Bloom')).toBeTruthy();
    expect(container.querySelector('[data-growth-stage="blooming"]')).toBeTruthy();

    // Reset restores 10:00 and idle state
    fireEvent.click(screen.getByRole('button', { name: /Reset timer/i }));
    expect(screen.getByRole('timer').textContent).toBe('10:00');
    expect(screen.getByRole('button', { name: /Start Focus/i })).toBeTruthy();
  });

  it('stays accurate across simulated browser tab suspension using timestamps + visibilitychange', () => {
    const config = createTimerConfig({
      durationsMinutes: { focus: 25, shortBreak: 5, longBreak: 15 },
    });

    render(<BloomDialPreview config={config} />);
    fireEvent.click(screen.getByRole('button', { name: /Start Focus/i }));

    // Simulate OS/tab sleep without interval ticks firing by jumping Date.now() forward 12 minutes
    const jumped = Date.now() + 12 * 60_000;
    vi.setSystemTime(jumped);

    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'visible',
    });

    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(screen.getByRole('timer').textContent).toBe('13:00');
    expect(document.title).toContain('13:00');
  });

  it('transitions on completion without auto-starting break and updates cycle dots', () => {
    const config = createTimerConfig({
      durationsMinutes: { focus: 1, shortBreak: 5, longBreak: 15 },
    });

    render(<BloomDialPreview config={config} />);

    fireEvent.click(screen.getByRole('button', { name: /Start Focus/i }));
    act(() => {
      vi.advanceTimersByTime(60_500);
    });

    // Now sitting idle on Short Break 05:00 with 1 completed bloom
    expect(screen.getByRole('timer').textContent).toBe('05:00');
    expect(screen.getByRole('button', { name: /Start Break/i })).toBeTruthy();
    expect(screen.getByText('1 of 4 blooms')).toBeTruthy();
    expect(screen.getByText(/Focus bloom complete/i)).toBeTruthy();
  });

  it('supports switching modes and skipping sessions cleanly', () => {
    render(<BloomDialPreview />);

    fireEvent.click(screen.getByRole('tab', { name: /Long Break/i }));
    expect(screen.getByRole('timer').textContent).toBe('15:00');
    expect(screen.getByText('Deep Rest')).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: /Focus/i }));
    expect(screen.getByRole('timer').textContent).toBe('25:00');

    // Skip Focus -> Short Break without incrementing cycle count
    fireEvent.click(screen.getByRole('button', { name: /Skip to next session/i }));
    expect(screen.getByRole('timer').textContent).toBe('05:00');
    expect(screen.getByText('0 of 4 blooms')).toBeTruthy();
  });

  it('persists and restores active session across page refresh', () => {
    const config = createTimerConfig({
      durationsMinutes: { focus: 20, shortBreak: 5, longBreak: 15 },
    });

    const { unmount } = render(<BloomDialPreview config={config} />);
    fireEvent.click(screen.getByRole('button', { name: /Start Focus/i }));

    act(() => {
      vi.advanceTimersByTime(5 * 60_000);
    });
    expect(screen.getByRole('timer').textContent).toBe('15:00');
    expect(window.localStorage.getItem(ACTIVE_TIMER_STORAGE_KEY)).toBeTruthy();

    // Unmount and simulate 2 minutes elapsing before reload
    unmount();
    vi.setSystemTime(Date.now() + 2 * 60_000);

    render(<BloomDialPreview config={config} />);
    expect(screen.getByRole('timer').textContent).toBe('13:00');
    expect(screen.getByRole('button', { name: /Pause/i })).toBeTruthy();
  });
});
