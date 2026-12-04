import type { SessionType } from '../timer';
import { clampVolume } from './config';
import type { SoundChannelId, SoundMixState } from './types';

const FADE_SECONDS = 0.3;

interface ActiveChannelNodes {
  gainNode: GainNode;
  cleanup: () => void;
}

export type AudioContextConstructor = new () => AudioContext;

export function getBrowserAudioContextConstructor(): AudioContextConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & {
    AudioContext?: AudioContextConstructor;
    webkitAudioContext?: AudioContextConstructor;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

/**
 * Procedural Web Audio synthesizer for gapless cozy ambient textures
 * (Rain, Warm Hearth, Gentle Breeze, Brown Noise) and soft harmonic chimes.
 * Works 100% offline with zero external audio files.
 */
export class CozySoundEngine {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeChannels = new Map<SoundChannelId, ActiveChannelNodes>();
  private pinkBuffer: AudioBuffer | null = null;
  private brownBuffer: AudioBuffer | null = null;
  private crackleBuffer: AudioBuffer | null = null;
  private readonly contextFactory: (() => AudioContext | null);

  constructor(contextFactory?: () => AudioContext | null) {
    this.contextFactory =
      contextFactory ??
      (() => {
        const Ctor = getBrowserAudioContextConstructor();
        return Ctor ? new Ctor() : null;
      });
  }

  public isRunningContext(): boolean {
    return this.context !== null && this.context.state !== 'closed';
  }

  /**
   * Synchronizes the Web Audio graph with the requested sound mix.
   * Only initializes AudioContext once an ambient channel is actually enabled.
   */
  public syncMix(mix: SoundMixState): void {
    const anyChannelEnabled = Object.values(mix.channels).some((ch) => ch.enabled);

    if (!anyChannelEnabled && !this.context) {
      return;
    }

    if (anyChannelEnabled && !this.ensureContext()) {
      return;
    }

    if (!this.context || !this.masterGain) {
      return;
    }

    const now = this.context.currentTime;
    const effectiveMaster = mix.muted ? 0 : clampVolume(mix.masterVolume);
    this.rampGain(this.masterGain.gain, effectiveMaster, now);

    (Object.keys(mix.channels) as SoundChannelId[]).forEach((channelId) => {
      const channel = mix.channels[channelId];
      const existing = this.activeChannels.get(channelId);

      if (channel.enabled) {
        if (!existing) {
          const nodes = this.createChannelGraph(channelId, clampVolume(channel.volume));
          this.activeChannels.set(channelId, nodes);
        } else {
          this.rampGain(existing.gainNode.gain, clampVolume(channel.volume), now);
        }
      } else if (existing) {
        this.teardownChannel(channelId, existing);
      }
    });
  }

  /**
   * Plays a gentle harmonic kalimba/bell chime when a session finishes.
   */
  public playCompletionChime(
    sessionType: SessionType,
    options: { masterVolume: number; muted: boolean; chimeEnabled: boolean },
  ): void {
    if (!options.chimeEnabled || options.muted) return;
    if (!this.ensureContext() || !this.context || !this.masterGain) return;

    const now = this.context.currentTime;
    // Keep master gain ready if no ambient channels were running yet.
    const effectiveMaster = Math.max(0.25, clampVolume(options.masterVolume));
    this.rampGain(this.masterGain.gain, effectiveMaster, now, 0.04);

    // Warm pentatonic / maj9 arpeggio notes (Hz)
    const notes =
      sessionType === 'focus'
        ? [523.25, 659.25, 783.99, 1174.66] // C5, E5, G5, D6 (uplifting bloom)
        : [392.0, 493.88, 587.33]; // G4, B4, D5 (gentle restorative chime)

    notes.forEach((freq, idx) => {
      if (!this.context || !this.masterGain) return;
      const startAt = now + idx * 0.14;
      const osc = this.context.createOscillator();
      const overtone = this.context.createOscillator();
      const noteGain = this.context.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startAt);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, startAt);

      const overtoneGain = this.context.createGain();
      overtoneGain.gain.setValueAtTime(0.14, startAt);

      noteGain.gain.setValueAtTime(0.0001, startAt);
      noteGain.gain.linearRampToValueAtTime(0.22, startAt + 0.02);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, startAt + 1.35);

      osc.connect(noteGain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(noteGain);
      noteGain.connect(this.masterGain);

      osc.start(startAt);
      overtone.start(startAt);
      osc.stop(startAt + 1.4);
      overtone.stop(startAt + 1.4);
    });
  }

  public dispose(): void {
    this.activeChannels.forEach((nodes) => {
      try {
        nodes.cleanup();
      } catch {
        // Ignore cleanup errors on already-stopped nodes.
      }
    });
    this.activeChannels.clear();

    if (this.context && this.context.state !== 'closed') {
      void this.context.close().catch(() => {});
    }
    this.context = null;
    this.masterGain = null;
    this.pinkBuffer = null;
    this.brownBuffer = null;
    this.crackleBuffer = null;
  }

  private ensureContext(): boolean {
    if (this.context && this.context.state !== 'closed') {
      if (this.context.state === 'suspended') {
        void this.context.resume().catch(() => {});
      }
      return true;
    }

    try {
      const ctx = this.contextFactory();
      if (!ctx) return false;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.connect(ctx.destination);

      this.context = ctx;
      this.masterGain = master;
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      return true;
    } catch {
      return false;
    }
  }

  private createChannelGraph(channelId: SoundChannelId, volume: number): ActiveChannelNodes {
    const ctx = this.context!;
    const master = this.masterGain!;
    const now = ctx.currentTime;

    const channelGain = ctx.createGain();
    channelGain.gain.setValueAtTime(0.0001, now);
    channelGain.connect(master);
    this.rampGain(channelGain.gain, volume, now);

    const stopCallbacks: Array<() => void> = [];

    if (channelId === 'rain') {
      const source = this.createLoopingBufferSource(this.getPinkBuffer());
      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(1150, now);
      bandpass.Q.setValueAtTime(0.55, now);

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(3400, now);

      source.connect(bandpass);
      bandpass.connect(lowpass);
      lowpass.connect(channelGain);
      source.start(now);

      stopCallbacks.push(() => {
        source.stop();
        source.disconnect();
      });
    } else if (channelId === 'hearth') {
      // Warm ember rumble
      const rumbleSource = this.createLoopingBufferSource(this.getBrownBuffer());
      const rumbleFilter = ctx.createBiquadFilter();
      rumbleFilter.type = 'lowpass';
      rumbleFilter.frequency.setValueAtTime(175, now);
      const rumbleGain = ctx.createGain();
      rumbleGain.gain.setValueAtTime(0.75, now);

      rumbleSource.connect(rumbleFilter);
      rumbleFilter.connect(rumbleGain);
      rumbleGain.connect(channelGain);
      rumbleSource.start(now);

      // Gentle fireplace crackle pops
      const crackleSource = this.createLoopingBufferSource(this.getCrackleBuffer());
      const crackleFilter = ctx.createBiquadFilter();
      crackleFilter.type = 'bandpass';
      crackleFilter.frequency.setValueAtTime(2300, now);
      crackleFilter.Q.setValueAtTime(1.5, now);
      const crackleGain = ctx.createGain();
      crackleGain.gain.setValueAtTime(0.38, now);

      crackleSource.connect(crackleFilter);
      crackleFilter.connect(crackleGain);
      crackleGain.connect(channelGain);
      crackleSource.start(now);

      stopCallbacks.push(() => {
        rumbleSource.stop();
        rumbleSource.disconnect();
        crackleSource.stop();
        crackleSource.disconnect();
      });
    } else if (channelId === 'breeze') {
      const source = this.createLoopingBufferSource(this.getPinkBuffer());
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(480, now);
      filter.Q.setValueAtTime(1.25, now);

      // Slow organic LFO gently shifting the wind resonance
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.14, now);
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.setValueAtTime(150, now);

      lfo.connect(lfoDepth);
      lfoDepth.connect(filter.frequency);
      source.connect(filter);
      filter.connect(channelGain);

      source.start(now);
      lfo.start(now);

      stopCallbacks.push(() => {
        source.stop();
        source.disconnect();
        lfo.stop();
        lfo.disconnect();
      });
    } else {
      // Soft Brown Noise
      const source = this.createLoopingBufferSource(this.getBrownBuffer());
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(280, now);

      source.connect(lowpass);
      lowpass.connect(channelGain);
      source.start(now);

      stopCallbacks.push(() => {
        source.stop();
        source.disconnect();
      });
    }

    return {
      gainNode: channelGain,
      cleanup: () => {
        stopCallbacks.forEach((cb) => {
          try {
            cb();
          } catch {
            // Safe ignore if already stopped
          }
        });
        channelGain.disconnect();
      },
    };
  }

  private teardownChannel(channelId: SoundChannelId, nodes: ActiveChannelNodes): void {
    this.activeChannels.delete(channelId);
    if (!this.context) {
      nodes.cleanup();
      return;
    }

    const now = this.context.currentTime;
    this.rampGain(nodes.gainNode.gain, 0, now);
    window.setTimeout(() => {
      nodes.cleanup();
    }, FADE_SECONDS * 1000 + 60);
  }

  private rampGain(param: AudioParam, target: number, now: number, duration: number = FADE_SECONDS): void {
    param.cancelScheduledValues(now);
    param.setValueAtTime(param.value, now);
    param.linearRampToValueAtTime(Math.max(0, target), now + duration);
  }

  private createLoopingBufferSource(buffer: AudioBuffer): AudioBufferSourceNode {
    const source = this.context!.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    return source;
  }

  private getPinkBuffer(): AudioBuffer {
    if (this.pinkBuffer) return this.pinkBuffer;
    const ctx = this.context!;
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    this.pinkBuffer = buffer;
    return buffer;
  }

  private getBrownBuffer(): AudioBuffer {
    if (this.brownBuffer) return this.brownBuffer;
    const ctx = this.context!;
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 2.2;
    }

    this.brownBuffer = buffer;
    return buffer;
  }

  private getCrackleBuffer(): AudioBuffer {
    if (this.crackleBuffer) return this.crackleBuffer;
    const ctx = this.context!;
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      // Sparse soft ember crackle impulses
      if (Math.random() < 0.0016) {
        const amp = 0.25 + Math.random() * 0.55;
        data[i] = (Math.random() > 0.5 ? 1 : -1) * amp;
        if (i + 1 < length) data[i + 1] = data[i] * 0.45;
      } else {
        data[i] = 0;
      }
    }

    this.crackleBuffer = buffer;
    return buffer;
  }
}
