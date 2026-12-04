import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { DEFAULT_TIMER_CONFIG, SESSION_META } from './config';
import {
  formatCountdown,
  getGrowthStage,
  getSessionProgress,
  pauseTimer,
  resetTimer,
  skipSession,
  startTimer,
  switchSession,
  syncConfigDurations,
  tickTimer,
} from './engine';
import { notifySessionComplete, requestNotificationPermissionIfSupported } from './notifications';
import { loadAndHydrateTimerState, saveTimerSnapshot } from './storage';
import type { GrowthStageId, SessionType, TimerConfig, TimerState } from './types';

const DEFAULT_DOCUMENT_TITLE = 'FocusBloom — Cozy Focus Sanctuary';
const TICK_INTERVAL_MS = 250;

type TimerAction =
  | { type: 'START'; nowMs: number; config: TimerConfig }
  | { type: 'PAUSE'; nowMs: number; config: TimerConfig }
  | { type: 'RESET'; config: TimerConfig }
  | { type: 'SKIP'; config: TimerConfig }
  | { type: 'SWITCH_SESSION'; sessionType: SessionType; config: TimerConfig }
  | { type: 'TICK'; nowMs: number; config: TimerConfig }
  | { type: 'SYNC_CONFIG'; config: TimerConfig };

function timerReducer(state: TimerState, action: TimerAction): TimerState {
  switch (action.type) {
    case 'START':
      return startTimer(state, action.config, action.nowMs);
    case 'PAUSE':
      return pauseTimer(state, action.config, action.nowMs);
    case 'RESET':
      return resetTimer(state, action.config);
    case 'SKIP':
      return skipSession(state, action.config);
    case 'SWITCH_SESSION':
      return switchSession(state, action.sessionType, action.config);
    case 'TICK':
      return tickTimer(state, action.config, action.nowMs);
    case 'SYNC_CONFIG':
      return syncConfigDurations(state, action.config);
    default:
      return state;
  }
}

export interface UseFocusTimerResult {
  state: TimerState;
  sessionType: SessionType;
  status: TimerState['status'];
  formattedTime: string;
  progress: number;
  growthStage: GrowthStageId;
  growthStageLabel: string;
  caption: string;
  primaryButtonLabel: string;
  isBreak: boolean;
  isPristine: boolean;
  completedFocusInCycle: number;
  sessionsPerCycle: number;
  totalCompletedFocus: number;
  completionNotice: string | null;
  dismissCompletionNotice: () => void;
  start: () => void;
  pause: () => void;
  toggleStartPause: () => void;
  reset: () => void;
  skip: () => void;
  selectSession: (nextSession: SessionType) => void;
}

/**
 * Reusable React hook driving the FocusBloom timer engine with timestamp accuracy,
 * tab visibility synchronization, cycle tracking, document title updates, and persistence.
 */
export function useFocusTimer(config: TimerConfig = DEFAULT_TIMER_CONFIG): UseFocusTimerResult {
  const [state, dispatch] = useReducer(timerReducer, config, (cfg) =>
    loadAndHydrateTimerState(cfg, Date.now()),
  );

  const [completionNotice, setCompletionNotice] = useState<string | null>(null);
  const lastNotifiedTokenRef = useRef<number>(state.lastCompletionToken);
  const configRef = useRef<TimerConfig>(config);
  configRef.current = config;

  // Keep idle durations aligned if caller updates config.
  useEffect(() => {
    dispatch({ type: 'SYNC_CONFIG', config });
  }, [config]);

  // Single active interval while running; cleaned up on pause/idle/unmount.
  useEffect(() => {
    if (state.status !== 'running') {
      return;
    }

    const runTick = () => {
      dispatch({ type: 'TICK', nowMs: Date.now(), config: configRef.current });
    };

    const intervalId = window.setInterval(runTick, TICK_INTERVAL_MS);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        runTick();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, [state.status]);

  // Persist structural timer transitions (avoids writing on every 250ms tick).
  useEffect(() => {
    saveTimerSnapshot(state, Date.now());
  }, [
    state.sessionType,
    state.status,
    state.targetEndTimeMs,
    state.totalDurationMs,
    state.completedFocusInCycle,
    state.totalCompletedFocus,
    state.lastCompletionToken,
  ]);

  // Save exact remaining state on page unload/refresh if paused or running.
  useEffect(() => {
    const handleBeforeUnload = () => {
      saveTimerSnapshot(state, Date.now());
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [state]);

  // Sync browser tab title with live countdown.
  const formattedTime = useMemo(() => formatCountdown(state.remainingMs), [state.remainingMs]);

  useEffect(() => {
    if (state.status === 'idle' && state.remainingMs === state.totalDurationMs) {
      document.title = DEFAULT_DOCUMENT_TITLE;
      return;
    }
    const modeLabel = SESSION_META[state.sessionType].shortLabel;
    document.title = `${formattedTime} • ${modeLabel} — FocusBloom`;

    return () => {
      document.title = DEFAULT_DOCUMENT_TITLE;
    };
  }, [formattedTime, state.remainingMs, state.sessionType, state.status, state.totalDurationMs]);

  // Fire completion notification once per finished session.
  useEffect(() => {
    if (
      state.lastCompletionToken > lastNotifiedTokenRef.current &&
      state.lastCompletedSessionType
    ) {
      lastNotifiedTokenRef.current = state.lastCompletionToken;
      const completed = state.lastCompletedSessionType;
      setCompletionNotice(SESSION_META[completed].completionMessage);
      notifySessionComplete(completed);
    }
  }, [state.lastCompletionToken, state.lastCompletedSessionType]);

  const start = useCallback(() => {
    setCompletionNotice(null);
    requestNotificationPermissionIfSupported();
    dispatch({ type: 'START', nowMs: Date.now(), config: configRef.current });
  }, []);

  const pause = useCallback(() => {
    dispatch({ type: 'PAUSE', nowMs: Date.now(), config: configRef.current });
  }, []);

  const toggleStartPause = useCallback(() => {
    if (state.status === 'running') {
      pause();
    } else {
      start();
    }
  }, [pause, start, state.status]);

  const reset = useCallback(() => {
    setCompletionNotice(null);
    dispatch({ type: 'RESET', config: configRef.current });
  }, []);

  const skip = useCallback(() => {
    setCompletionNotice(null);
    dispatch({ type: 'SKIP', config: configRef.current });
  }, []);

  const selectSession = useCallback((nextSession: SessionType) => {
    setCompletionNotice(null);
    dispatch({ type: 'SWITCH_SESSION', sessionType: nextSession, config: configRef.current });
  }, []);

  const dismissCompletionNotice = useCallback(() => {
    setCompletionNotice(null);
  }, []);

  const progress = useMemo(() => getSessionProgress(state), [state]);
  const { stage: growthStage, label: growthStageLabel } = useMemo(
    () => getGrowthStage(progress, state.sessionType),
    [progress, state.sessionType],
  );

  const meta = SESSION_META[state.sessionType];
  const caption =
    state.status === 'running'
      ? meta.runningCaption
      : state.status === 'paused'
        ? meta.pausedCaption
        : meta.idleCaption;

  const primaryButtonLabel =
    state.status === 'running'
      ? 'Pause'
      : state.status === 'paused'
        ? meta.resumeLabel
        : meta.startLabel;

  const isPristine =
    state.status === 'idle' && state.remainingMs === state.totalDurationMs;

  return {
    state,
    sessionType: state.sessionType,
    status: state.status,
    formattedTime,
    progress,
    growthStage,
    growthStageLabel,
    caption,
    primaryButtonLabel,
    isBreak: state.sessionType !== 'focus',
    isPristine,
    completedFocusInCycle: state.completedFocusInCycle,
    sessionsPerCycle: config.sessionsPerCycle,
    totalCompletedFocus: state.totalCompletedFocus,
    completionNotice,
    dismissCompletionNotice,
    start,
    pause,
    toggleStartPause,
    reset,
    skip,
    selectSession,
  };
}
