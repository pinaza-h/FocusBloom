import { Minus, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { MOOD_THEME_LIST, type MoodThemeId } from '../../design-system/themes';
import type { UserPreferences } from '../../persistence';
import { CozyButton, SurfaceCard } from '../ui';

interface SettingsSheetContentProps {
  preferences: UserPreferences;
  totalBloomsCount: number;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onResetStats: () => void;
}

/**
 * Interactive Sanctuary Preferences panel for lighting mood, custom timer durations,
 * auto-start flow toggles, and safe garden history reset.
 */
export function SettingsSheetContent({
  preferences,
  totalBloomsCount,
  onUpdatePreferences,
  onResetStats,
}: SettingsSheetContentProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const adjust = (
    key: 'focusMinutes' | 'shortBreakMinutes' | 'longBreakMinutes' | 'sessionsPerCycle',
    delta: number,
    min: number,
    max: number,
  ) => {
    const next = Math.min(max, Math.max(min, preferences[key] + delta));
    onUpdatePreferences({ [key]: next });
  };

  return (
    <div className="space-y-4 max-h-[68dvh] overflow-y-auto pr-1">
      {/* Lighting Mood */}
      <div>
        <p
          className="text-xs font-semibold uppercase tracking-wider mb-2.5"
          style={{ color: 'var(--ink-muted)' }}
        >
          Lighting Mood
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {MOOD_THEME_LIST.map((theme) => {
            const selected = theme.id === preferences.theme;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onUpdatePreferences({ theme: theme.id as MoodThemeId })}
                className="cozy-focus-ring rounded-2xl p-3 text-left cursor-pointer transition-all"
                style={{
                  backgroundColor: selected
                    ? 'var(--surface-card-strong)'
                    : 'var(--surface-pill)',
                  border: selected
                    ? '1.5px solid var(--accent-primary)'
                    : '1px solid var(--border-soft)',
                }}
              >
                <div className="flex items-center gap-1.5 mb-2">
                  {theme.swatches.map((hex) => (
                    <span
                      key={hex}
                      className="h-3.5 w-3.5 rounded-full"
                      style={{
                        backgroundColor: hex,
                        border: '1px solid var(--border-soft)',
                      }}
                    />
                  ))}
                </div>
                <p className="text-xs font-bold" style={{ color: 'var(--ink-primary)' }}>
                  {theme.label}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Timer Durations & Cycle */}
      <div>
        <p
          className="text-xs font-semibold uppercase tracking-wider mb-2.5"
          style={{ color: 'var(--ink-muted)' }}
        >
          Timer Durations
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <DurationStepperRow
            label="Focus"
            unit="min"
            value={preferences.focusMinutes}
            min={1}
            max={180}
            onStep={(delta) => adjust('focusMinutes', delta, 1, 180)}
          />
          <DurationStepperRow
            label="Short Break"
            unit="min"
            value={preferences.shortBreakMinutes}
            min={1}
            max={60}
            onStep={(delta) => adjust('shortBreakMinutes', delta, 1, 60)}
          />
          <DurationStepperRow
            label="Long Break"
            unit="min"
            value={preferences.longBreakMinutes}
            min={1}
            max={90}
            onStep={(delta) => adjust('longBreakMinutes', delta, 1, 90)}
          />
          <DurationStepperRow
            label="Cycle Length"
            unit="blooms"
            value={preferences.sessionsPerCycle}
            min={2}
            max={8}
            onStep={(delta) => adjust('sessionsPerCycle', delta, 2, 8)}
          />
        </div>
      </div>

      {/* Auto-start flow toggles */}
      <div>
        <p
          className="text-xs font-semibold uppercase tracking-wider mb-2.5"
          style={{ color: 'var(--ink-muted)' }}
        >
          Session Flow
        </p>

        <div className="space-y-2">
          <ToggleRow
            label="Auto-start breaks"
            description="Begin short or long breaks automatically when focus ends"
            checked={preferences.autoStartBreaks}
            onToggle={() =>
              onUpdatePreferences({ autoStartBreaks: !preferences.autoStartBreaks })
            }
          />
          <ToggleRow
            label="Auto-start focus"
            description="Begin the next focus session automatically when a break ends"
            checked={preferences.autoStartFocus}
            onToggle={() =>
              onUpdatePreferences({ autoStartFocus: !preferences.autoStartFocus })
            }
          />
        </div>
      </div>

      {/* Safe local stats reset */}
      <SurfaceCard variant="subtle" padding="sm">
        {!confirmReset ? (
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                Local Garden History
              </p>
              <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                {totalBloomsCount} {totalBloomsCount === 1 ? 'bloom' : 'blooms'} saved in this
                browser
              </p>
            </div>
            <CozyButton
              variant="secondary"
              size="sm"
              disabled={totalBloomsCount === 0}
              onClick={() => setConfirmReset(true)}
              ariaLabel="Reset garden stats"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Reset stats</span>
            </CozyButton>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
              Clear all saved blooms?
            </span>
            <div className="flex items-center gap-2">
              <CozyButton
                variant="secondary"
                size="sm"
                onClick={() => setConfirmReset(false)}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Cancel</span>
              </CozyButton>
              <CozyButton
                variant="primary"
                size="sm"
                onClick={() => {
                  onResetStats();
                  setConfirmReset(false);
                }}
              >
                <span>Confirm reset</span>
              </CozyButton>
            </div>
          </div>
        )}
      </SurfaceCard>
    </div>
  );
}

function DurationStepperRow({
  label,
  unit,
  value,
  min,
  max,
  onStep,
}: {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  onStep: (delta: number) => void;
}) {
  return (
    <SurfaceCard variant="subtle" padding="sm">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="block text-xs font-bold" style={{ color: 'var(--ink-primary)' }}>
            {label}
          </span>
          <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            {value} {unit}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <CozyButton
            variant="icon"
            size="sm"
            onClick={() => onStep(-1)}
            disabled={value <= min}
            ariaLabel={`Decrease ${label}`}
          >
            <Minus className="h-3.5 w-3.5" />
          </CozyButton>
          <span
            className="timer-numerals w-7 text-center text-sm font-bold"
            style={{ color: 'var(--ink-primary)' }}
          >
            {value}
          </span>
          <CozyButton
            variant="icon"
            size="sm"
            onClick={() => onStep(1)}
            disabled={value >= max}
            ariaLabel={`Increase ${label}`}
          >
            <Plus className="h-3.5 w-3.5" />
          </CozyButton>
        </div>
      </div>
    </SurfaceCard>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onToggle,
}: {
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <SurfaceCard variant="subtle" padding="sm">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className="cozy-focus-ring w-full flex items-center justify-between gap-3 text-left cursor-pointer"
      >
        <div>
          <span className="block text-xs font-bold" style={{ color: 'var(--ink-primary)' }}>
            {label}
          </span>
          <span className="block text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            {description}
          </span>
        </div>

        <span
          className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200"
          style={{
            backgroundColor: checked ? 'var(--accent-secondary)' : 'var(--ring-track)',
          }}
        >
          <span
            className="h-5 w-5 rounded-full transition-transform duration-200"
            style={{
              backgroundColor: 'var(--surface-card-strong)',
              transform: checked ? 'translateX(1.25rem)' : 'translateX(0)',
            }}
          />
        </span>
      </button>
    </SurfaceCard>
  );
}
