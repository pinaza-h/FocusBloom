import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSoundscape } from './audio';
import {
  AmbientBackdrop,
  BloomDialPreview,
  GardenSheetContent,
  HeaderBar,
  QuickPreviewStrip,
  SettingsSheetContent,
  SoundscapeSheetContent,
  type PreviewSheetId,
} from './components/sanctuary';
import { ModalShell } from './components/ui';
import { applyMoodTheme, MOOD_THEMES } from './design-system/themes';
import {
  createBloomEntry,
  loadPersistedData,
  preferencesToTimerConfig,
  savePersistedData,
  summarizeLast7Days,
  summarizeToday,
  type PersistedFocusBloomData,
  type UserPreferences,
} from './persistence';

export function App() {
  const [persisted, setPersisted] = useState<PersistedFocusBloomData>(() => loadPersistedData());
  const [activeSheet, setActiveSheet] = useState<PreviewSheetId>(null);

  const soundscape = useSoundscape(persisted.preferences.soundMix);

  // Sync active theme tokens to DOM
  useEffect(() => {
    applyMoodTheme(persisted.preferences.theme);
  }, [persisted.preferences.theme]);

  // Keep soundscape mix synchronized into persisted preferences
  useEffect(() => {
    setPersisted((prev) => {
      if (prev.preferences.soundMix === soundscape.mix) return prev;
      return {
        ...prev,
        preferences: {
          ...prev.preferences,
          soundMix: soundscape.mix,
        },
      };
    });
  }, [soundscape.mix]);

  // Persist preferences & blooms locally whenever they change
  useEffect(() => {
    savePersistedData(persisted);
  }, [persisted]);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPersisted((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        ...patch,
      },
    }));
  }, []);

  const resetGardenStats = useCallback(() => {
    setPersisted((prev) => ({
      ...prev,
      blooms: [],
    }));
  }, []);

  const timerConfig = useMemo(
    () => preferencesToTimerConfig(persisted.preferences),
    [
      persisted.preferences.focusMinutes,
      persisted.preferences.shortBreakMinutes,
      persisted.preferences.longBreakMinutes,
      persisted.preferences.sessionsPerCycle,
      persisted.preferences.autoStartBreaks,
      persisted.preferences.autoStartFocus,
    ],
  );

  const todaySummary = useMemo(() => summarizeToday(persisted.blooms), [persisted.blooms]);
  const weeklyRhythm = useMemo(() => summarizeLast7Days(persisted.blooms), [persisted.blooms]);
  const currentTheme = MOOD_THEMES[persisted.preferences.theme];

  return (
    <div className="relative min-h-dvh flex flex-col justify-between px-4 py-5 sm:px-8 sm:py-7 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <AmbientBackdrop />

      <div className="relative z-10 w-full flex-1 flex flex-col justify-between gap-6 sm:gap-8">
        <HeaderBar
          activeTheme={persisted.preferences.theme}
          onThemeChange={(theme) => updatePreferences({ theme })}
          onOpenSheet={setActiveSheet}
          activeSoundCount={soundscape.activeChannelCount}
          soundMuted={soundscape.mix.muted}
        />

        <main className="flex-1 flex flex-col items-center justify-center gap-4 sm:gap-5 py-1">
          <BloomDialPreview
            config={timerConfig}
            intention={persisted.preferences.intention}
            onIntentionChange={(intention) => updatePreferences({ intention })}
            onSessionComplete={(completedType, details) => {
              soundscape.playCompletionChime(completedType);
              if (completedType === 'focus') {
                setPersisted((prev) => ({
                  ...prev,
                  blooms: [
                    ...prev.blooms,
                    createBloomEntry({
                      durationMinutes: details.durationMinutes,
                      speciesId: details.speciesId,
                      intention: prev.preferences.intention,
                    }),
                  ],
                }));
              }
            }}
          />
          <QuickPreviewStrip
            activeTheme={persisted.preferences.theme}
            onOpenSheet={setActiveSheet}
            activeSoundCount={soundscape.activeChannelCount}
            soundMuted={soundscape.mix.muted}
            masterVolume={soundscape.mix.masterVolume}
            todayBloomsCount={todaySummary.count}
            todayMinutes={todaySummary.totalMinutes}
          />
        </main>

        <footer className="w-full max-w-5xl mx-auto flex flex-wrap items-center justify-center sm:justify-between gap-2 text-xs">
          <span style={{ color: 'var(--ink-muted)' }}>
            FocusBloom • Cozy Focus Sanctuary ({currentTheme.label})
          </span>
          <span style={{ color: 'var(--ink-muted)' }}>{currentTheme.tagline}</span>
        </footer>
      </div>

      {/* Cozy Soundscape Mixer */}
      <ModalShell
        open={activeSheet === 'sounds'}
        onClose={() => setActiveSheet(null)}
        title="Cozy Soundscape"
        subtitle="Mix gentle offline ambient layers and tune your completion chime."
      >
        <SoundscapeSheetContent soundscape={soundscape} />
      </ModalShell>

      {/* Bloom Garden & 7-Day Progress */}
      <ModalShell
        open={activeSheet === 'garden'}
        onClose={() => setActiveSheet(null)}
        title="Bloom Garden"
        subtitle="Your windowsill blooms and gentle weekly focus rhythm, saved locally."
      >
        <GardenSheetContent
          todaySummary={todaySummary}
          weeklyRhythm={weeklyRhythm}
          totalBloomsAllTime={persisted.blooms.length}
        />
      </ModalShell>

      {/* Sanctuary Preferences */}
      <ModalShell
        open={activeSheet === 'settings'}
        onClose={() => setActiveSheet(null)}
        title="Sanctuary Preferences"
        subtitle="Customize lighting, session durations, and flow — saved automatically."
      >
        <SettingsSheetContent
          preferences={persisted.preferences}
          totalBloomsCount={persisted.blooms.length}
          onUpdatePreferences={updatePreferences}
          onResetStats={resetGardenStats}
        />
      </ModalShell>
    </div>
  );
}

export default App;
