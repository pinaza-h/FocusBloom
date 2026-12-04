import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { SettingsSheetContent } from '../components/sanctuary/SettingsSheetContent';
import {
  createBloomEntry,
  DEFAULT_PERSISTED_DATA,
  DEFAULT_USER_PREFERENCES,
  FOCUSBLOOM_DATA_KEY,
  getLocalDateKey,
  loadPersistedData,
  sanitizePreferences,
  savePersistedData,
  summarizeLast7Days,
  summarizeToday,
} from './index';

describe('Phase 5 Local Persistence, Bloom Garden & Settings', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('handles empty or corrupted localStorage gracefully and round-trips valid data', () => {
    expect(loadPersistedData()).toEqual(DEFAULT_PERSISTED_DATA);

    window.localStorage.setItem(FOCUSBLOOM_DATA_KEY, '{not-valid-json');
    expect(loadPersistedData()).toEqual(DEFAULT_PERSISTED_DATA);

    const bloom = createBloomEntry({
      durationMinutes: 25,
      speciesId: 'tulip',
      intention: 'Read Chapter 2',
      completedAt: new Date(2026, 11, 4, 15, 30),
    });

    const payload = {
      version: 1 as const,
      preferences: {
        ...DEFAULT_USER_PREFERENCES,
        theme: 'golden' as const,
        focusMinutes: 40,
        autoStartBreaks: true,
        intention: 'Read Chapter 2',
      },
      blooms: [bloom],
    };

    savePersistedData(payload);
    const loaded = loadPersistedData();
    expect(loaded.preferences.theme).toBe('golden');
    expect(loaded.preferences.focusMinutes).toBe(40);
    expect(loaded.preferences.autoStartBreaks).toBe(true);
    expect(loaded.preferences.intention).toBe('Read Chapter 2');
    expect(loaded.blooms).toHaveLength(1);
    expect(loaded.blooms[0].speciesId).toBe('tulip');
  });

  it('sanitizes out-of-range durations and summarizes today + 7-day rhythm accurately', () => {
    const sanitized = sanitizePreferences({
      focusMinutes: 999,
      shortBreakMinutes: -5,
      sessionsPerCycle: 1,
      theme: 'unknown-theme' as never,
    });
    expect(sanitized.focusMinutes).toBe(180);
    expect(sanitized.shortBreakMinutes).toBe(1);
    expect(sanitized.sessionsPerCycle).toBe(2);
    expect(sanitized.theme).toBe('sunbeam');

    const now = new Date(2026, 11, 4, 18, 0);
    const yesterday = new Date(2026, 11, 3, 14, 0);

    const blooms = [
      createBloomEntry({ durationMinutes: 25, speciesId: 'cherryBlossom', intention: 'Notes', completedAt: now }),
      createBloomEntry({ durationMinutes: 15, speciesId: 'chamomile', intention: '', completedAt: now }),
      createBloomEntry({ durationMinutes: 30, speciesId: 'lavender', intention: 'Essay', completedAt: yesterday }),
    ];

    const today = summarizeToday(blooms, now);
    expect(today.count).toBe(2);
    expect(today.totalMinutes).toBe(40);

    const rhythm = summarizeLast7Days(blooms, now);
    expect(rhythm).toHaveLength(7);
    expect(rhythm[6].dateKey).toBe(getLocalDateKey(now));
    expect(rhythm[6].totalMinutes).toBe(40);
    expect(rhythm[6].isToday).toBe(true);
    expect(rhythm[5].totalMinutes).toBe(30);
  });

  it('records a bloom on focus completion and shows it in Windowsill & Bloom Garden', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 4, 12, 0, 0));

    savePersistedData({
      version: 1,
      preferences: {
        ...DEFAULT_USER_PREFERENCES,
        focusMinutes: 1,
        intention: 'Study Biology',
      },
      blooms: [],
    });

    render(<App />);

    expect(screen.getByRole('timer').textContent).toBe('01:00');
    fireEvent.click(screen.getByRole('button', { name: /Start Focus/i }));

    act(() => {
      vi.advanceTimersByTime(60_500);
    });

    // QuickPreviewStrip reflects live bloom count
    expect(screen.getByText('1 today')).toBeTruthy();
    expect(screen.getByText(/1 bloom • 1m/i)).toBeTruthy();

    // Open Bloom Garden modal and verify flower tile + stats
    fireEvent.click(screen.getByRole('button', { name: /Open bloom garden/i }));
    expect(screen.getByText('1 flower')).toBeTruthy();
    expect(screen.getByText('Study Biology')).toBeTruthy();
  });

  it('updates custom durations, theme, and confirms before resetting garden stats', () => {
    const onUpdate = vi.fn();
    const onReset = vi.fn();

    render(
      <SettingsSheetContent
        preferences={DEFAULT_USER_PREFERENCES}
        totalBloomsCount={3}
        onUpdatePreferences={onUpdate}
        onResetStats={onReset}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Increase Focus' }));
    expect(onUpdate).toHaveBeenCalledWith({ focusMinutes: 26 });

    fireEvent.click(screen.getByRole('switch', { name: /Auto-start breaks/i }));
    expect(onUpdate).toHaveBeenCalledWith({ autoStartBreaks: true });

    // First click asks for confirmation without deleting immediately
    fireEvent.click(screen.getByRole('button', { name: /Reset garden stats/i }));
    expect(onReset).not.toHaveBeenCalled();
    expect(screen.getByText('Clear all saved blooms?')).toBeTruthy();

    // Confirm triggers reset callback
    fireEvent.click(screen.getByRole('button', { name: /Confirm reset/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
