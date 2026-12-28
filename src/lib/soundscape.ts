'use client';

/**
 * Lightweight, zero-asset Web Audio API synthesizer for opt-in wizarding SFX.
 * Muted by default until the user toggles the soundscape button in the header.
 */

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playChime(enabled: boolean, kind: 'correct' | 'wrong' | 'quill' | 'owl' | 'snitch') {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (kind === 'correct') {
    // Warm celesta-like fifth + octave
    const freqs = [523.25, 659.25, 783.99, 1046.5];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.055);
      gain.gain.setValueAtTime(0.0001, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.06, now + i * 0.055 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.45);
    });
    return;
  }

  if (kind === 'snitch') {
    // Shimmering ascending glissando
    const freqs = [783.99, 987.77, 1174.66, 1567.98, 1975.53];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.045);
      gain.gain.setValueAtTime(0.0001, now + i * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.075, now + i * 0.045 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + 0.52);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.56);
    });
    return;
  }

  if (kind === 'wrong') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(138, now + 0.24);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
    return;
  }

  if (kind === 'owl') {
    // Soft low double hoot/bell
    [392, 493.88].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.14);
      gain.gain.setValueAtTime(0.0001, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.055, now + i * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.48);
    });
    return;
  }

  // 'quill' — very soft high scratch burst
  const bufferSize = Math.floor(ctx.sampleRate * 0.06);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.setValueAtTime(2400, now);
  band.Q.setValueAtTime(1.8, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.03, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
  noise.connect(band);
  band.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}

export type PackSfxKind =
  | 'unseal'
  | 'frog_awake'
  | 'frog_hop'
  | 'card_slide'
  | 'reveal_common'
  | 'reveal_uncommon'
  | 'reveal_rare'
  | 'reveal_ultra_rare';

/**
 * Zero-asset Web Audio Foley synthesizer for the Honeydukes Chocolate Frog box opening.
 * Always obeys the navbar's opt-in soundEnabled preference.
 */
export function playPackSfx(enabled: boolean, kind: PackSfxKind) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  if (kind === 'unseal') {
    // 1. Crisp brittle wax-seal crack transient
    const crack = ctx.createOscillator();
    const crackGain = ctx.createGain();
    crack.type = 'triangle';
    crack.frequency.setValueAtTime(520, now);
    crack.frequency.exponentialRampToValueAtTime(110, now + 0.055);
    crackGain.gain.setValueAtTime(0.0001, now);
    crackGain.gain.exponentialRampToValueAtTime(0.11, now + 0.006);
    crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    crack.connect(crackGain);
    crackGain.connect(ctx.destination);
    crack.start(now);
    crack.stop(now + 0.065);

    // 2. Textured silk-ribbon & cardstock tear noise
    const tearLen = Math.floor(ctx.sampleRate * 0.22);
    const tearBuf = ctx.createBuffer(1, tearLen, ctx.sampleRate);
    const ch = tearBuf.getChannelData(0);
    for (let i = 0; i < tearLen; i++) {
      const env = Math.pow(Math.sin((i / tearLen) * Math.PI), 0.7);
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const tear = ctx.createBufferSource();
    tear.buffer = tearBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650, now + 0.02);
    bp.frequency.exponentialRampToValueAtTime(3600, now + 0.22);
    bp.Q.setValueAtTime(1.1, now + 0.02);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0.0001, now + 0.02);
    tg.gain.exponentialRampToValueAtTime(0.07, now + 0.05);
    tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    tear.connect(bp);
    bp.connect(tg);
    tg.connect(ctx.destination);
    tear.start(now + 0.02);

    // 3. Hollow velvet-box lid hinge resonance + gentle magical air shimmer
    const pop = ctx.createOscillator();
    const pg = ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(155, now + 0.14);
    pop.frequency.exponentialRampToValueAtTime(84, now + 0.34);
    pg.gain.setValueAtTime(0.0001, now + 0.14);
    pg.gain.exponentialRampToValueAtTime(0.095, now + 0.16);
    pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    pop.connect(pg);
    pg.connect(ctx.destination);
    pop.start(now + 0.14);
    pop.stop(now + 0.38);

    [880, 1174.66, 1318.51].forEach((f, idx) => {
      const shimmer = ctx.createOscillator();
      const sg = ctx.createGain();
      const t = now + 0.22 + idx * 0.06;
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(f, t);
      sg.gain.setValueAtTime(0.0001, t);
      sg.gain.exponentialRampToValueAtTime(0.024, t + 0.03);
      sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      shimmer.connect(sg);
      sg.connect(ctx.destination);
      shimmer.start(t);
      shimmer.stop(t + 0.48);
    });
    return;
  }

  if (kind === 'frog_awake') {
    // Subtle gold foil crinkle + sleepy double throat croak
    [132, 148].forEach((base, i) => {
      const t = now + i * 0.14;
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 1.32, t + 0.09);
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(520, t);
      flt.Q.setValueAtTime(3.2, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.045, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      osc.connect(flt);
      flt.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.12);
    });
    return;
  }

  if (kind === 'frog_hop') {
    // Beat 1 (t=0): First spring out of foil onto table rim
    const hop1 = ctx.createOscillator();
    const g1 = ctx.createGain();
    hop1.type = 'triangle';
    hop1.frequency.setValueAtTime(145, now);
    hop1.frequency.exponentialRampToValueAtTime(310, now + 0.14);
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.exponentialRampToValueAtTime(0.085, now + 0.02);
    g1.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    hop1.connect(g1);
    g1.connect(ctx.destination);
    hop1.start(now);
    hop1.stop(now + 0.24);

    // Beat 2 (t=0.46s): Soft velvet table thud + resonant ribbit + window launch whoosh
    const thud = ctx.createOscillator();
    const tg = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(125, now + 0.46);
    thud.frequency.exponentialRampToValueAtTime(62, now + 0.58);
    tg.gain.setValueAtTime(0.0001, now + 0.46);
    tg.gain.exponentialRampToValueAtTime(0.1, now + 0.475);
    tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    thud.connect(tg);
    tg.connect(ctx.destination);
    thud.start(now + 0.46);
    thud.stop(now + 0.62);

    const leap = ctx.createOscillator();
    const lg = ctx.createGain();
    leap.type = 'triangle';
    leap.frequency.setValueAtTime(165, now + 0.64);
    leap.frequency.exponentialRampToValueAtTime(460, now + 0.88);
    lg.gain.setValueAtTime(0.0001, now + 0.64);
    lg.gain.exponentialRampToValueAtTime(0.08, now + 0.67);
    lg.gain.exponentialRampToValueAtTime(0.0001, now + 1.02);
    leap.connect(lg);
    lg.connect(ctx.destination);
    leap.start(now + 0.64);
    leap.stop(now + 1.05);
    return;
  }

  if (kind === 'card_slide') {
    // Silky heavy-cardstock whisper + warm rising harmonic swell
    const len = Math.floor(ctx.sampleRate * 0.28);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(1200, now);
    flt.frequency.exponentialRampToValueAtTime(2200, now + 0.28);
    flt.Q.setValueAtTime(1.5, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.036, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    src.connect(flt);
    flt.connect(g);
    g.connect(ctx.destination);
    src.start(now);

    const swell = ctx.createOscillator();
    const sg = ctx.createGain();
    swell.type = 'sine';
    swell.frequency.setValueAtTime(329.63, now + 0.05);
    swell.frequency.exponentialRampToValueAtTime(440, now + 0.42);
    sg.gain.setValueAtTime(0.0001, now + 0.05);
    sg.gain.exponentialRampToValueAtTime(0.035, now + 0.22);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    swell.connect(sg);
    sg.connect(ctx.destination);
    swell.start(now + 0.05);
    swell.stop(now + 0.52);
    return;
  }

  const playArp = (freqs: number[], step: number, peak: number, dur: number, type: OscillatorType) => {
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      const t = now + i * step;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(peak, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.04);
    });
  };

  if (kind === 'reveal_common') {
    playArp([392.0, 493.88, 587.33, 783.99], 0.06, 0.055, 0.65, 'triangle');
  } else if (kind === 'reveal_uncommon') {
    playArp([440.0, 554.37, 659.25, 880.0, 1108.73], 0.052, 0.062, 0.78, 'triangle');
  } else if (kind === 'reveal_rare') {
    playArp([523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98], 0.046, 0.07, 0.95, 'sine');
  } else {
    // 'reveal_ultra_rare' — warm bass pedal + grand golden fanfare + crystalline overtones
    playArp([196.0, 392.0, 493.88, 587.33, 783.99, 987.77, 1567.98], 0.052, 0.078, 1.3, 'triangle');
    playArp([1174.66, 1567.98, 1975.53, 2349.32], 0.058, 0.036, 1.15, 'sine');
  }
}
