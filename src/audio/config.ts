import type { SoundChannelId, SoundChannelMeta, SoundMixState } from './types';

export const SOUND_CHANNEL_ORDER: SoundChannelId[] = [
  'rain',
  'hearth',
  'breeze',
  'brownNoise',
];

export const SOUND_CHANNELS_META: Record<SoundChannelId, SoundChannelMeta> = {
  rain: {
    id: 'rain',
    label: 'Rain on Window',
    description: 'Soft steady rainfall against glass',
  },
  hearth: {
    id: 'hearth',
    label: 'Warm Hearth',
    description: 'Gentle ember glow & subtle crackles',
  },
  breeze: {
    id: 'breeze',
    label: 'Gentle Breeze',
    description: 'Slow leafy air drifting outside',
  },
  brownNoise: {
    id: 'brownNoise',
    label: 'Soft Brown Noise',
    description: 'Deep velvety warmth for reading',
  },
};

export const DEFAULT_SOUND_MIX_STATE: SoundMixState = {
  channels: {
    rain: { enabled: false, volume: 0.55 },
    hearth: { enabled: false, volume: 0.45 },
    breeze: { enabled: false, volume: 0.35 },
    brownNoise: { enabled: false, volume: 0.4 },
  },
  masterVolume: 0.75,
  muted: false,
  chimeEnabled: true,
};

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}
