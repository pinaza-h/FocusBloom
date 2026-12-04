export type SoundChannelId = 'rain' | 'hearth' | 'breeze' | 'brownNoise';

export interface SoundChannelState {
  enabled: boolean;
  volume: number; // 0 to 1
}

export interface SoundMixState {
  channels: Record<SoundChannelId, SoundChannelState>;
  masterVolume: number; // 0 to 1
  muted: boolean;
  chimeEnabled: boolean;
}

export interface SoundChannelMeta {
  id: SoundChannelId;
  label: string;
  description: string;
}
