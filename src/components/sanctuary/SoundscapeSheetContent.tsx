import { Bell, CloudRain, Flame, Volume2, VolumeX, Waves, Wind } from 'lucide-react';
import {
  SOUND_CHANNEL_ORDER,
  SOUND_CHANNELS_META,
  type SoundChannelId,
  type UseSoundscapeResult,
} from '../../audio';
import { BadgePill, CozyButton, SurfaceCard } from '../ui';

const CHANNEL_ICONS: Record<SoundChannelId, React.ReactNode> = {
  rain: <CloudRain className="h-4 w-4" />,
  hearth: <Flame className="h-4 w-4" />,
  breeze: <Wind className="h-4 w-4" />,
  brownNoise: <Waves className="h-4 w-4" />,
};

interface SoundscapeSheetContentProps {
  soundscape: UseSoundscapeResult;
}

/**
 * Interactive ambient soundscape mixer and completion chime controls inside the Soundscape sheet.
 */
export function SoundscapeSheetContent({ soundscape }: SoundscapeSheetContentProps) {
  const { mix, activeChannelCount, isAudioSupported } = soundscape;
  const masterPercent = Math.round(mix.masterVolume * 100);

  return (
    <div className="space-y-4">
      {!isAudioSupported && (
        <SurfaceCard variant="subtle" padding="sm">
          <p className="text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
            Web Audio is not supported in this browser environment, so ambient synthesis is
            unavailable.
          </p>
        </SurfaceCard>
      )}

      {/* Master volume & mute row */}
      <SurfaceCard variant="subtle" padding="sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CozyButton
              variant={mix.muted ? 'secondary' : 'primary'}
              size="sm"
              onClick={soundscape.toggleMute}
              ariaLabel={mix.muted ? 'Unmute sounds' : 'Mute all sounds'}
              className="px-3"
            >
              {mix.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span>{mix.muted ? 'Muted' : 'Master'}</span>
            </CozyButton>

            {activeChannelCount > 0 && (
              <button
                type="button"
                onClick={soundscape.stopAllChannels}
                className="cozy-focus-ring rounded-full px-2.5 py-1 text-xs font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor: 'var(--surface-card-strong)',
                  color: 'var(--ink-secondary)',
                  border: '1px solid var(--border-soft)',
                }}
              >
                Pause all ({activeChannelCount})
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 flex-1 justify-end min-w-[9.5rem]">
            <input
              type="range"
              min={0}
              max={100}
              value={mix.muted ? 0 : masterPercent}
              onChange={(e) => soundscape.setMasterVolume(Number(e.target.value) / 100)}
              aria-label="Master volume"
              className="cozy-slider cozy-focus-ring w-28 sm:w-32"
              style={{
                background: `linear-gradient(to right, var(--accent-primary) ${
                  mix.muted ? 0 : masterPercent
                }%, var(--ring-track) ${mix.muted ? 0 : masterPercent}%)`,
              }}
            />
            <span
              className="timer-numerals w-9 text-right text-xs font-semibold"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {mix.muted ? '0%' : `${masterPercent}%`}
            </span>
          </div>
        </div>
      </SurfaceCard>

      {/* Ambient sound channels */}
      <div className="space-y-2.5">
        {SOUND_CHANNEL_ORDER.map((channelId) => {
          const meta = SOUND_CHANNELS_META[channelId];
          const channel = mix.channels[channelId];
          const percent = Math.round(channel.volume * 100);

          return (
            <SurfaceCard
              key={channelId}
              variant="subtle"
              padding="sm"
              style={{
                border: channel.enabled
                  ? '1px solid color-mix(in srgb, var(--accent-secondary) 42%, transparent)'
                  : '1px solid var(--border-soft)',
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => soundscape.toggleChannel(channelId)}
                  aria-pressed={channel.enabled}
                  className="cozy-focus-ring flex items-center gap-2.5 text-left cursor-pointer min-w-0 flex-1"
                >
                  <span
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-200"
                    style={{
                      backgroundColor: channel.enabled
                        ? 'var(--accent-secondary)'
                        : 'var(--surface-card-strong)',
                      color: channel.enabled
                        ? 'var(--accent-primary-ink)'
                        : 'var(--accent-secondary)',
                    }}
                  >
                    {CHANNEL_ICONS[channelId]}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="text-sm font-semibold truncate"
                        style={{ color: 'var(--ink-primary)' }}
                      >
                        {meta.label}
                      </span>
                      {channel.enabled && <BadgePill tone="sage">On</BadgePill>}
                    </div>
                    <p
                      className="text-xs truncate"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      {meta.description}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={percent}
                    onChange={(e) =>
                      soundscape.setChannelVolume(channelId, Number(e.target.value) / 100)
                    }
                    aria-label={`${meta.label} volume`}
                    className="cozy-slider cozy-focus-ring w-20 sm:w-24"
                    style={{
                      background: `linear-gradient(to right, var(--accent-secondary) ${percent}%, var(--ring-track) ${percent}%)`,
                    }}
                  />
                  <span
                    className="timer-numerals w-8 text-right text-xs font-medium"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    {percent}%
                  </span>
                </div>
              </div>
            </SurfaceCard>
          );
        })}
      </div>

      {/* Completion chime row */}
      <SurfaceCard variant="subtle" padding="sm">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={soundscape.toggleChime}
            aria-pressed={mix.chimeEnabled}
            className="cozy-focus-ring flex items-center gap-2.5 text-left cursor-pointer"
          >
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl transition-colors"
              style={{
                backgroundColor: mix.chimeEnabled
                  ? 'color-mix(in srgb, var(--accent-primary) 18%, transparent)'
                  : 'var(--surface-card-strong)',
                color: mix.chimeEnabled ? 'var(--accent-primary)' : 'var(--ink-muted)',
              }}
            >
              <Bell className="h-4 w-4" />
            </span>
            <div>
              <span className="block text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
                Gentle completion chime
              </span>
              <span className="block text-xs" style={{ color: 'var(--ink-muted)' }}>
                {mix.chimeEnabled ? 'Soft bell chord when sessions finish' : 'Chime silenced'}
              </span>
            </div>
          </button>

          <CozyButton variant="secondary" size="sm" onClick={soundscape.previewChime}>
            Test chime
          </CozyButton>
        </div>
      </SurfaceCard>
    </div>
  );
}
