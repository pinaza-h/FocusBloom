export type SessionType = 'focus' | 'shortBreak' | 'longBreak';

export type TimerStatus = 'idle' | 'running' | 'paused';

export type GrowthStageId = 'seedling' | 'sprout' | 'budding' | 'blooming' | 'resting';

export interface TimerDurationsMs {
  focus: number;
  shortBreak: number;
  longBreak: number;
}

export interface TimerConfig {
  durationsMs: TimerDurationsMs;
  sessionsPerCycle: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
}

export interface TimerState {
  sessionType: SessionType;
  status: TimerStatus;
  totalDurationMs: number;
  remainingMs: number;
  targetEndTimeMs: number | null;
  completedFocusInCycle: number;
  totalCompletedFocus: number;
  lastCompletionToken: number;
  lastCompletedSessionType: SessionType | null;
}

export interface PersistedTimerSnapshot {
  version: 1;
  state: TimerState;
  savedAtMs: number;
}
