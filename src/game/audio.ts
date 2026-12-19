export type SfxName =
  | 'pop'
  | 'ok'
  | 'wrong'
  | 'combo'
  | 'expire'
  | 'lvl'
  | 'click'
  | 'pour_powder'
  | 'pour_liquid'
  | 'egg_crack'
  | 'drop_solid'
  | 'whisk'
  | 'oven_ding'
  | 'oven_open'
  | 'sparkle'
  | 'cocoa_rush';

export class PinguAudio {
  private ctx: AudioContext | null = null;
  private musicEl: HTMLAudioElement | null = null;
  private bgmNode: AudioBufferSourceNode | null = null;
  private bgmGain: GainNode | null = null;
  private buffers: Partial<Record<SfxName, AudioBuffer>> = {};
  private bgmBuffer: AudioBuffer | null = null;
  private unlocked = false;
  private muted = false;
  private usingRealMusic = false;
  private listeners = new Set<(muted: boolean) => void>();

  public isMuted(): boolean {
    return this.muted;
  }

  public onMuteChange(cb: (muted: boolean) => void): () => void {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.applyMuteState();
    this.listeners.forEach((cb) => cb(this.muted));
    return this.muted;
  }

  private applyMuteState(): void {
    if (this.musicEl) {
      this.musicEl.muted = this.muted;
      if (!this.muted && this.unlocked && this.usingRealMusic) {
        this.musicEl.play().catch(() => {});
      }
    }
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setValueAtTime(this.muted ? 0 : 0.16, this.ctx.currentTime);
    }
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.generateBuffers();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (this.unlocked) {
      if (!this.muted && this.musicEl && this.usingRealMusic && this.musicEl.paused) {
        this.musicEl.play().catch(() => {});
      }
      return;
    }

    this.unlocked = true;
    this.startMusic();
  }

  private startMusic(): void {
    const audio = new Audio('/penguin_parade.mp3');
    audio.loop = true;
    audio.volume = 0.2;
    audio.muted = this.muted;
    this.musicEl = audio;
    this.usingRealMusic = true;

    audio.play().catch(() => {
      this.usingRealMusic = false;
      this.startProceduralBgm();
    });

    audio.addEventListener(
      'error',
      () => {
        if (this.usingRealMusic) {
          this.usingRealMusic = false;
          this.startProceduralBgm();
        }
      },
      { once: true },
    );
  }

  private startProceduralBgm(): void {
    if (!this.ctx || !this.bgmBuffer || this.bgmNode) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.bgmBuffer;
    src.loop = true;
    const gain = this.ctx.createGain();
    gain.gain.value = this.muted ? 0 : 0.16;
    src.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();
    this.bgmNode = src;
    this.bgmGain = gain;
  }

  private makeSine(freq: number, dur: number, vol: number): AudioBuffer {
    const sr = this.ctx!.sampleRate;
    const n = Math.max(1, Math.floor(sr * dur));
    const buf = this.ctx!.createBuffer(1, n, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < n; i++) {
      const env = Math.min(1, (n - i) / (n * 0.25));
      data[i] = Math.sin((2 * Math.PI * freq * i) / sr) * env * vol;
    }
    return buf;
  }

  private makeChord(freqs: number[], dur: number, vol: number): AudioBuffer {
    const sr = this.ctx!.sampleRate;
    const n = Math.max(1, Math.floor(sr * dur));
    const buf = this.ctx!.createBuffer(1, n, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < n; i++) {
      const env = Math.pow(Math.max(0, 1 - i / n), 0.6);
      let s = 0;
      for (const f of freqs) s += Math.sin((2 * Math.PI * f * i) / sr);
      data[i] = (s / freqs.length) * env * vol;
    }
    return buf;
  }

  private makeBell(baseFreq: number, dur: number, vol: number): AudioBuffer {
    const sr = this.ctx!.sampleRate;
    const n = Math.max(1, Math.floor(sr * dur));
    const buf = this.ctx!.createBuffer(1, n, sr);
    const data = buf.getChannelData(0);
    const partials: Array<[number, number, number]> = [
      [1.0, 0.52, 2.2],
      [2.01, 0.25, 3.6],
      [2.76, 0.14, 5.2],
      [4.07, 0.09, 7.5],
    ];
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const atk = Math.min(1, t / 0.004);
      let s = 0;
      for (const [ratio, amp, decay] of partials) {
        s += Math.sin(2 * Math.PI * baseFreq * ratio * t) * amp * Math.exp(-decay * t);
      }
      data[i] = s * atk * vol;
    }
    return buf;
  }

  private makePlop(startFreq: number, endFreq: number, dur: number, vol: number): AudioBuffer {
    const sr = this.ctx!.sampleRate;
    const n = Math.max(1, Math.floor(sr * dur));
    const buf = this.ctx!.createBuffer(1, n, sr);
    const data = buf.getChannelData(0);
    let phase = 0;
    for (let i = 0; i < n; i++) {
      const p = i / n;
      const freq = startFreq + (endFreq - startFreq) * Math.pow(p, 0.65);
      phase += (2 * Math.PI * freq) / sr;
      const env = Math.sin(Math.PI * Math.min(1, p * 4)) * Math.pow(1 - p, 1.4);
      data[i] = Math.sin(phase) * env * vol;
    }
    return buf;
  }

  private makePowderPour(dur = 0.45): AudioBuffer {
    const sr = this.ctx!.sampleRate;
    const n = Math.floor(sr * dur);
    const buf = this.ctx!.createBuffer(1, n, sr);
    const data = buf.getChannelData(0);
    let prev = 0;
    for (let i = 0; i < n; i++) {
      const p = i / n;
      const env = Math.sin(Math.PI * Math.min(1, p * 1.15)) * 0.2;
      const noise = Math.random() * 2 - 1;
      prev = prev * 0.68 + noise * 0.32;
      data[i] = prev * env;
    }
    return buf;
  }

  private makeLiquidPour(dur = 0.52): AudioBuffer {
    const sr = this.ctx!.sampleRate;
    const n = Math.floor(sr * dur);
    const buf = this.ctx!.createBuffer(1, n, sr);
    const data = buf.getChannelData(0);
    let lpf = 0;
    let phase = 0;
    for (let i = 0; i < n; i++) {
      const p = i / n;
      const env = Math.sin(Math.PI * p) * 0.22;
      const wobble = 320 + Math.sin(p * Math.PI * 10) * 140 + p * 180;
      phase += (2 * Math.PI * wobble) / sr;
      const noise = Math.random() * 2 - 1;
      lpf = lpf * 0.78 + noise * 0.22;
      data[i] = (lpf * 0.6 + Math.sin(phase) * 0.4) * env;
    }
    return buf;
  }

  private makeEggCrack(): AudioBuffer {
    const sr = this.ctx!.sampleRate;
    const dur = 0.34;
    const n = Math.floor(sr * dur);
    const buf = this.ctx!.createBuffer(1, n, sr);
    const data = buf.getChannelData(0);
    const plop = this.makePlop(280, 120, 0.16, 0.28).getChannelData(0);
    const plopStart = Math.floor(sr * 0.14);
    for (let i = 0; i < n; i++) {
      // Crisp shell tap + crackle burst
      if (i < sr * 0.06) {
        const t = i / sr;
        const tap = Math.sin(2 * Math.PI * 1800 * t) * Math.exp(-90 * t) * 0.24;
        const crack = (Math.random() * 2 - 1) * Math.exp(-70 * t) * 0.18;
        data[i] = tap + crack;
      }
      if (i >= plopStart && i - plopStart < plop.length) {
        data[i] = Math.max(-1, Math.min(1, data[i] + plop[i - plopStart]));
      }
    }
    return buf;
  }

  private makeWhisk(dur = 0.68): AudioBuffer {
    const sr = this.ctx!.sampleRate;
    const n = Math.floor(sr * dur);
    const buf = this.ctx!.createBuffer(1, n, sr);
    const data = buf.getChannelData(0);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const p = i / n;
      const swirl = 0.55 + 0.45 * Math.sin(p * Math.PI * 8);
      const env = Math.sin(Math.PI * p) * swirl * 0.22;
      const noise = Math.random() * 2 - 1;
      lp = lp * 0.6 + noise * 0.4;
      data[i] = lp * env;
    }
    return buf;
  }

  private makeDoubleBell(): AudioBuffer {
    const sr = this.ctx!.sampleRate;
    const dur = 0.72;
    const n = Math.floor(sr * dur);
    const buf = this.ctx!.createBuffer(1, n, sr);
    const data = buf.getChannelData(0);
    const b1 = this.makeBell(1318.5, 0.55, 0.28).getChannelData(0);
    const b2 = this.makeBell(1760, 0.6, 0.3).getChannelData(0);
    const offset = Math.floor(sr * 0.11);
    for (let i = 0; i < n; i++) {
      const s1 = i < b1.length ? b1[i] : 0;
      const s2 = i >= offset && i - offset < b2.length ? b2[i - offset] : 0;
      data[i] = Math.max(-1, Math.min(1, s1 + s2));
    }
    return buf;
  }

  private makeSparkle(): AudioBuffer {
    const sr = this.ctx!.sampleRate;
    const notes = [880, 1174.66, 1396.91, 1760];
    const dur = 0.56;
    const n = Math.floor(sr * dur);
    const buf = this.ctx!.createBuffer(1, n, sr);
    const data = buf.getChannelData(0);
    notes.forEach((f, idx) => {
      const start = Math.floor(idx * sr * 0.065);
      const tone = this.makeBell(f, 0.36, 0.16).getChannelData(0);
      for (let i = 0; i < tone.length && start + i < n; i++) {
        data[start + i] = Math.max(-1, Math.min(1, data[start + i] + tone[i]));
      }
    });
    return buf;
  }

  private makeOvenOpen(): AudioBuffer {
    const sr = this.ctx!.sampleRate;
    const dur = 0.28;
    const n = Math.floor(sr * dur);
    const buf = this.ctx!.createBuffer(1, n, sr);
    const data = buf.getChannelData(0);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const p = i / n;
      const latch = i < sr * 0.05 ? Math.sin(2 * Math.PI * 220 * (i / sr)) * Math.exp(-60 * (i / sr)) * 0.28 : 0;
      const noise = Math.random() * 2 - 1;
      lp = lp * 0.85 + noise * 0.15;
      const whoosh = lp * Math.sin(Math.PI * p) * 0.18;
      data[i] = Math.max(-1, Math.min(1, latch + whoosh));
    }
    return buf;
  }

  private makeBgm(): AudioBuffer {
    const sr = this.ctx!.sampleRate;
    const bpm = 80;
    const beat = 60 / bpm;
    const bars = 8;
    const total = Math.floor(sr * beat * 4 * bars);
    const buf = this.ctx!.createBuffer(1, total, sr);
    const data = buf.getChannelData(0);

    const penta = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];
    const mel = [
      0, -1, 2, -1, 4, 2, 0, -1,
      3, 2, 3, -1, 5, 4, 3, -1,
      0, -1, 2, 4, 5, 4, 2, -1,
      3, -1, 2, 0, 2, 0, -1, -1,
    ];
    const nd = Math.floor(beat * sr * 0.5);
    const atk = Math.min(Math.floor(sr * 0.04), Math.floor(nd / 4));

    mel.forEach((note, idx) => {
      if (note < 0) return;
      const freq = penta[note % penta.length];
      const st = idx * nd;
      const len = Math.min(nd, total - st);
      for (let i = 0; i < len; i++) {
        const env =
          i < atk ? i / atk : Math.pow(Math.max(0, 1 - (i - atk) / Math.max(1, nd - atk)), 0.5);
        const s =
          Math.sin((2 * Math.PI * freq * i) / sr) * 0.1 * env +
          Math.sin((2 * Math.PI * freq * 2 * i) / sr) * 0.022 * env;
        data[st + i] = Math.max(-1, Math.min(1, data[st + i] + s));
      }
    });

    const bassP = [0, 0, 2, 2, 0, 0, 3, 3];
    const bd = Math.floor(beat * sr);
    const bAtk = Math.max(1, Math.floor(sr * 0.04));
    bassP.forEach((note, idx) => {
      const freq = penta[note % penta.length] / 2;
      const st = idx * bd;
      const len = Math.min(bd, total - st);
      for (let i = 0; i < len; i++) {
        let env = Math.pow(Math.max(0, 1 - i / bd), 0.35);
        if (i < bAtk) env *= i / bAtk;
        const s = Math.sin((2 * Math.PI * freq * i) / sr) * 0.045 * env;
        data[st + i] = Math.max(-1, Math.min(1, data[st + i] + s));
      }
    });

    return buf;
  }

  private generateBuffers(): void {
    if (!this.ctx) return;
    this.buffers.pop = this.makePlop(320, 690, 0.1, 0.32);
    this.buffers.ok = this.makeBell(1396.9, 0.62, 0.28);
    this.buffers.oven_ding = this.makeBell(1567.98, 0.72, 0.3);
    this.buffers.wrong = this.makePlop(210, 95, 0.22, 0.3);
    this.buffers.combo = this.makeDoubleBell();
    this.buffers.expire = this.makeSine(260, 0.22, 0.2);
    this.buffers.lvl = this.makeChord([523.25, 659.25, 783.99, 1046.5], 0.58, 0.32);
    this.buffers.click = this.makePlop(520, 820, 0.045, 0.15);
    this.buffers.pour_powder = this.makePowderPour(0.45);
    this.buffers.pour_liquid = this.makeLiquidPour(0.5);
    this.buffers.egg_crack = this.makeEggCrack();
    this.buffers.drop_solid = this.makePlop(380, 220, 0.12, 0.28);
    this.buffers.whisk = this.makeWhisk(0.68);
    this.buffers.oven_open = this.makeOvenOpen();
    this.buffers.sparkle = this.makeSparkle();
    this.buffers.cocoa_rush = this.makeChord([587.33, 739.99, 880, 1174.66], 0.65, 0.26);
    this.bgmBuffer = this.makeBgm();
  }

  public play(name: SfxName): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const buf = this.buffers[name];
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.ctx.destination);
      src.start();
    } catch {
      // Ignore transient Web Audio errors
    }
  }

  public dispose(): void {
    if (this.musicEl) {
      this.musicEl.pause();
      this.musicEl.src = '';
      this.musicEl = null;
    }
    if (this.bgmNode) {
      try {
        this.bgmNode.stop();
      } catch {
        // Ignore already-stopped node
      }
      this.bgmNode = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.listeners.clear();
  }
}
