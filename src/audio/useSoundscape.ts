import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SessionType } from '../timer';
import { clampVolume, DEFAULT_SOUND_MIX_STATE } from './config';
import { CozySoundEngine, getBrowserAudioContextConstructor } from './soundEngine';
import type { SoundChannelId, SoundMixState } from './types';

export interface UseSoundscapeResult {
  mix: SoundMixState;
  activeChannelCount: number;
  isAudioSupported: boolean;
  toggleChannel: (channelId: SoundChannelId) => void;
  setChannelVolume: (channelId: SoundChannelId, volume: number) => void;
  setMasterVolume: (volume: number) => void;
  toggleMute: () => void;
  toggleChime: () => void;
  stopAllChannels: () => void;
  playCompletionChime: (completedSession: SessionType) => void;
  previewChime: () => void;
}

/**
 * React hook managing the cozy ambient soundscape mix and gentle completion chimes.
 */
export function useSoundscape(
  initialMix: SoundMixState = DEFAULT_SOUND_MIX_STATE,
  engineFactory?: () => CozySoundEngine,
): UseSoundscapeResult {
  const [mix, setMix] = useState<SoundMixState>(initialMix);
  const engineRef = useRef<CozySoundEngine | null>(null);

  if (!engineRef.current) {
    engineRef.current = engineFactory ? engineFactory() : new CozySoundEngine();
  }

  useEffect(() => {
    engineRef.current?.syncMix(mix);
  }, [mix]);

  useEffect(() => {
    return () => {
      engineRef.current?.dispose();
    };
  }, []);

  const toggleChannel = useCallback((channelId: SoundChannelId) => {
    setMix((prev) => ({
      ...prev,
      muted: prev.channels[channelId].enabled ? prev.muted : false,
      channels: {
        ...prev.channels,
        [channelId]: {
          ...prev.channels[channelId],
          enabled: !prev.channels[channelId].enabled,
        },
      },
    }));
  }, []);

  const setChannelVolume = useCallback((channelId: SoundChannelId, volume: number) => {
    const nextVolume = clampVolume(volume);
    setMix((prev) => ({
      ...prev,
      channels: {
        ...prev.channels,
        [channelId]: {
          ...prev.channels[channelId],
          enabled: nextVolume > 0 ? prev.channels[channelId].enabled : false,
          volume: nextVolume,
        },
      },
    }));
  }, []);

  const setMasterVolume = useCallback((volume: number) => {
    const nextVolume = clampVolume(volume);
    setMix((prev) => ({
      ...prev,
      masterVolume: nextVolume,
      muted: nextVolume === 0 ? true : false,
    }));
  }, []);

  const toggleMute = useCallback(() => {
    setMix((prev) => ({
      ...prev,
      muted: !prev.muted,
    }));
  }, []);

  const toggleChime = useCallback(() => {
    setMix((prev) => ({
      ...prev,
      chimeEnabled: !prev.chimeEnabled,
    }));
  }, []);

  const stopAllChannels = useCallback(() => {
    setMix((prev) => {
      const nextChannels = { ...prev.channels };
      (Object.keys(nextChannels) as SoundChannelId[]).forEach((id) => {
        nextChannels[id] = { ...nextChannels[id], enabled: false };
      });
      return {
        ...prev,
        channels: nextChannels,
      };
    });
  }, []);

  const mixRef = useRef(mix);
  mixRef.current = mix;

  const playCompletionChime = useCallback((completedSession: SessionType) => {
    const current = mixRef.current;
    engineRef.current?.playCompletionChime(completedSession, {
      masterVolume: current.masterVolume,
      muted: current.muted,
      chimeEnabled: current.chimeEnabled,
    });
  }, []);

  const previewChime = useCallback(() => {
    const current = mixRef.current;
    engineRef.current?.playCompletionChime('focus', {
      masterVolume: current.masterVolume,
      muted: false,
      chimeEnabled: true,
    });
  }, []);

  const activeChannelCount = useMemo(
    () => Object.values(mix.channels).filter((ch) => ch.enabled).length,
    [mix.channels],
  );

  const isAudioSupported = useMemo(() => getBrowserAudioContextConstructor() !== null, []);

  return {
    mix,
    activeChannelCount,
    isAudioSupported,
    toggleChannel,
    setChannelVolume,
    setMasterVolume,
    toggleMute,
    toggleChime,
    stopAllChannels,
    playCompletionChime,
    previewChime,
  };
}
