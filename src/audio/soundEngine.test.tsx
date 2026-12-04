import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SoundscapeSheetContent } from '../components/sanctuary/SoundscapeSheetContent';
import {
  CozySoundEngine,
  DEFAULT_SOUND_MIX_STATE,
  SOUND_CHANNEL_ORDER,
  useSoundscape,
} from './index';

function createMockAudioContext() {
  const createdOscillators: Array<{
    start: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
    type: string;
    frequency: { setValueAtTime: ReturnType<typeof vi.fn> };
    connect: ReturnType<typeof vi.fn>;
  }> = [];

  const createdSources: Array<{
    start: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
    connect: ReturnType<typeof vi.fn>;
    buffer: unknown;
    loop: boolean;
  }> = [];

  const createdGains: Array<{
    gain: {
      value: number;
      setValueAtTime: ReturnType<typeof vi.fn>;
      linearRampToValueAtTime: ReturnType<typeof vi.fn>;
      exponentialRampToValueAtTime: ReturnType<typeof vi.fn>;
      cancelScheduledValues: ReturnType<typeof vi.fn>;
    };
    connect: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
  }> = [];

  const createAudioParam = (initial = 0) => ({
    value: initial,
    setValueAtTime: vi.fn((val: number) => {
      param.value = val;
    }),
    linearRampToValueAtTime: vi.fn((val: number) => {
      param.value = val;
    }),
    exponentialRampToValueAtTime: vi.fn((val: number) => {
      param.value = val;
    }),
    cancelScheduledValues: vi.fn(),
  });
  let param = createAudioParam();

  const ctx = {
    state: 'running' as AudioContextState,
    currentTime: 10,
    sampleRate: 44100,
    destination: {},
    resume: vi.fn(() => Promise.resolve()),
    close: vi.fn(() => {
      ctx.state = 'closed';
      return Promise.resolve();
    }),
    createGain: vi.fn(() => {
      const gainParam = createAudioParam(1);
      param = gainParam;
      const node = {
        gain: gainParam,
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
      createdGains.push(node);
      return node;
    }),
    createBiquadFilter: vi.fn(() => ({
      type: 'lowpass',
      frequency: createAudioParam(440),
      Q: createAudioParam(1),
      connect: vi.fn(),
      disconnect: vi.fn(),
    })),
    createOscillator: vi.fn(() => {
      const osc = {
        type: 'sine',
        frequency: createAudioParam(440),
        connect: vi.fn(),
        disconnect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      };
      createdOscillators.push(osc);
      return osc;
    }),
    createBuffer: vi.fn((_channels: number, length: number) => {
      const data = new Float32Array(length);
      return {
        getChannelData: () => data,
      };
    }),
    createBufferSource: vi.fn(() => {
      const source = {
        buffer: null,
        loop: false,
        connect: vi.fn(),
        disconnect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      };
      createdSources.push(source);
      return source;
    }),
  };

  return {
    ctx: ctx as unknown as AudioContext,
    createdOscillators,
    createdSources,
    createdGains,
    closeSpy: ctx.close,
  };
}

describe('Phase 4 Web Audio Soundscape & Chime Engine', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('defers AudioContext creation until a channel is enabled and starts all 4 textures', () => {
    const mock = createMockAudioContext();
    const factory = vi.fn(() => mock.ctx);
    const engine = new CozySoundEngine(factory);

    // Initially all channels disabled -> no AudioContext created (autoplay-safe)
    engine.syncMix(DEFAULT_SOUND_MIX_STATE);
    expect(factory).not.toHaveBeenCalled();

    // Enable all 4 channels
    const allEnabled = {
      ...DEFAULT_SOUND_MIX_STATE,
      channels: {
        rain: { enabled: true, volume: 0.6 },
        hearth: { enabled: true, volume: 0.5 },
        breeze: { enabled: true, volume: 0.4 },
        brownNoise: { enabled: true, volume: 0.5 },
      },
    };
    engine.syncMix(allEnabled);

    expect(factory).toHaveBeenCalledTimes(1);
    expect(engine.isRunningContext()).toBe(true);
    // Rain (1) + Hearth (2) + Breeze (1) + BrownNoise (1) = 5 looping buffer sources + 1 breeze LFO
    expect(mock.createdSources.length).toBe(5);
    expect(mock.createdOscillators.length).toBe(1);

    // Master gain ramped to 0.75
    const masterGain = mock.createdGains[0];
    expect(masterGain.gain.linearRampToValueAtTime).toHaveBeenCalledWith(0.75, expect.any(Number));

    // Mute sets master gain to 0
    engine.syncMix({ ...allEnabled, muted: true });
    expect(masterGain.gain.linearRampToValueAtTime).toHaveBeenCalledWith(0, expect.any(Number));

    engine.dispose();
    expect(mock.closeSpy).toHaveBeenCalledTimes(1);
  });

  it('plays completion chime notes only when chimeEnabled and not muted', () => {
    const mock = createMockAudioContext();
    const engine = new CozySoundEngine(() => mock.ctx);

    // Muted -> no oscillators created
    engine.playCompletionChime('focus', {
      masterVolume: 0.8,
      muted: true,
      chimeEnabled: true,
    });
    expect(mock.createdOscillators.length).toBe(0);

    // Disabled -> no oscillators created
    engine.playCompletionChime('focus', {
      masterVolume: 0.8,
      muted: false,
      chimeEnabled: false,
    });
    expect(mock.createdOscillators.length).toBe(0);

    // Focus chime -> 4 notes * 2 oscillators (fundamental + triangle overtone) = 8 oscillators
    engine.playCompletionChime('focus', {
      masterVolume: 0.8,
      muted: false,
      chimeEnabled: true,
    });
    expect(mock.createdOscillators.length).toBe(8);
  });

  it('manages soundscape channels, master volume, mute, and chime preview in SoundscapeSheetContent', () => {
    const mock = createMockAudioContext();
    const { result } = renderHook(() =>
      useSoundscape(DEFAULT_SOUND_MIX_STATE, () => new CozySoundEngine(() => mock.ctx)),
    );

    function Harness() {
      const hook = useSoundscape(DEFAULT_SOUND_MIX_STATE, () => new CozySoundEngine(() => mock.ctx));
      return <SoundscapeSheetContent soundscape={hook} />;
    }

    expect(result.current.activeChannelCount).toBe(0);
    render(<Harness />);

    // Toggle Rain on Window
    fireEvent.click(screen.getByRole('button', { name: /Rain on Window/i }));
    expect(screen.getByRole('button', { name: /Pause all \(1\)/i })).toBeTruthy();

    // Adjust Rain volume slider to 0 -> disables Rain
    const rainSlider = screen.getByLabelText('Rain on Window volume') as HTMLInputElement;
    fireEvent.change(rainSlider, { target: { value: '0' } });
    expect(screen.queryByRole('button', { name: /Pause all/i })).toBeNull();

    // Toggle Warm Hearth + Breeze, then Pause all
    fireEvent.click(screen.getByRole('button', { name: /Warm Hearth/i }));
    fireEvent.click(screen.getByRole('button', { name: /Gentle Breeze/i }));
    const pauseAll = screen.getByRole('button', { name: /Pause all \(2\)/i });
    fireEvent.click(pauseAll);
    expect(screen.queryByRole('button', { name: /Pause all/i })).toBeNull();

    // Mute and then raise master slider to unmute
    fireEvent.click(screen.getByRole('button', { name: /Mute all sounds/i }));
    expect(screen.getByRole('button', { name: /Unmute sounds/i })).toBeTruthy();

    const masterSlider = screen.getByLabelText('Master volume') as HTMLInputElement;
    fireEvent.change(masterSlider, { target: { value: '60' } });
    expect(screen.getByRole('button', { name: /Mute all sounds/i })).toBeTruthy();

    // Test chime button fires Web Audio chime notes
    const oscBefore = mock.createdOscillators.length;
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: /Test chime/i }));
    });
    expect(mock.createdOscillators.length).toBeGreaterThan(oscBefore);
    expect(SOUND_CHANNEL_ORDER).toHaveLength(4);
  });
});
