import type { SoundMixState } from '../audio';
import type { FlowerSpeciesId } from '../components/botanical';
import type { MoodThemeId } from '../design-system/themes';

export interface UserPreferences {
  theme: MoodThemeId;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsPerCycle: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  intention: string;
  soundMix: SoundMixState;
}

export interface CompletedBloomEntry {
  id: string;
  completedAtIso: string;
  dateKey: string; // Local calendar YYYY-MM-DD
  durationMinutes: number;
  speciesId: FlowerSpeciesId;
  intention: string;
}

export interface PersistedFocusBloomData {
  version: 1;
  preferences: UserPreferences;
  blooms: CompletedBloomEntry[];
}

export interface TodaySummary {
  blooms: CompletedBloomEntry[];
  count: number;
  totalMinutes: number;
}

export interface DailyRhythmPoint {
  dateKey: string;
  dayLabel: string;
  shortDate: string;
  count: number;
  totalMinutes: number;
  isToday: boolean;
}
