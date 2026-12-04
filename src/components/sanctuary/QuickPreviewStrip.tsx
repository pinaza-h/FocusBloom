import { CloudRain, Flame, Flower2, Sparkles, Wind } from 'lucide-react';
import { MOOD_THEMES, type MoodThemeId } from '../../design-system/themes';
import { BadgePill, SurfaceCard } from '../ui';
import type { PreviewSheetId } from './HeaderBar';

interface QuickPreviewStripProps {
  activeTheme: MoodThemeId;
  onOpenSheet: (sheet: Exclude<PreviewSheetId, null>) => void;
  activeSoundCount?: number;
  soundMuted?: boolean;
  masterVolume?: number;
  todayBloomsCount?: number;
  todayMinutes?: number;
}

/**
 * Complementary responsive cards below/beside the main dial showcasing
 * the Soundscape, Garden Shelf, and Lighting Mood tokens in context.
 */
export function QuickPreviewStrip({
  activeTheme,
  onOpenSheet,
  activeSoundCount = 0,
  soundMuted = false,
  masterVolume = 0.75,
  todayBloomsCount = 0,
  todayMinutes = 0,
}: QuickPreviewStripProps) {
  const theme = MOOD_THEMES[activeTheme];
  const soundStatusBadge =
    activeSoundCount > 0 && !soundMuted
      ? `${activeSoundCount} playing`
      : soundMuted
        ? 'Muted'
        : 'Mixer';
  const soundSummaryText =
    activeSoundCount > 0 && !soundMuted
      ? `${Math.round(masterVolume * 100)}% master • Tap to tune`
      : 'Rain, hearth, breeze & noise';

  return (
    <section
      aria-label="Sanctuary highlights"
      className="w-full max-w-xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3.5"
    >
      {/* Soundscape Design Preview Card */}
      <button
        type="button"
        onClick={() => onOpenSheet('sounds')}
        className="cozy-focus-ring text-left cursor-pointer group"
      >
        <SurfaceCard
          variant="elevated"
          padding="sm"
          className="h-full transition-transform duration-300 group-hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span
              className="font-cozy-display text-sm font-bold"
              style={{ color: 'var(--ink-primary)' }}
            >
              Cozy Soundscape
            </span>
            <BadgePill tone={activeSoundCount > 0 && !soundMuted ? 'sage' : 'neutral'}>
              {soundStatusBadge}
            </BadgePill>
          </div>

          <div className="flex items-center gap-2">
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--surface-pill)', color: 'var(--accent-secondary)' }}
            >
              <CloudRain className="h-4 w-4" />
            </span>
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--surface-pill)', color: 'var(--accent-primary)' }}
            >
              <Flame className="h-4 w-4" />
            </span>
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--surface-pill)', color: 'var(--ink-secondary)' }}
            >
              <Wind className="h-4 w-4" />
            </span>
            <span className="ml-1 text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
              {soundSummaryText}
            </span>
          </div>
        </SurfaceCard>
      </button>

      {/* Bloom Garden & Theme Swatch Card */}
      <button
        type="button"
        onClick={() => onOpenSheet('garden')}
        className="cozy-focus-ring text-left cursor-pointer group"
      >
        <SurfaceCard
          variant="elevated"
          padding="sm"
          className="h-full transition-transform duration-300 group-hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span
              className="font-cozy-display text-sm font-bold"
              style={{ color: 'var(--ink-primary)' }}
            >
              Today&apos;s Windowsill
            </span>
            <BadgePill tone="blush">
              {todayBloomsCount > 0 ? `${todayBloomsCount} today` : 'Ready'}
            </BadgePill>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl"
                style={{ backgroundColor: 'var(--surface-pill)', color: 'var(--accent-primary)' }}
              >
                <Flower2 className="h-4 w-4" />
              </span>
              <span className="text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
                {todayBloomsCount > 0
                  ? `${todayBloomsCount} ${todayBloomsCount === 1 ? 'bloom' : 'blooms'} • ${todayMinutes}m`
                  : '0 blooms yet today'}
              </span>
            </div>

            <div className="flex items-center gap-1" title={theme.label}>
              <Sparkles className="h-3 w-3 mr-0.5" style={{ color: 'var(--ink-muted)' }} />
              {theme.swatches.map((hex) => (
                <span
                  key={hex}
                  className="h-3 w-3 rounded-full"
                  style={{
                    backgroundColor: hex,
                    border: '1px solid var(--border-soft)',
                  }}
                />
              ))}
            </div>
          </div>
        </SurfaceCard>
      </button>
    </section>
  );
}
