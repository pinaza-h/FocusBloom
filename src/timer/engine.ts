import { DEFAULT_TIMER_CONFIG, GROWTH_STAGE_LABELS } from './config';
import type {
  GrowthStageId,
  SessionType,
  TimerConfig,
  TimerState,
} from './types';

export function createInitialTimerState(
  config: TimerConfig = DEFAULT_TIMER_CONFIG,
  initialSession: SessionType = 'focus',
): TimerState {
  const duration = config.durationsMs[initialSession];
  return {
    sessionType: initialSession,
    status: 'idle',
    totalDurationMs: duration,
    remainingMs: duration,
    targetEndTimeMs: null,
    completedFocusInCycle: 0,
    totalCompletedFocus: 0,
    lastCompletionToken: 0,
    lastCompletedSessionType: null,
  };
}

/**
 * Starts or resumes the active session using a wall-clock target timestamp.
 * Repeated calls while already running are safely ignored to prevent duplicate timers.
 */
export function startTimer(
  state: TimerState,
  config: TimerConfig,
  nowMs: number,
): TimerState {
  if (state.status === 'running') {
    return state;
  }

  const baseDuration = config.durationsMs[state.sessionType];
  const remainingMs = state.remainingMs > 0 ? state.remainingMs : baseDuration;
  const totalDurationMs = state.totalDurationMs > 0 ? state.totalDurationMs : baseDuration;

  return {
    ...state,
    status: 'running',
    totalDurationMs,
    remainingMs,
    targetEndTimeMs: nowMs + remainingMs,
  };
}

/**
 * Pauses a running timer and freezes exact remaining milliseconds.
 * If the target timestamp has already elapsed, completes the session immediately.
 */
export function pauseTimer(
  state: TimerState,
  config: TimerConfig,
  nowMs: number,
): TimerState {
  if (state.status !== 'running') {
    return state;
  }

  const remainingMs = computeRemainingMs(state.targetEndTimeMs, state.remainingMs, nowMs);
  if (remainingMs <= 0) {
    return completeCurrentSession(state, config, nowMs);
  }

  return {
    ...state,
    status: 'paused',
    remainingMs,
    targetEndTimeMs: null,
  };
}

/**
 * Stops the active session and restores the full configured duration for the current mode.
 */
export function resetTimer(state: TimerState, config: TimerConfig): TimerState {
  const duration = config.durationsMs[state.sessionType];
  return {
    ...state,
    status: 'idle',
    totalDurationMs: duration,
    remainingMs: duration,
    targetEndTimeMs: null,
  };
}

/**
 * Manually switches to a chosen session type (Focus, Short Break, Long Break).
 * Stops any running countdown so multiple sessions cannot run concurrently.
 */
export function switchSession(
  state: TimerState,
  nextSession: SessionType,
  config: TimerConfig,
): TimerState {
  if (state.sessionType === nextSession && state.status === 'idle') {
    return state;
  }

  const duration = config.durationsMs[nextSession];
  // If leaving a Long Break after completing all 4 focus sessions, reset cycle cleanly.
  const nextCompletedInCycle =
    state.sessionType === 'longBreak' && nextSession === 'focus' && state.completedFocusInCycle >= config.sessionsPerCycle
      ? 0
      : state.completedFocusInCycle;

  return {
    ...state,
    sessionType: nextSession,
    status: 'idle',
    totalDurationMs: duration,
    remainingMs: duration,
    targetEndTimeMs: null,
    completedFocusInCycle: nextCompletedInCycle,
  };
}

/**
 * Synchronizes a running timer against the current wall-clock timestamp.
 * Handles inactive/suspended browser tabs and guarantees remainingMs never goes negative.
 */
export function tickTimer(
  state: TimerState,
  config: TimerConfig,
  nowMs: number,
): TimerState {
  if (state.status !== 'running' || state.targetEndTimeMs === null) {
    return state;
  }

  const remainingMs = Math.max(0, state.targetEndTimeMs - nowMs);
  if (remainingMs > 0) {
    if (remainingMs === state.remainingMs) {
      return state;
    }
    return {
      ...state,
      remainingMs,
    };
  }

  return completeCurrentSession(state, config, nowMs);
}

/**
 * Completes the current session, advances Pomodoro cycle state,
 * and prepares the next session without auto-starting unless configured.
 */
export function completeCurrentSession(
  state: TimerState,
  config: TimerConfig,
  nowMs: number,
): TimerState {
  const { nextSession, nextCompletedInCycle, nextTotalCompleted } = resolveNextCycleState(
    state.sessionType,
    state.completedFocusInCycle,
    state.totalCompletedFocus,
    config.sessionsPerCycle,
    true,
  );

  const nextDuration = config.durationsMs[nextSession];
  const shouldAutoStart =
    nextSession === 'focus' ? config.autoStartFocus : config.autoStartBreaks;

  return {
    sessionType: nextSession,
    status: shouldAutoStart ? 'running' : 'idle',
    totalDurationMs: nextDuration,
    remainingMs: nextDuration,
    targetEndTimeMs: shouldAutoStart ? nowMs + nextDuration : null,
    completedFocusInCycle: nextCompletedInCycle,
    totalCompletedFocus: nextTotalCompleted,
    lastCompletionToken: state.lastCompletionToken + 1,
    lastCompletedSessionType: state.sessionType,
  };
}

/**
 * Skips the current session immediately and moves to the next logical Pomodoro step
 * without awarding a completed focus session.
 */
export function skipSession(state: TimerState, config: TimerConfig): TimerState {
  const { nextSession, nextCompletedInCycle, nextTotalCompleted } = resolveNextCycleState(
    state.sessionType,
    state.completedFocusInCycle,
    state.totalCompletedFocus,
    config.sessionsPerCycle,
    false,
  );

  const nextDuration = config.durationsMs[nextSession];
  return {
    ...state,
    sessionType: nextSession,
    status: 'idle',
    totalDurationMs: nextDuration,
    remainingMs: nextDuration,
    targetEndTimeMs: null,
    completedFocusInCycle: nextCompletedInCycle,
    totalCompletedFocus: nextTotalCompleted,
  };
}

/**
 * Applies updated durations from config cleanly when idle, or updates totalDurationMs safely.
 */
export function syncConfigDurations(state: TimerState, config: TimerConfig): TimerState {
  const configuredDuration = config.durationsMs[state.sessionType];
  if (state.status === 'idle' && state.remainingMs === state.totalDurationMs) {
    return {
      ...state,
      totalDurationMs: configuredDuration,
      remainingMs: configuredDuration,
    };
  }
  return state;
}

function resolveNextCycleState(
  currentSession: SessionType,
  completedFocusInCycle: number,
  totalCompletedFocus: number,
  sessionsPerCycle: number,
  awardCompletion: boolean,
): {
  nextSession: SessionType;
  nextCompletedInCycle: number;
  nextTotalCompleted: number;
} {
  if (currentSession === 'focus') {
    if (awardCompletion) {
      const incremented = completedFocusInCycle + 1;
      const nextSession: SessionType =
        incremented >= sessionsPerCycle ? 'longBreak' : 'shortBreak';
      return {
        nextSession,
        nextCompletedInCycle: Math.min(incremented, sessionsPerCycle),
        nextTotalCompleted: totalCompletedFocus + 1,
      };
    }

    const nextSession: SessionType =
      completedFocusInCycle >= sessionsPerCycle ? 'longBreak' : 'shortBreak';
    return {
      nextSession,
      nextCompletedInCycle: completedFocusInCycle,
      nextTotalCompleted: totalCompletedFocus,
    };
  }

  if (currentSession === 'longBreak') {
    return {
      nextSession: 'focus',
      nextCompletedInCycle: 0,
      nextTotalCompleted: totalCompletedFocus,
    };
  }

  // After a short break, if cycle already reached target count, start fresh at 0; otherwise keep count.
  return {
    nextSession: 'focus',
    nextCompletedInCycle:
      completedFocusInCycle >= sessionsPerCycle ? 0 : completedFocusInCycle,
    nextTotalCompleted: totalCompletedFocus,
  };
}

export function computeRemainingMs(
  targetEndTimeMs: number | null,
  fallbackRemainingMs: number,
  nowMs: number,
): number {
  if (targetEndTimeMs === null) {
    return Math.max(0, fallbackRemainingMs);
  }
  return Math.max(0, targetEndTimeMs - nowMs);
}

/**
 * Formats remaining milliseconds as MM:SS using ceiling seconds so 00:00 appears only at 0ms.
 */
export function formatCountdown(remainingMs: number): string {
  const safeMs = Math.max(0, remainingMs);
  const totalSeconds = Math.ceil(safeMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Computes normalized [0, 1] elapsed progress for the circular dial and plant growth.
 */
export function getSessionProgress(state: TimerState): number {
  if (state.totalDurationMs <= 0) return 0;
  const elapsed = state.totalDurationMs - Math.max(0, state.remainingMs);
  return Math.min(1, Math.max(0, elapsed / state.totalDurationMs));
}

/**
 * Maps focus progress to botanical growth stages, or returns 'resting' during breaks.
 */
export function getGrowthStage(
  progress: number,
  sessionType: SessionType,
): { stage: GrowthStageId; label: string } {
  if (sessionType === 'shortBreak') {
    return { stage: 'resting', label: 'Gentle Pause' };
  }
  if (sessionType === 'longBreak') {
    return { stage: 'resting', label: 'Deep Rest' };
  }

  if (progress < 0.25) {
    return { stage: 'seedling', label: GROWTH_STAGE_LABELS.seedling };
  }
  if (progress < 0.55) {
    return { stage: 'sprout', label: GROWTH_STAGE_LABELS.sprout };
  }
  if (progress < 0.85) {
    return { stage: 'budding', label: GROWTH_STAGE_LABELS.budding };
  }
  return { stage: 'blooming', label: GROWTH_STAGE_LABELS.blooming };
}
