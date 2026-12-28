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
  | 'frog_hop'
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
    // Crisp wax-ribbon tear burst + hollow cardboard lid pop
    const tearLen = Math.floor(ctx.sampleRate * 0.14);
    const tearBuf = ctx.createBuffer(1, tearLen, ctx.sampleRate);
    const ch = tearBuf.getChannelData(0);
    for (let i = 0; i < tearLen; i++) {
      const env = Math.sin((i / tearLen) * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const tear = ctx.createBufferSource();
    tear.buffer = tearBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1900, now);
    bp.frequency.exponentialRampToValueAtTime(3400, now + 0.14);
    bp.Q.setValueAtTime(1.2, now);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0.0001, now);
    tg.gain.exponentialRampToValueAtTime(0.065, now + 0.02);
    tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    tear.connect(bp);
    bp.connect(tg);
    tg.connect(ctx.destination);
    tear.start(now);

    const pop = ctx.createOscillator();
    const pg = ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(170, now + 0.09);
    pop.frequency.exponentialRampToValueAtTime(92, now + 0.21);
    pg.gain.setValueAtTime(0.0001, now + 0.09);
    pg.gain.exponentialRampToValueAtTime(0.09, now + 0.1);
    pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    pop.connect(pg);
    pg.connect(ctx.destination);
    pop.start(now + 0.09);
    pop.stop(now + 0.24);
    return;
  }

  if (kind === 'frog_hop') {
    // Playful upward resonant boing/croak + tiny muffled spring thump
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.28);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);

    const croak = ctx.createOscillator();
    const cg = ctx.createGain();
    croak.type = 'sine';
    croak.frequency.setValueAtTime(118, now + 0.04);
    croak.frequency.exponentialRampToValueAtTime(192, now + 0.13);
    cg.gain.setValueAtTime(0.0001, now + 0.04);
    cg.gain.exponentialRampToValueAtTime(0.04, now + 0.06);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    croak.connect(cg);
    cg.connect(ctx.destination);
    croak.start(now + 0.04);
    croak.stop(now + 0.2);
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
    playArp([392.0, 493.88, 587.33], 0.065, 0.055, 0.55, 'triangle');
  } else if (kind === 'reveal_uncommon') {
    playArp([440.0, 554.37, 659.25, 880.0], 0.055, 0.06, 0.65, 'triangle');
  } else if (kind === 'reveal_rare') {
    playArp([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.048, 0.068, 0.85, 'sine');
  } else {
    // 'reveal_ultra_rare' — grand golden fanfare + crystalline shimmer overtones
    playArp([392.0, 493.88, 587.33, 783.99, 987.77, 1567.98], 0.055, 0.075, 1.15, 'triangle');
    playArp([1174.66, 1567.98, 1975.53, 2349.32], 0.06, 0.032, 1.0, 'sine');
  }
}
