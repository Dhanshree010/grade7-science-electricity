export type SfxName =
  | 'snap'
  | 'click'
  | 'buzz'
  | 'chime'
  | 'shortCircuit'
  | 'morph'
  | 'thud'
  | 'spark'
  | 'success'
  | 'tick';

const MUTE_KEY = 'medhavatika_ch3_muted';

/**
 * Dual-API Audio Engine:
 * 1) Web Audio API (AudioContext) for instant zero-latency procedural SFX + live Morse tone.
 * 2) Web Speech API (window.speechSynthesis) for optional English narration.
 * 3) Optional external audio manifest adapter (fetch + decodeAudioData) for studio assets.
 */
class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted: boolean;
  private morseOsc: OscillatorNode | null = null;
  private morseGain: GainNode | null = null;
  private externalManifest: Partial<Record<SfxName, string>> = {};
  private decodedCache = new Map<SfxName, AudioBuffer>();

  constructor() {
    let saved = false;
    try {
      saved = typeof window !== 'undefined' && window.localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      saved = false;
    }
    this.muted = saved;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    try {
      window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch {
      // ignore storage quota errors
    }
    if (muted) {
      this.stopMorseTone();
      this.stopSpeech();
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.7, this.ctx.currentTime, 0.01);
    }
  }

  /** Optional hook to plug hosted studio MP3/WebM assets from medhavatika.com / ElevenLabs */
  public setExternalManifest(manifest: Partial<Record<SfxName, string>>): void {
    this.externalManifest = manifest;
    this.decodedCache.clear();
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.ratio.value = 4;
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.7;
      this.masterGain.connect(compressor);
      compressor.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  private async tryPlayExternal(name: SfxName, ctx: AudioContext): Promise<boolean> {
    const url = this.externalManifest[name];
    if (!url || !this.masterGain) return false;
    try {
      let buffer = this.decodedCache.get(name);
      if (!buffer) {
        const res = await fetch(url);
        const arr = await res.arrayBuffer();
        buffer = await ctx.decodeAudioData(arr);
        this.decodedCache.set(name, buffer);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(this.masterGain);
      src.start();
      return true;
    } catch {
      return false;
    }
  }

  private noiseBurst(ctx: AudioContext, durationSec: number): AudioBufferSourceNode {
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    return src;
  }

  public play(name: SfxName): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (this.externalManifest[name]) {
      void this.tryPlayExternal(name, ctx).then((played) => {
        if (!played) this.synthesize(name, ctx);
      });
      return;
    }

    this.synthesize(name, ctx);
  }

  private synthesize(name: SfxName, ctx: AudioContext): void {
    const out = this.masterGain!;
    const t = ctx.currentTime;

    switch (name) {
      case 'snap': {
        // Soft metallic clip snap: bandpass noise + crisp triangle ping
        const n = this.noiseBurst(ctx, 0.04);
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.setValueAtTime(1900, t);
        f.Q.value = 3.5;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.35, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
        n.connect(f);
        f.connect(g);
        g.connect(out);
        n.start(t);

        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1120, t);
        osc.frequency.exponentialRampToValueAtTime(760, t + 0.045);
        const og = ctx.createGain();
        og.gain.setValueAtTime(0.22, t);
        og.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        osc.connect(og);
        og.connect(out);
        osc.start(t);
        osc.stop(t + 0.055);
        break;
      }

      case 'click': {
        // Plastic switch toggle click
        const n = this.noiseBurst(ctx, 0.018);
        const f = ctx.createBiquadFilter();
        f.type = 'highpass';
        f.frequency.value = 2400;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.28, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.018);
        n.connect(f);
        f.connect(g);
        g.connect(out);
        n.start(t);
        break;
      }

      case 'buzz': {
        // Gentle wrong-polarity rattle (detuned low oscillators)
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 420;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.22, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        f.connect(g);
        g.connect(out);

        for (const freq of [140, 149]) {
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.value = freq;
          osc.connect(f);
          osc.start(t);
          osc.stop(t + 0.24);
        }
        break;
      }

      case 'shortCircuit': {
        // Warning drop + soft crackle
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(520, t);
        osc.frequency.exponentialRampToValueAtTime(220, t + 0.28);
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 950;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.22, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
        osc.connect(f);
        f.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.32);

        const n = this.noiseBurst(ctx, 0.14);
        const nf = ctx.createBiquadFilter();
        nf.type = 'bandpass';
        nf.frequency.value = 3200;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.18, t);
        ng.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        n.connect(nf);
        nf.connect(ng);
        ng.connect(out);
        n.start(t);
        break;
      }

      case 'chime': {
        // Soft 2-note completion chime (C5 -> G5)
        const notes = [523.25, 783.99];
        notes.forEach((freq, i) => {
          const start = t + i * 0.085;
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.001, start);
          g.gain.linearRampToValueAtTime(0.2, start + 0.015);
          g.gain.exponentialRampToValueAtTime(0.001, start + 0.38);
          osc.connect(g);
          g.connect(out);
          osc.start(start);
          osc.stop(start + 0.4);
        });
        break;
      }

      case 'spark': {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, t);
        osc.frequency.exponentialRampToValueAtTime(1320, t + 0.12);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.18, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.24);
        break;
      }

      case 'thud': {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(175, t);
        osc.frequency.exponentialRampToValueAtTime(68, t + 0.12);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.25, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.15);
        break;
      }

      case 'morph': {
        // Gentle blueprint sweep
        const n = this.noiseBurst(ctx, 0.28);
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.setValueAtTime(320, t);
        f.frequency.exponentialRampToValueAtTime(1450, t + 0.26);
        f.Q.value = 2.0;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.16, t + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        n.connect(f);
        f.connect(g);
        g.connect(out);
        n.start(t);
        break;
      }

      case 'tick': {
        // Subtle crisp countdown tick
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(980, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.08, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.04);
        break;
      }

      case 'success': {
        // Warm major arpeggio (C5 - E5 - G5 - C6)
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, i) => {
          const start = t + i * 0.075;
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.value = freq;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.001, start);
          g.gain.linearRampToValueAtTime(0.16, start + 0.015);
          g.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
          osc.connect(g);
          g.connect(out);
          osc.start(start);
          osc.stop(start + 0.48);
        });
        break;
      }
    }
  }

  /** Continuous Morse buzzer gated smoothly by Mission 4 corkboard safety-pin switch */
  public startMorseTone(freq = 650): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (this.morseOsc) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.setTargetAtTime(0.2, ctx.currentTime, 0.01);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    this.morseOsc = osc;
    this.morseGain = gain;
  }

  public stopMorseTone(): void {
    if (!this.morseOsc || !this.morseGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.morseOsc;
    const gain = this.morseGain;
    gain.gain.setTargetAtTime(0.0001, now, 0.01);
    setTimeout(() => {
      try {
        osc.stop();
        osc.disconnect();
        gain.disconnect();
      } catch {
        // already stopped
      }
    }, 60);
    this.morseOsc = null;
    this.morseGain = null;
  }

  /** Web Speech API read-aloud helper (English) */
  public speak(text: string): void {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-IN';
      utter.rate = 0.96;
      utter.pitch = 1.02;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore speech synthesis restrictions
    }
  }

  public stopSpeech(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }
}

export const audioEngine = new AudioEngine();
