import { describe, expect, it } from 'vitest';
import {
  createInitialTimerState,
  createTimerConfig,
  DEFAULT_TIMER_CONFIG,
  formatCountdown,
  getGrowthStage,
  getSessionProgress,
  hydrateTimerState,
  pauseTimer,
  resetTimer,
  skipSession,
  startTimer,
  switchSession,
  tickTimer,
} from './index';

describe('FocusBloom timer engine', () => {
  it('initializes with default 25m focus, 5m short break, and 15m long break', () => {
    expect(DEFAULT_TIMER_CONFIG.durationsMs.focus).toBe(25 * 60_000);
    expect(DEFAULT_TIMER_CONFIG.durationsMs.shortBreak).toBe(5 * 60_000);
    expect(DEFAULT_TIMER_CONFIG.durationsMs.longBreak).toBe(15 * 60_000);

    const state = createInitialTimerState();
    expect(state.sessionType).toBe('focus');
    expect(state.status).toBe('idle');
    expect(state.remainingMs).toBe(25 * 60_000);
    expect(formatCountdown(state.remainingMs)).toBe('25:00');
  });

  it('supports starting, pausing, resuming, and ignores repeated clicks', () => {
    const t0 = 1_000_000;
    let state = createInitialTimerState(DEFAULT_TIMER_CONFIG);

    // Start at t0
    state = startTimer(state, DEFAULT_TIMER_CONFIG, t0);
    expect(state.status).toBe('running');
    expect(state.targetEndTimeMs).toBe(t0 + 25 * 60_000);

    // Repeated start click while running should be a safe no-op
    const repeatedStart = startTimer(state, DEFAULT_TIMER_CONFIG, t0 + 5_000);
    expect(repeatedStart).toBe(state);

    // Advance 30s and pause
    state = tickTimer(state, DEFAULT_TIMER_CONFIG, t0 + 30_000);
    expect(state.remainingMs).toBe(24 * 60_000 + 30_000);

    state = pauseTimer(state, DEFAULT_TIMER_CONFIG, t0 + 30_000);
    expect(state.status).toBe('paused');
    expect(state.targetEndTimeMs).toBeNull();
    expect(state.remainingMs).toBe(24 * 60_000 + 30_000);

    // Repeated pause click while paused is a no-op
    const repeatedPause = pauseTimer(state, DEFAULT_TIMER_CONFIG, t0 + 40_000);
    expect(repeatedPause).toBe(state);

    // Resume 10s later — remaining time must still be 24:30
    state = startTimer(state, DEFAULT_TIMER_CONFIG, t0 + 40_000);
    expect(state.status).toBe('running');
    expect(state.targetEndTimeMs).toBe(t0 + 40_000 + (24 * 60_000 + 30_000));
    expect(formatCountdown(state.remainingMs)).toBe('24:30');
  });

  it('resets the active session cleanly without altering cycle count', () => {
    const t0 = 1_000_000;
    let state = createInitialTimerState(DEFAULT_TIMER_CONFIG);
    state = { ...state, completedFocusInCycle: 2, totalCompletedFocus: 2 };
    state = startTimer(state, DEFAULT_TIMER_CONFIG, t0);
    state = tickTimer(state, DEFAULT_TIMER_CONFIG, t0 + 60_000);

    state = resetTimer(state, DEFAULT_TIMER_CONFIG);
    expect(state.status).toBe('idle');
    expect(state.remainingMs).toBe(25 * 60_000);
    expect(state.targetEndTimeMs).toBeNull();
    expect(state.completedFocusInCycle).toBe(2);
  });

  it('follows the exact 4-focus Pomodoro cycle into long break and repeats', () => {
    const config = createTimerConfig({
      durationsMinutes: { focus: 1, shortBreak: 1, longBreak: 2 },
    });
    let now = 10_000;
    let state = createInitialTimerState(config);

    // 1. Focus -> Short Break
    state = startTimer(state, config, now);
    now += 60_000;
    state = tickTimer(state, config, now);
    expect(state.sessionType).toBe('shortBreak');
    expect(state.status).toBe('idle');
    expect(state.completedFocusInCycle).toBe(1);
    expect(state.totalCompletedFocus).toBe(1);

    // 2. Short Break -> Focus
    state = startTimer(state, config, now);
    now += 60_000;
    state = tickTimer(state, config, now);
    expect(state.sessionType).toBe('focus');
    expect(state.status).toBe('idle');
    expect(state.completedFocusInCycle).toBe(1);

    // 3. Focus -> Short Break (2/4)
    state = startTimer(state, config, now);
    now += 60_000;
    state = tickTimer(state, config, now);
    expect(state.sessionType).toBe('shortBreak');
    expect(state.completedFocusInCycle).toBe(2);

    // 4. Short Break -> Focus
    state = startTimer(state, config, now);
    now += 60_000;
    state = tickTimer(state, config, now);
    expect(state.sessionType).toBe('focus');

    // 5. Focus -> Short Break (3/4)
    state = startTimer(state, config, now);
    now += 60_000;
    state = tickTimer(state, config, now);
    expect(state.sessionType).toBe('shortBreak');
    expect(state.completedFocusInCycle).toBe(3);

    // 6. Short Break -> Focus
    state = startTimer(state, config, now);
    now += 60_000;
    state = tickTimer(state, config, now);
    expect(state.sessionType).toBe('focus');

    // 7. Focus -> Long Break (4/4)
    state = startTimer(state, config, now);
    now += 60_000;
    state = tickTimer(state, config, now);
    expect(state.sessionType).toBe('longBreak');
    expect(state.completedFocusInCycle).toBe(4);
    expect(state.totalCompletedFocus).toBe(4);
    expect(state.remainingMs).toBe(2 * 60_000);

    // 8. Long Break -> Focus (resets cycle counter, preserves totalCompletedFocus)
    state = startTimer(state, config, now);
    now += 2 * 60_000;
    state = tickTimer(state, config, now);
    expect(state.sessionType).toBe('focus');
    expect(state.completedFocusInCycle).toBe(0);
    expect(state.totalCompletedFocus).toBe(4);
  });

  it('skips sessions without falsely awarding completed focus counts', () => {
    let state = createInitialTimerState(DEFAULT_TIMER_CONFIG);
    state = startTimer(state, DEFAULT_TIMER_CONFIG, 1_000);

    state = skipSession(state, DEFAULT_TIMER_CONFIG);
    expect(state.sessionType).toBe('shortBreak');
    expect(state.status).toBe('idle');
    expect(state.completedFocusInCycle).toBe(0);
    expect(state.totalCompletedFocus).toBe(0);

    state = skipSession(state, DEFAULT_TIMER_CONFIG);
    expect(state.sessionType).toBe('focus');
    expect(state.remainingMs).toBe(25 * 60_000);
  });

  it('switches modes cleanly and stops any active countdown', () => {
    let state = createInitialTimerState(DEFAULT_TIMER_CONFIG);
    state = startTimer(state, DEFAULT_TIMER_CONFIG, 5_000);
    state = switchSession(state, 'longBreak', DEFAULT_TIMER_CONFIG);

    expect(state.sessionType).toBe('longBreak');
    expect(state.status).toBe('idle');
    expect(state.targetEndTimeMs).toBeNull();
    expect(state.remainingMs).toBe(15 * 60_000);
  });

  it('never goes into negative time even after huge clock jumps', () => {
    const t0 = 1_000_000;
    let state = createInitialTimerState(DEFAULT_TIMER_CONFIG);
    state = startTimer(state, DEFAULT_TIMER_CONFIG, t0);

    // Jump 2 hours forward (e.g., laptop slept)
    state = tickTimer(state, DEFAULT_TIMER_CONFIG, t0 + 2 * 60 * 60_000);
    expect(state.remainingMs).toBeGreaterThanOrEqual(0);
    expect(state.sessionType).toBe('shortBreak');
    expect(state.status).toBe('idle');
    expect(state.remainingMs).toBe(5 * 60_000);
  });

  it('maps focus elapsed progress to botanical growth stages and break resting state', () => {
    const config = createTimerConfig({ durationsMinutes: { focus: 10 } });
    let state = createInitialTimerState(config);
    expect(getSessionProgress(state)).toBe(0);
    expect(getGrowthStage(0, 'focus').stage).toBe('seedling');

    state = { ...state, remainingMs: 6 * 60_000 }; // 40% elapsed
    expect(getGrowthStage(getSessionProgress(state), 'focus').stage).toBe('sprout');

    state = { ...state, remainingMs: 3 * 60_000 }; // 70% elapsed
    expect(getGrowthStage(getSessionProgress(state), 'focus').stage).toBe('budding');

    state = { ...state, remainingMs: 30_000 }; // 95% elapsed
    expect(getGrowthStage(getSessionProgress(state), 'focus').stage).toBe('blooming');

    expect(getGrowthStage(0.5, 'shortBreak').stage).toBe('resting');
  });

  it('hydrates interrupted running/paused sessions gracefully across refreshes', () => {
    const t0 = 500_000;
    const running = startTimer(createInitialTimerState(DEFAULT_TIMER_CONFIG), DEFAULT_TIMER_CONFIG, t0);

    // Restored 10 minutes later while still running
    const restoredMidway = hydrateTimerState(running, DEFAULT_TIMER_CONFIG, t0 + 10 * 60_000);
    expect(restoredMidway.status).toBe('running');
    expect(restoredMidway.remainingMs).toBe(15 * 60_000);

    // Restored after session already elapsed while tab was closed
    const restoredExpired = hydrateTimerState(running, DEFAULT_TIMER_CONFIG, t0 + 40 * 60_000);
    expect(restoredExpired.status).toBe('idle');
    expect(restoredExpired.sessionType).toBe('shortBreak');
    expect(restoredExpired.remainingMs).toBe(5 * 60_000);
    expect(restoredExpired.completedFocusInCycle).toBe(1);
  });
});
