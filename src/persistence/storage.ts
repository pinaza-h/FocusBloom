import {
  clampVolume,
  DEFAULT_SOUND_MIX_STATE,
  SOUND_CHANNEL_ORDER,
  type SoundMixState,
} from '../audio';
import { FLOWER_SPECIES, type FlowerSpeciesId } from '../components/botanical';
import { MOOD_THEMES, type MoodThemeId } from '../design-system/themes';
import { createTimerConfig, DEFAULT_DURATIONS_MINUTES, type TimerConfig } from '../timer';
import type {
  CompletedBloomEntry,
  DailyRhythmPoint,
  PersistedFocusBloomData,
  TodaySummary,
  UserPreferences,
} from './types';

export const FOCUSBLOOM_DATA_KEY = 'focusbloom_data_v1';

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  theme: 'sunbeam',
  focusMinutes: DEFAULT_DURATIONS_MINUTES.focus,
  shortBreakMinutes: DEFAULT_DURATIONS_MINUTES.shortBreak,
  longBreakMinutes: DEFAULT_DURATIONS_MINUTES.longBreak,
  sessionsPerCycle: 4,
  autoStartBreaks: false,
  autoStartFocus: false,
  intention: '',
  soundMix: DEFAULT_SOUND_MIX_STATE,
};

export const DEFAULT_PERSISTED_DATA: PersistedFocusBloomData = {
  version: 1,
  preferences: DEFAULT_USER_PREFERENCES,
  blooms: [],
};

const VALID_SPECIES = new Set<FlowerSpeciesId>(Object.keys(FLOWER_SPECIES) as FlowerSpeciesId[]);
const VALID_THEMES = new Set<MoodThemeId>(Object.keys(MOOD_THEMES) as MoodThemeId[]);

export function clampMinutes(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

/**
 * Formats a Date into local calendar YYYY-MM-DD (avoiding UTC midnight date shifts).
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createBloomEntry(params: {
  durationMinutes: number;
  speciesId: FlowerSpeciesId;
  intention: string;
  completedAt?: Date;
}): CompletedBloomEntry {
  const completedAt = params.completedAt ?? new Date();
  const randomSuffix = Math.random().toString(36).slice(2, 7);

  return {
    id: `bloom_${completedAt.getTime()}_${randomSuffix}`,
    completedAtIso: completedAt.toISOString(),
    dateKey: getLocalDateKey(completedAt),
    durationMinutes: Math.max(1, Math.round(params.durationMinutes)),
    speciesId: VALID_SPECIES.has(params.speciesId) ? params.speciesId : 'cherryBlossom',
    intention: params.intention.trim().slice(0, 64),
  };
}

export function preferencesToTimerConfig(prefs: UserPreferences): TimerConfig {
  return createTimerConfig({
    durationsMinutes: {
      focus: prefs.focusMinutes,
      shortBreak: prefs.shortBreakMinutes,
      longBreak: prefs.longBreakMinutes,
    },
    sessionsPerCycle: prefs.sessionsPerCycle,
    autoStartBreaks: prefs.autoStartBreaks,
    autoStartFocus: prefs.autoStartFocus,
  });
}

export function sanitizeSoundMix(raw: unknown, resetPlaybackOnLoad = false): SoundMixState {
  if (!raw || typeof raw !== 'object') return DEFAULT_SOUND_MIX_STATE;
  const candidate = raw as Partial<SoundMixState>;

  const channels = { ...DEFAULT_SOUND_MIX_STATE.channels };
  if (candidate.channels && typeof candidate.channels === 'object') {
    for (const id of SOUND_CHANNEL_ORDER) {
      const ch = candidate.channels[id];
      if (ch && typeof ch === 'object') {
        channels[id] = {
          enabled: resetPlaybackOnLoad ? false : Boolean(ch.enabled),
          volume:
            typeof ch.volume === 'number'
              ? clampVolume(ch.volume)
              : DEFAULT_SOUND_MIX_STATE.channels[id].volume,
        };
      }
    }
  }

  return {
    channels,
    masterVolume:
      typeof candidate.masterVolume === 'number'
        ? clampVolume(candidate.masterVolume)
        : DEFAULT_SOUND_MIX_STATE.masterVolume,
    muted: typeof candidate.muted === 'boolean' ? candidate.muted : DEFAULT_SOUND_MIX_STATE.muted,
    chimeEnabled:
      typeof candidate.chimeEnabled === 'boolean'
        ? candidate.chimeEnabled
        : DEFAULT_SOUND_MIX_STATE.chimeEnabled,
  };
}

export function sanitizePreferences(raw: unknown): UserPreferences {
  if (!raw || typeof raw !== 'object') return DEFAULT_USER_PREFERENCES;
  const candidate = raw as Partial<UserPreferences>;

  return {
    theme:
      candidate.theme && VALID_THEMES.has(candidate.theme)
        ? candidate.theme
        : DEFAULT_USER_PREFERENCES.theme,
    focusMinutes: clampMinutes(
      Number(candidate.focusMinutes),
      1,
      180,
      DEFAULT_USER_PREFERENCES.focusMinutes,
    ),
    shortBreakMinutes: clampMinutes(
      Number(candidate.shortBreakMinutes),
      1,
      60,
      DEFAULT_USER_PREFERENCES.shortBreakMinutes,
    ),
    longBreakMinutes: clampMinutes(
      Number(candidate.longBreakMinutes),
      1,
      90,
      DEFAULT_USER_PREFERENCES.longBreakMinutes,
    ),
    sessionsPerCycle: clampMinutes(
      Number(candidate.sessionsPerCycle),
      2,
      8,
      DEFAULT_USER_PREFERENCES.sessionsPerCycle,
    ),
    autoStartBreaks: Boolean(candidate.autoStartBreaks),
    autoStartFocus: Boolean(candidate.autoStartFocus),
    intention:
      typeof candidate.intention === 'string' ? candidate.intention.slice(0, 64) : '',
    soundMix: sanitizeSoundMix(candidate.soundMix, true),
  };
}

export function sanitizeBlooms(raw: unknown): CompletedBloomEntry[] {
  if (!Array.isArray(raw)) return [];

  const result: CompletedBloomEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as Partial<CompletedBloomEntry>;
    if (
      typeof entry.id !== 'string' ||
      typeof entry.dateKey !== 'string' ||
      typeof entry.completedAtIso !== 'string' ||
      typeof entry.durationMinutes !== 'number' ||
      !Number.isFinite(entry.durationMinutes) ||
      entry.durationMinutes <= 0
    ) {
      continue;
    }

    result.push({
      id: entry.id,
      completedAtIso: entry.completedAtIso,
      dateKey: entry.dateKey,
      durationMinutes: Math.round(entry.durationMinutes),
      speciesId:
        entry.speciesId && VALID_SPECIES.has(entry.speciesId)
          ? entry.speciesId
          : 'cherryBlossom',
      intention: typeof entry.intention === 'string' ? entry.intention.slice(0, 64) : '',
    });
  }

  return result;
}

export function loadPersistedData(): PersistedFocusBloomData {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return DEFAULT_PERSISTED_DATA;
    }
    const raw = window.localStorage.getItem(FOCUSBLOOM_DATA_KEY);
    if (!raw) return DEFAULT_PERSISTED_DATA;

    const parsed = JSON.parse(raw) as Partial<PersistedFocusBloomData>;
    if (!parsed || parsed.version !== 1) {
      return DEFAULT_PERSISTED_DATA;
    }

    return {
      version: 1,
      preferences: sanitizePreferences(parsed.preferences),
      blooms: sanitizeBlooms(parsed.blooms),
    };
  } catch {
    return DEFAULT_PERSISTED_DATA;
  }
}

export function savePersistedData(data: PersistedFocusBloomData): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(FOCUSBLOOM_DATA_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

export function summarizeToday(
  blooms: CompletedBloomEntry[],
  now: Date = new Date(),
): TodaySummary {
  const todayKey = getLocalDateKey(now);
  const todayBlooms = blooms.filter((b) => b.dateKey === todayKey);
  const totalMinutes = todayBlooms.reduce((sum, b) => sum + b.durationMinutes, 0);

  return {
    blooms: todayBlooms,
    count: todayBlooms.length,
    totalMinutes,
  };
}

export function summarizeLast7Days(
  blooms: CompletedBloomEntry[],
  now: Date = new Date(),
): DailyRhythmPoint[] {
  const byDate = new Map<string, { count: number; totalMinutes: number }>();
  for (const bloom of blooms) {
    const existing = byDate.get(bloom.dateKey) ?? { count: 0, totalMinutes: 0 };
    existing.count += 1;
    existing.totalMinutes += bloom.durationMinutes;
    byDate.set(bloom.dateKey, existing);
  }

  const todayKey = getLocalDateKey(now);
  const points: DailyRhythmPoint[] = [];

  for (let offset = 6; offset >= 0; offset--) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const dateKey = getLocalDateKey(day);
    const stats = byDate.get(dateKey) ?? { count: 0, totalMinutes: 0 };

    points.push({
      dateKey,
      dayLabel: day.toLocaleDateString('en-US', { weekday: 'short' }),
      shortDate: day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      count: stats.count,
      totalMinutes: stats.totalMinutes,
      isToday: dateKey === todayKey,
    });
  }

  return points;
}
