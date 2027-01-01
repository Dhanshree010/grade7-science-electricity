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
 * Calm, refined Web Audio API engine tailored for classroom & student comfort.
 * Uses pure sine harmonics, gentle low-pass warmth, soft attacks (no pops/clicks),
 * and restrained master volume so repeated interactions always feel subtle and elegant.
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
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.42, this.ctx.currentTime, 0.02);
    }
  }

  /** Optional hook to plug hosted studio MP3/WebM assets from medhavatika.com */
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
      // Gentle warmth filter so high frequencies never feel piercing
      const warmth = this.ctx.createBiquadFilter();
      warmth.type = 'lowpass';
      warmth.frequency.value = 3200;
      warmth.Q.value = 0.6;

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -20;
      compressor.ratio.value = 3;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.42;

      this.masterGain.connect(warmth);
      warmth.connect(compressor);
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

  /** Helper: play a silky sine note with soft attack and natural exponential tail. */
  private playTone(
    ctx: AudioContext,
    startFreq: number,
    endFreq: number,
    delay: number,
    duration: number,
    peak: number,
    type: OscillatorType = 'sine'
  ): void {
    const out = this.masterGain!;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, start);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + duration);
    }

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(peak, start + Math.min(0.014, duration * 0.28));
    g.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(g);
    g.connect(out);
    osc.start(start);
    osc.stop(start + duration + 0.02);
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
    switch (name) {
      case 'click': {
        // Silky, ultra-soft wooden/waterdrop tap (zero harsh noise!)
        this.playTone(ctx, 540, 390, 0, 0.045, 0.09, 'sine');
        break;
      }

      case 'snap': {
        // Warm soft marimba-like magnetic placement
        this.playTone(ctx, 640, 520, 0, 0.085, 0.12, 'sine');
        this.playTone(ctx, 1280, 1040, 0, 0.055, 0.03, 'sine');
        break;
      }

      case 'buzz': {
        // Gentle muted two-step murmur (no grating sawtooth!)
        this.playTone(ctx, 235, 200, 0, 0.11, 0.11, 'triangle');
        this.playTone(ctx, 196, 174, 0.09, 0.14, 0.09, 'sine');
        break;
      }

      case 'shortCircuit': {
        // Calm warm caution drop (F4 -> C4)
        this.playTone(ctx, 349.23, 330, 0, 0.14, 0.12, 'sine');
        this.playTone(ctx, 261.63, 246.94, 0.12, 0.24, 0.11, 'sine');
        break;
      }

      case 'chime': {
        // Delicate glass celesta fifth (C5 -> G5)
        this.playTone(ctx, 523.25, 523.25, 0, 0.48, 0.11, 'sine');
        this.playTone(ctx, 783.99, 783.99, 0.09, 0.56, 0.09, 'sine');
        break;
      }

      case 'spark': {
        // Light airy shimmer (G5 -> C6)
        this.playTone(ctx, 783.99, 1046.5, 0, 0.22, 0.08, 'sine');
        this.playTone(ctx, 1567.98, 1567.98, 0.04, 0.18, 0.025, 'sine');
        break;
      }

      case 'thud': {
        // Soft cushioned felt knock
        this.playTone(ctx, 145, 76, 0, 0.11, 0.14, 'sine');
        break;
      }

      case 'morph': {
        // Gentle airy breeze sweep (heavily smoothed noise)
        const dur = 0.26;
        const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * dur));
        const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < sampleCount; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const n = ctx.createBufferSource();
        n.buffer = buffer;

        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.setValueAtTime(280, ctx.currentTime);
        f.frequency.exponentialRampToValueAtTime(760, ctx.currentTime + dur);
        f.Q.value = 1.6;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        g.gain.linearRampToValueAtTime(0.055, ctx.currentTime + 0.09);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);

        n.connect(f);
        f.connect(g);
        g.connect(this.masterGain!);
        n.start(ctx.currentTime);
        break;
      }

      case 'tick': {
        // Whisper-quiet timepiece tick
        this.playTone(ctx, 680, 560, 0, 0.028, 0.045, 'sine');
        break;
      }

      case 'success': {
        // Serene warm harp cascade (C5 - E5 - G5 - B5)
        const notes = [523.25, 659.25, 783.99, 987.77];
        notes.forEach((freq, i) => {
          this.playTone(ctx, freq, freq, i * 0.085, 0.65, 0.095, 'sine');
        });
        break;
      }
    }
  }

  /** Soft mellow Morse tone gated smoothly by Mission 4 corkboard safety-pin switch */
  public startMorseTone(freq = 520): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (this.morseOsc) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.setTargetAtTime(0.11, ctx.currentTime, 0.018);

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
    gain.gain.setTargetAtTime(0.0001, now, 0.015);
    setTimeout(() => {
      try {
        osc.stop();
        osc.disconnect();
        gain.disconnect();
      } catch {
        // already stopped
      }
    }, 80);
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
      utter.rate = 0.94;
      utter.pitch = 1.0;
      utter.volume = 0.85;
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
