import type { SessionType, TimerConfig, TimerDurationsMs } from './types';

export const MINUTES_TO_MS = 60_000;

export const DEFAULT_DURATIONS_MINUTES: Record<SessionType, number> = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
};

export const DEFAULT_DURATIONS_MS: TimerDurationsMs = {
  focus: DEFAULT_DURATIONS_MINUTES.focus * MINUTES_TO_MS,
  shortBreak: DEFAULT_DURATIONS_MINUTES.shortBreak * MINUTES_TO_MS,
  longBreak: DEFAULT_DURATIONS_MINUTES.longBreak * MINUTES_TO_MS,
};

export const DEFAULT_TIMER_CONFIG: TimerConfig = {
  durationsMs: DEFAULT_DURATIONS_MS,
  sessionsPerCycle: 4,
  autoStartBreaks: false,
  autoStartFocus: false,
};

export interface SessionPresentationMeta {
  label: string;
  shortLabel: string;
  idleCaption: string;
  runningCaption: string;
  pausedCaption: string;
  startLabel: string;
  resumeLabel: string;
  completionMessage: string;
}

export const SESSION_META: Record<SessionType, SessionPresentationMeta> = {
  focus: {
    label: 'Focus',
    shortLabel: 'Focus',
    idleCaption: 'Ready to nurture a new bloom',
    runningCaption: 'Growing quietly, one breath at a time',
    pausedCaption: 'Resting gently — resume whenever ready',
    startLabel: 'Start Focus',
    resumeLabel: 'Resume Focus',
    completionMessage: 'Focus bloom complete! Time for a cozy break.',
  },
  shortBreak: {
    label: 'Short Break',
    shortLabel: 'Break',
    idleCaption: 'Sip some tea and rest your eyes',
    runningCaption: 'Taking a soft pause to recharge',
    pausedCaption: 'Break paused — take your time',
    startLabel: 'Start Break',
    resumeLabel: 'Resume Break',
    completionMessage: 'Short break finished! Ready to bloom again?',
  },
  longBreak: {
    label: 'Long Break',
    shortLabel: 'Long Break',
    idleCaption: 'Stretch, hydrate & breathe deeply',
    runningCaption: 'Enjoying a well-earned long rest',
    pausedCaption: 'Long break paused — no rush',
    startLabel: 'Start Long Break',
    resumeLabel: 'Resume Break',
    completionMessage: 'Full cycle complete! Fresh energy for a new cycle.',
  },
};

export const GROWTH_STAGE_LABELS: Record<'seedling' | 'sprout' | 'budding' | 'blooming', string> = {
  seedling: 'Seedling Stage',
  sprout: 'Sprouting Gently',
  budding: 'Budding',
  blooming: 'Full Bloom',
};

export function createTimerConfig(
  overrides?: Partial<Omit<TimerConfig, 'durationsMs'>> & {
    durationsMinutes?: Partial<Record<SessionType, number>>;
    durationsMs?: Partial<TimerDurationsMs>;
  },
): TimerConfig {
  const durationsMs: TimerDurationsMs = {
    focus: sanitizeDurationMs(
      overrides?.durationsMs?.focus ??
        (overrides?.durationsMinutes?.focus !== undefined
          ? overrides.durationsMinutes.focus * MINUTES_TO_MS
          : DEFAULT_DURATIONS_MS.focus),
      DEFAULT_DURATIONS_MS.focus,
    ),
    shortBreak: sanitizeDurationMs(
      overrides?.durationsMs?.shortBreak ??
        (overrides?.durationsMinutes?.shortBreak !== undefined
          ? overrides.durationsMinutes.shortBreak * MINUTES_TO_MS
          : DEFAULT_DURATIONS_MS.shortBreak),
      DEFAULT_DURATIONS_MS.shortBreak,
    ),
    longBreak: sanitizeDurationMs(
      overrides?.durationsMs?.longBreak ??
        (overrides?.durationsMinutes?.longBreak !== undefined
          ? overrides.durationsMinutes.longBreak * MINUTES_TO_MS
          : DEFAULT_DURATIONS_MS.longBreak),
      DEFAULT_DURATIONS_MS.longBreak,
    ),
  };

  const sessionsPerCycle =
    overrides?.sessionsPerCycle && overrides.sessionsPerCycle >= 1
      ? Math.floor(overrides.sessionsPerCycle)
      : DEFAULT_TIMER_CONFIG.sessionsPerCycle;

  return {
    durationsMs,
    sessionsPerCycle,
    autoStartBreaks: overrides?.autoStartBreaks ?? DEFAULT_TIMER_CONFIG.autoStartBreaks,
    autoStartFocus: overrides?.autoStartFocus ?? DEFAULT_TIMER_CONFIG.autoStartFocus,
  };
}

function sanitizeDurationMs(value: number, fallback: number): number {
  if (!Number.isFinite(value) || value <= 0) return fallback;
  return Math.round(value);
}
