import { Clock, Flower2, Sparkles } from 'lucide-react';
import type { CompletedBloomEntry, DailyRhythmPoint, TodaySummary } from '../../persistence';
import { FLOWER_SPECIES } from '../botanical';
import { BadgePill, SurfaceCard } from '../ui';

interface GardenSheetContentProps {
  todaySummary: TodaySummary;
  weeklyRhythm: DailyRhythmPoint[];
  totalBloomsAllTime: number;
}

/**
 * Cozy Bloom Garden sheet displaying today's windowsill flowers, focus minutes,
 * and a gentle non-punitive 7-day focus rhythm.
 */
export function GardenSheetContent({
  todaySummary,
  weeklyRhythm,
  totalBloomsAllTime,
}: GardenSheetContentProps) {
  const maxMinutes = Math.max(25, ...weeklyRhythm.map((d) => d.totalMinutes));

  return (
    <div className="space-y-4">
      {/* Today's summary tiles */}
      <div className="grid grid-cols-2 gap-3">
        <SurfaceCard variant="subtle" padding="sm">
          <div className="flex items-center gap-2 mb-1">
            <Flower2 className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
            <span className="text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Blooms Today
            </span>
          </div>
          <p
            className="font-cozy-display text-2xl font-bold"
            style={{ color: 'var(--ink-primary)' }}
          >
            {todaySummary.count}
          </p>
          <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            {totalBloomsAllTime} planted overall
          </p>
        </SurfaceCard>

        <SurfaceCard variant="subtle" padding="sm">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="h-4 w-4" style={{ color: 'var(--accent-secondary)' }} />
            <span className="text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Focused Today
            </span>
          </div>
          <p
            className="font-cozy-display text-2xl font-bold"
            style={{ color: 'var(--ink-primary)' }}
          >
            {todaySummary.totalMinutes}m
          </p>
          <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            Saved locally on this device
          </p>
        </SurfaceCard>
      </div>

      {/* Today's Windowsill Shelf */}
      <SurfaceCard variant="subtle" padding="md">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className="font-cozy-display text-sm font-bold"
            style={{ color: 'var(--ink-primary)' }}
          >
            Today&apos;s Windowsill
          </span>
          <BadgePill tone={todaySummary.count > 0 ? 'blush' : 'neutral'}>
            {todaySummary.count === 1 ? '1 flower' : `${todaySummary.count} flowers`}
          </BadgePill>
        </div>

        {todaySummary.count === 0 ? (
          <div className="py-4 text-center">
            <div
              className="mx-auto mb-2.5 inline-flex h-11 w-11 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: 'var(--surface-card-strong)',
                color: 'var(--accent-primary)',
              }}
            >
              <Sparkles className="h-5 w-5" />
            </div>
            <p
              className="font-cozy-display text-sm font-bold"
              style={{ color: 'var(--ink-primary)' }}
            >
              Your windowsill is ready for planting
            </p>
            <p className="mt-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>
              Finish a focus session to grow your first pastel bloom today.
            </p>
          </div>
        ) : (
          <div className="max-h-44 overflow-y-auto pr-1">
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {todaySummary.blooms.map((bloom) => (
                <WindowsillFlowerTile key={bloom.id} bloom={bloom} />
              ))}
            </div>
          </div>
        )}
      </SurfaceCard>

      {/* Gentle 7-Day Rhythm */}
      <SurfaceCard variant="subtle" padding="sm">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className="font-cozy-display text-sm font-bold"
            style={{ color: 'var(--ink-primary)' }}
          >
            7-Day Gentle Rhythm
          </span>
          <span className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
            minutes per day
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2 items-end h-24 pt-2">
          {weeklyRhythm.map((day) => {
            const heightPct =
              day.totalMinutes > 0
                ? Math.max(16, Math.round((day.totalMinutes / maxMinutes) * 100))
                : 8;

            return (
              <div
                key={day.dateKey}
                className="flex flex-col items-center justify-end h-full gap-1.5"
                title={`${day.shortDate}: ${day.totalMinutes} min (${day.count} blooms)`}
              >
                <div className="w-full flex-1 flex items-end justify-center">
                  <div
                    className="w-4 sm:w-5 rounded-full transition-all duration-500"
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor:
                        day.totalMinutes === 0
                          ? 'var(--ring-track)'
                          : day.isToday
                            ? 'var(--accent-primary)'
                            : 'var(--accent-secondary)',
                      opacity: day.totalMinutes === 0 ? 0.65 : 0.92,
                    }}
                  />
                </div>
                <span
                  className="text-[10px] font-semibold"
                  style={{
                    color: day.isToday ? 'var(--ink-primary)' : 'var(--ink-muted)',
                  }}
                >
                  {day.dayLabel}
                </span>
              </div>
            );
          })}
        </div>
      </SurfaceCard>
    </div>
  );
}

function WindowsillFlowerTile({ bloom }: { bloom: CompletedBloomEntry }) {
  const species = FLOWER_SPECIES[bloom.speciesId] ?? FLOWER_SPECIES.cherryBlossom;

  return (
    <div
      className="flex flex-col items-center rounded-2xl p-2 text-center"
      style={{
        backgroundColor: 'var(--surface-card-strong)',
        border: '1px solid var(--border-soft)',
      }}
      title={
        bloom.intention
          ? `${species.name} (${bloom.durationMinutes}m) — ${bloom.intention}`
          : `${species.name} (${bloom.durationMinutes}m)`
      }
    >
      <svg viewBox="0 0 48 48" className="h-10 w-10" aria-hidden="true">
        <path
          d="M24 31 L24 19"
          stroke="var(--accent-secondary)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M23.5 26 C18 25, 16 21, 18 19 C20.5 19, 23 22, 23.5 26 Z"
          fill="var(--accent-secondary)"
        />
        <circle cx="24" cy="12" r="3.6" fill={species.petalPrimary} />
        <circle cx="28" cy="15.5" r="3.6" fill={species.petalSecondary} />
        <circle cx="26.5" cy="20" r="3.6" fill={species.petalPrimary} />
        <circle cx="21.5" cy="20" r="3.6" fill={species.petalSecondary} />
        <circle cx="20" cy="15.5" r="3.6" fill={species.petalPrimary} />
        <circle cx="24" cy="16" r="3" fill={species.centerColor} />
        <path
          d="M17 31 L31 31 L29 41 C28.6 42.5, 27.5 43, 26 43 L22 43 C20.5 43, 19.4 42.5, 19 41 Z"
          fill={species.potColor}
        />
        <rect x="15.5" y="29.5" width="17" height="3" rx="1.5" fill={species.potRimColor} />
      </svg>

      <span
        className="mt-1 w-full truncate text-[11px] font-bold"
        style={{ color: 'var(--ink-primary)' }}
      >
        {bloom.intention || species.name}
      </span>
      <span className="text-[10px] font-medium" style={{ color: 'var(--ink-muted)' }}>
        {bloom.durationMinutes}m
      </span>
    </div>
  );
}
