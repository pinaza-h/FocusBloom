import { createInitialTimerState, tickTimer } from './engine';
import type { PersistedTimerSnapshot, SessionType, TimerConfig, TimerState } from './types';

export const ACTIVE_TIMER_STORAGE_KEY = 'focusbloom_active_timer_v1';

const VALID_SESSIONS = new Set<SessionType>(['focus', 'shortBreak', 'longBreak']);

/**
 * Saves the active timer state so page refreshes preserve remaining time gracefully.
 */
export function saveTimerSnapshot(state: TimerState, nowMs: number = Date.now()): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const payload: PersistedTimerSnapshot = {
      version: 1,
      state,
      savedAtMs: nowMs,
    };
    window.localStorage.setItem(ACTIVE_TIMER_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-browsing errors gracefully.
  }
}

/**
 * Restores and reconciles a persisted timer snapshot with the current wall clock.
 * Never produces negative remaining time; handles elapsed or corrupted snapshots safely.
 */
export function loadAndHydrateTimerState(
  config: TimerConfig,
  nowMs: number = Date.now(),
): TimerState {
  const fallback = createInitialTimerState(config);

  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(ACTIVE_TIMER_STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<PersistedTimerSnapshot>;
    if (!parsed || parsed.version !== 1 || !parsed.state) {
      return fallback;
    }

    return hydrateTimerState(parsed.state, config, nowMs);
  } catch {
    return fallback;
  }
}

export function hydrateTimerState(
  rawState: Partial<TimerState>,
  config: TimerConfig,
  nowMs: number,
): TimerState {
  const fallback = createInitialTimerState(config);

  const sessionType: SessionType =
    rawState.sessionType && VALID_SESSIONS.has(rawState.sessionType)
      ? rawState.sessionType
      : 'focus';

  const configuredDuration = config.durationsMs[sessionType];
  const totalDurationMs =
    typeof rawState.totalDurationMs === 'number' &&
    Number.isFinite(rawState.totalDurationMs) &&
    rawState.totalDurationMs > 0
      ? rawState.totalDurationMs
      : configuredDuration;

  const remainingMs =
    typeof rawState.remainingMs === 'number' &&
    Number.isFinite(rawState.remainingMs) &&
    rawState.remainingMs >= 0
      ? Math.min(rawState.remainingMs, totalDurationMs)
      : configuredDuration;

  const completedFocusInCycle =
    typeof rawState.completedFocusInCycle === 'number' &&
    Number.isFinite(rawState.completedFocusInCycle) &&
    rawState.completedFocusInCycle >= 0
      ? Math.min(Math.floor(rawState.completedFocusInCycle), config.sessionsPerCycle)
      : 0;

  const totalCompletedFocus =
    typeof rawState.totalCompletedFocus === 'number' &&
    Number.isFinite(rawState.totalCompletedFocus) &&
    rawState.totalCompletedFocus >= 0
      ? Math.floor(rawState.totalCompletedFocus)
      : 0;

  const status =
    rawState.status === 'running' || rawState.status === 'paused' || rawState.status === 'idle'
      ? rawState.status
      : 'idle';

  const targetEndTimeMs =
    status === 'running' &&
    typeof rawState.targetEndTimeMs === 'number' &&
    Number.isFinite(rawState.targetEndTimeMs)
      ? rawState.targetEndTimeMs
      : null;

  const sanitized: TimerState = {
    sessionType,
    status: status === 'running' && targetEndTimeMs === null ? 'paused' : status,
    totalDurationMs,
    remainingMs,
    targetEndTimeMs,
    completedFocusInCycle,
    totalCompletedFocus,
    lastCompletionToken:
      typeof rawState.lastCompletionToken === 'number' && rawState.lastCompletionToken >= 0
        ? Math.floor(rawState.lastCompletionToken)
        : 0,
    lastCompletedSessionType:
      rawState.lastCompletedSessionType && VALID_SESSIONS.has(rawState.lastCompletedSessionType)
        ? rawState.lastCompletedSessionType
        : null,
  };

  if (sanitized.status === 'running') {
    // Reconcile elapsed time while the tab was closed/refreshed.
    // Note: if it expired while away, tickTimer transitions cleanly without auto-starting into negative time.
    const reconciled = tickTimer(sanitized, config, nowMs);
    if (reconciled.lastCompletionToken > sanitized.lastCompletionToken) {
      // Do not replay a stale completion notification banner on reload; keep state clean.
      return {
        ...reconciled,
        lastCompletionToken: sanitized.lastCompletionToken,
        lastCompletedSessionType: fallback.lastCompletedSessionType,
      };
    }
    return reconciled;
  }

  return sanitized;
}
