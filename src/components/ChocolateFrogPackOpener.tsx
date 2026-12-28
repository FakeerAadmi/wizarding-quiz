'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  RARITY_META,
  type CardRarity,
  type ChocolateFrogCard,
} from '@/data/chocolateFrogCards';
import { useWizarding } from '@/context/WizardingContext';
import { ChocolateFrogCardView } from '@/components/ChocolateFrogCard';
import {
  getPullQuip,
  recordCardPull,
  rollChocolateFrogCard,
  type FrogCollectionState,
} from '@/lib/frogPack';
import { playPackSfx } from '@/lib/soundscape';
import { PackageOpen, Sparkles, Volume2, VolumeX, X } from 'lucide-react';

type PackStage = 'sealed' | 'unsealing' | 'frog_hop' | 'card_waiting' | 'revealed';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  rotation: number;
  vRot: number;
  star: boolean;
}

const TIER_SPARK_COLORS: Record<CardRarity, string[]> = {
  common: ['#F6DF96', '#D9B066', '#FFF3C8', '#A6761C'],
  uncommon: ['#52CC94', '#A8F0CE', '#FFF3C8', '#228058'],
  rare: ['#6DAEFF', '#DFB6FF', '#F8C2D6', '#FFF9E0'],
  ultra_rare: ['#FF7EA8', '#FFD45A', '#6CF0C2', '#72C4FF', '#C78EFF', '#FFFFFF'],
};

const TIER_AURA_BG: Record<CardRarity, string> = {
  common:
    'radial-gradient(circle, rgba(231, 194, 102, 0.52) 0%, rgba(166, 118, 28, 0.16) 46%, transparent 72%)',
  uncommon:
    'radial-gradient(circle, rgba(82, 204, 148, 0.58) 0%, rgba(34, 128, 88, 0.2) 48%, transparent 72%)',
  rare:
    'radial-gradient(circle, rgba(109, 174, 255, 0.62) 0%, rgba(214, 162, 255, 0.28) 44%, transparent 72%)',
  ultra_rare:
    'conic-gradient(from 0deg, rgba(255,126,168,0.6), rgba(255,212,90,0.62), rgba(108,240,194,0.6), rgba(114,196,255,0.62), rgba(199,142,255,0.6), rgba(255,126,168,0.6))',
};

function pentagonPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 5; i++) {
    const a = (-90 + i * 72) * (Math.PI / 180);
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

function pentagonPath(cx: number, cy: number, r: number): string {
  return `M ${pentagonPoints(cx, cy, r).split(' ').join(' L ')} Z`;
}

function starPath(cx: number, cy: number, outerR: number, innerR: number, pts: number): string {
  const coords: string[] = [];
  for (let i = 0; i < pts * 2; i++) {
    const rad = i % 2 === 0 ? outerR : innerR;
    const a = (-90 + (i * 180) / pts) * (Math.PI / 180);
    coords.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return `M ${coords.join(' L ')} Z`;
}

interface ChocolateFrogPackOpenerProps {
  open: boolean;
  onClose: () => void;
  readyCards: ChocolateFrogCard[];
  collection: FrogCollectionState;
  onCollectionChange: (next: FrogCollectionState) => void;
  onInspectCard: (cardId: string) => void;
}

export function ChocolateFrogPackOpener({
  open,
  onClose,
  readyCards,
  collection,
  onCollectionChange,
  onInspectCard,
}: ChocolateFrogPackOpenerProps) {
  const { soundEnabled, toggleSound } = useWizarding();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);

  const [stage, setStage] = useState<PackStage>('sealed');
  const [pulledCard, setPulledCard] = useState<ChocolateFrogCard | null>(null);
  const [pullMeta, setPullMeta] = useState<{ isNew: boolean; ownedCount: number } | null>(null);
  const [tilt, setTilt] = useState({ px: 0.5, py: 0.45, active: false });
  const [tearProgress, setTearProgress] = useState(0);
  const dragStartRef = useRef<number | null>(null);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const resetPack = useCallback(() => {
    clearTimers();
    setStage('sealed');
    setPulledCard(null);
    setPullMeta(null);
    setTearProgress(0);
    dragStartRef.current = null;
    setTilt({ px: 0.5, py: 0.45, active: false });
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) {
        resetPack();
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, resetPack]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => {
      clearTimers();
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);

    // Safari fallback for closedby="any" light-dismiss
    let cleanupFallback: (() => void) | undefined;
    if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e) && dialog.open) dialog.close();
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      cleanupFallback?.();
    };
  }, [onClose]);

  useEffect(() => {
    return () => {
      clearTimers();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const spawnBurst = useCallback((colors: string[], count: number, power = 1) => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth || 720;
    const h = canvas.clientHeight || 520;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ox = w * 0.5;
    const oy = h * 0.48;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (1.6 + Math.random() * 5.8) * power;
      particlesRef.current.push({
        x: ox + (Math.random() - 0.5) * 40,
        y: oy + (Math.random() - 0.5) * 32,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.6,
        size: 3 + Math.random() * 5.5,
        alpha: 1,
        decay: 0.011 + Math.random() * 0.014,
        color: colors[i % colors.length],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.16,
        star: i % 2 === 0,
      });
    }

    const tick = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const next: Particle[] = [];

      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.085;
        p.rotation += p.vRot;
        p.alpha -= p.decay;
        if (p.alpha <= 0) continue;
        next.push(p);

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.star) {
          ctx.beginPath();
          for (let k = 0; k < 8; k++) {
            const rad = k % 2 === 0 ? p.size * 1.45 : p.size * 0.42;
            const a = (k * Math.PI) / 4;
            if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
            else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
          }
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      particlesRef.current = next;
      if (next.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(tick);
    }
  }, []);

  const triggerUnseal = useCallback(() => {
    if (stage !== 'sealed' || readyCards.length === 0) return;

    const card = rollChocolateFrogCard(readyCards);
    setPulledCard(card);
    setTearProgress(100);
    setTilt({ px: 0.5, py: 0.45, active: false });

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    playPackSfx(soundEnabled, 'unseal');
    spawnBurst(['#F5DC8E', '#D9B066', '#9E1F28', '#FFF2C2'], 28, 0.9);

    if (reduced) {
      setStage('card_waiting');
      return;
    }

    setStage('unsealing');
    const t1 = window.setTimeout(() => {
      setStage('frog_hop');
      playPackSfx(soundEnabled, 'frog_hop');
      const t2 = window.setTimeout(() => {
        setStage('card_waiting');
      }, 880);
      timersRef.current.push(t2);
    }, 640);
    timersRef.current.push(t1);
  }, [readyCards, soundEnabled, spawnBurst, stage]);

  const triggerReveal = useCallback(() => {
    if (stage !== 'card_waiting' || !pulledCard) return;
    const saved = recordCardPull(pulledCard.id);
    setPullMeta({ isNew: saved.isNew, ownedCount: saved.ownedCount });
    onCollectionChange(saved.nextState);
    setStage('revealed');

    const sfxMap = {
      common: 'reveal_common',
      uncommon: 'reveal_uncommon',
      rare: 'reveal_rare',
      ultra_rare: 'reveal_ultra_rare',
    } as const;
    playPackSfx(soundEnabled, sfxMap[pulledCard.rarity]);
    const burstCount =
      pulledCard.rarity === 'ultra_rare'
        ? 84
        : pulledCard.rarity === 'rare'
          ? 56
          : pulledCard.rarity === 'uncommon'
            ? 38
            : 22;
    spawnBurst(
      TIER_SPARK_COLORS[pulledCard.rarity],
      burstCount,
      pulledCard.rarity === 'ultra_rare' ? 1.3 : 1
    );
  }, [onCollectionChange, pulledCard, soundEnabled, spawnBurst, stage]);

  // Pointer drag-to-tear across the crimson-gold wax seal
  const handleSealDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (stage !== 'sealed') return;
    dragStartRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const handleSealMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (dragStartRef.current === null || stage !== 'sealed') return;
    const dist = Math.abs(e.clientX - dragStartRef.current);
    const pct = Math.min(100, (dist / 130) * 100);
    setTearProgress(pct);
    if (pct >= 58) {
      dragStartRef.current = null;
      triggerUnseal();
    }
  };
  const handleSealUp = () => {
    if (stage !== 'sealed') return;
    if (dragStartRef.current !== null && tearProgress < 58) {
      // Single click / short tap also cleanly unseals the box
      dragStartRef.current = null;
      triggerUnseal();
    }
  };

  const uniqueOwnedCount = useMemo(
    () => readyCards.filter((c) => (collection.counts[c.id] ?? 0) > 0).length,
    [collection.counts, readyCards]
  );

  const boxOuterPath = useMemo(() => pentagonPath(250, 260, 224), []);
  const boxInnerPath = useMemo(() => pentagonPath(250, 260, 198), []);
  const boxRulePath = useMemo(() => pentagonPath(250, 260, 211), []);

  const hoverRx = tilt.active ? (0.5 - tilt.py) * 14 : 0;
  const hoverRy = tilt.active ? (tilt.px - 0.5) * 14 : 0;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="honeydukes-pack-title"
      className="cf-pack-dialog"
    >
      <div className="relative p-5 sm:p-8 min-h-[560px] flex flex-col">
        {/* Live 60fps stardust particle canvas */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full z-20"
        />

        {/* Theater Header */}
        <div className="relative z-30 flex items-center justify-between gap-4 border-b border-[#E7C266]/20 pb-3.5">
          <div>
            <p className="font-sans text-[10px] tracking-[0.22em] uppercase text-[#E7C266]/85">
              Honeydukes · Hogsmeade Confectionery
            </p>
            <h1
              id="honeydukes-pack-title"
              className="font-display text-xl sm:text-2xl font-semibold text-[#F4ECDC] leading-tight"
            >
              Chocolate Frog Box
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              title={soundEnabled ? 'Sound on' : 'Sound muted'}
              className="h-9 w-9 rounded-full border border-[#F4ECDC]/18 text-[#F4ECDC]/78 hover:border-[#E7C266] hover:text-[#E7C266] inline-flex items-center justify-center cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close Chocolate Frog Box"
              className="h-9 w-9 rounded-full border border-[#F4ECDC]/18 text-[#F4ECDC]/78 hover:border-[#E7C266] hover:text-[#E7C266] inline-flex items-center justify-center cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Center Unboxing Stage */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center py-6">
          {stage !== 'revealed' && (
            <div className="flex flex-col items-center gap-6 w-full">
              <div
                className="relative w-full max-w-[390px] aspect-square flex items-center justify-center"
                onPointerMove={(e) => {
                  if (stage !== 'sealed') return;
                  const r = e.currentTarget.getBoundingClientRect();
                  setTilt({
                    px: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
                    py: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
                    active: true,
                  });
                }}
                onPointerLeave={() => setTilt({ px: 0.5, py: 0.45, active: false })}
              >
                {/* Warm radial table spotlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-full blur-2xl"
                  style={{
                    background:
                      stage === 'card_waiting' && pulledCard
                        ? TIER_AURA_BG[pulledCard.rarity]
                        : 'radial-gradient(circle, rgba(231,194,102,0.22) 0%, transparent 72%)',
                  }}
                />

                {/* Base Extruded Gold-Foil Velvet Tray (visible behind hinging lid) */}
                <div className="relative h-full w-full flex items-center justify-center">
                  <svg
                    viewBox="0 0 500 500"
                    className={`absolute inset-0 h-full w-full ${
                      stage === 'card_waiting' ? 'opacity-25 scale-95 transition-all duration-500' : 'opacity-100'
                    }`}
                    style={{
                      filter: 'drop-shadow(0 30px 44px rgba(0, 0, 0, 0.72))',
                      transform:
                        stage === 'sealed'
                          ? `perspective(1200px) rotateX(${hoverRx.toFixed(2)}deg) rotateY(${hoverRy.toFixed(2)}deg)`
                          : undefined,
                      transition: tilt.active ? 'transform 80ms ease-out' : 'transform 380ms ease',
                    }}
                    role="img"
                    aria-label="Open Honeydukes Chocolate Frog velvet tray"
                  >
                    <defs>
                      <linearGradient id="hd-gold-rim" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FFF1C2" />
                        <stop offset="45%" stopColor="#D7AE4C" />
                        <stop offset="100%" stopColor="#8A6118" />
                      </linearGradient>
                      <radialGradient id="hd-tray-velvet" cx="50%" cy="42%" r="65%">
                        <stop offset="0%" stopColor="#3B245C" />
                        <stop offset="68%" stopColor="#1D1233" />
                        <stop offset="100%" stopColor="#0E081B" />
                      </radialGradient>
                    </defs>
                    {/* Extruded lower bevel shadow edge */}
                    <path d={pentagonPath(250, 274, 224)} fill="#150E2A" stroke="#5E4012" strokeWidth="2" />
                    <path d={boxOuterPath} fill="#2A1B56" stroke="url(#hd-gold-rim)" strokeWidth="4" />
                    <path d={boxInnerPath} fill="url(#hd-tray-velvet)" stroke="url(#hd-gold-rim)" strokeWidth="2" />
                    <path d={boxRulePath} fill="none" stroke="rgba(255,241,194,0.3)" strokeDasharray="4 7" strokeWidth="1.5" />

                    {/* Sculpted Foil Blister Recess */}
                    <ellipse cx="250" cy="278" rx="108" ry="86" fill="#130B24" stroke="rgba(231,194,102,0.28)" strokeWidth="1.5" />
                  </svg>

                  {/* Sculpted Glossy Chocolate Frog (hops cleanly along parabolic arc!) */}
                  {(stage === 'unsealing' || stage === 'frog_hop') && (
                    <div
                      className={`absolute z-10 w-44 h-44 pointer-events-none ${
                        stage === 'frog_hop' ? 'cf-frog-hop' : ''
                      }`}
                    >
                      <svg viewBox="0 0 180 180" className="h-full w-full drop-shadow-[0_14px_20px_rgba(0,0,0,0.68)]" aria-hidden="true">
                        <defs>
                          <radialGradient id="choc-body" cx="38%" cy="30%" r="70%">
                            <stop offset="0%" stopColor="#7C4B32" />
                            <stop offset="48%" stopColor="#4A2717" />
                            <stop offset="100%" stopColor="#26120B" />
                          </radialGradient>
                          <linearGradient id="choc-gloss" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#C8916A" stopOpacity="0.58" />
                            <stop offset="50%" stopColor="#7A4830" stopOpacity="0.1" />
                            <stop offset="100%" stopColor="#1B0B06" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        {/* Hind crouched legs */}
                        <path d="M 60,108 C 28,118 16,138 30,154 C 42,166 56,154 48,140 C 42,130 56,124 72,118 Z" fill="url(#choc-body)" stroke="#1D0E08" strokeWidth="2" />
                        <path d="M 120,108 C 152,118 164,138 150,154 C 138,166 124,154 132,140 C 138,130 124,124 108,118 Z" fill="url(#choc-body)" stroke="#1D0E08" strokeWidth="2" />
                        {/* Front webbed toes */}
                        <path d="M 62,72 C 42,58 26,62 22,74 C 20,82 32,84 40,78 C 48,74 56,78 62,86 Z" fill="url(#choc-body)" stroke="#1D0E08" strokeWidth="2" />
                        <path d="M 118,72 C 138,58 154,62 158,74 C 160,82 148,84 140,78 C 132,74 124,78 118,86 Z" fill="url(#choc-body)" stroke="#1D0E08" strokeWidth="2" />
                        {/* Main sculpted body */}
                        <path d="M 90,28 C 118,28 134,54 130,90 C 126,122 112,142 90,144 C 68,142 54,122 50,90 C 46,54 62,28 90,28 Z" fill="url(#choc-body)" stroke="#1D0E08" strokeWidth="2.5" />
                        {/* Dorsal sheen ridge */}
                        <path d="M 90,40 C 106,56 106,104 90,126 C 74,104 74,56 90,40 Z" fill="url(#choc-gloss)" />
                        {/* Raised glistening eyes */}
                        <circle cx="72" cy="48" r="8" fill="#3B1E11" stroke="#180A05" strokeWidth="1.5" />
                        <circle cx="108" cy="48" r="8" fill="#3B1E11" stroke="#180A05" strokeWidth="1.5" />
                        <circle cx="69" cy="45" r="2.8" fill="#E6BE98" opacity="0.72" />
                        <circle cx="105" cy="45" r="2.8" fill="#E6BE98" opacity="0.72" />
                      </svg>
                    </div>
                  )}

                  {/* Stage 1 & 2: Ornate Hinged Pentagonal Honeydukes Box Lid */}
                  {(stage === 'sealed' || stage === 'unsealing') && (
                    <div
                      className={`absolute inset-0 z-20 ${
                        stage === 'unsealing' ? 'cf-box-lid-open pointer-events-none' : ''
                      }`}
                      style={
                        stage === 'sealed'
                          ? {
                              transform: `perspective(1200px) rotateX(${hoverRx.toFixed(2)}deg) rotateY(${hoverRy.toFixed(2)}deg)`,
                              transition: tilt.active ? 'transform 80ms ease-out' : 'transform 380ms ease',
                            }
                          : undefined
                      }
                    >
                      <svg
                        viewBox="0 0 500 500"
                        className="h-full w-full"
                        role="img"
                        aria-label="Sealed pentagonal Honeydukes Chocolate Frog box lid"
                      >
                        <defs>
                          <radialGradient id="lid-indigo" cx="50%" cy="35%" r="72%">
                            <stop offset="0%" stopColor="#583BA8" />
                            <stop offset="56%" stopColor="#2F1E66" />
                            <stop offset="100%" stopColor="#160E38" />
                          </radialGradient>
                          <linearGradient id="lid-foil" x1={`${(tilt.px * 40).toFixed(0)}%`} y1="0%" x2={`${(60 + tilt.px * 40).toFixed(0)}%`} y2="100%">
                            <stop offset="0%" stopColor="#F5DC8E" />
                            <stop offset="35%" stopColor="#FFF6D2" />
                            <stop offset="68%" stopColor="#C99934" />
                            <stop offset="100%" stopColor="#E6C166" />
                          </linearGradient>
                          <clipPath id="lid-clip">
                            <path d={boxOuterPath} />
                          </clipPath>
                        </defs>

                        <g clipPath="url(#lid-clip)">
                          <path d={boxOuterPath} fill="url(#lid-indigo)" />
                          {/* Radiating foil sunburst */}
                          {Array.from({ length: 24 }).map((_, i) => {
                            const a = (i / 24) * Math.PI * 2;
                            return (
                              <line
                                key={i}
                                x1="250"
                                y1="258"
                                x2={(250 + Math.cos(a) * 240).toFixed(1)}
                                y2={(258 + Math.sin(a) * 240).toFixed(1)}
                                stroke="#E7C266"
                                strokeWidth={i % 2 === 0 ? '1' : '0.5'}
                                opacity="0.16"
                              />
                            );
                          })}

                          {/* Concentric embossed borders */}
                          <path d={pentagonPath(250, 260, 219)} fill="none" stroke="url(#lid-foil)" strokeWidth="4.5" />
                          <path d={boxRulePath} fill="none" stroke="url(#lid-foil)" strokeWidth="1.6" strokeDasharray="3 6" />
                          <path d={boxInnerPath} fill="none" stroke="url(#lid-foil)" strokeWidth="2.4" />

                          {/* Gold foil stars */}
                          {[
                            [250, 96, 11],
                            [134, 194, 8.5],
                            [366, 194, 8.5],
                            [146, 360, 7.5],
                            [354, 360, 7.5],
                          ].map(([sx, sy, sr], idx) => (
                            <path key={idx} d={starPath(sx, sy, sr, sr * 0.4, 5)} fill="url(#lid-foil)" />
                          ))}

                          {/* Embossed Honeydukes frog emblem */}
                          <g transform="translate(250,248)">
                            <circle cx="0" cy="0" r="68" fill="#1F1347" stroke="url(#lid-foil)" strokeWidth="3" />
                            <circle cx="0" cy="0" r="59" fill="none" stroke="rgba(255,241,194,0.4)" strokeDasharray="2 5" strokeWidth="1.2" />
                            {/* Gold leaping frog */}
                            <path d="M -18,12 C -34,18 -40,28 -32,38 C -25,46 -18,38 -24,30 C -26,24 -20,20 -10,16 Z" fill="url(#lid-foil)" />
                            <path d="M 18,12 C 34,18 40,28 32,38 C 25,46 18,38 24,30 C 26,24 20,20 10,16 Z" fill="url(#lid-foil)" />
                            <path d="M -17,-10 C -29,-21 -39,-20 -42,-11 C -43,-7 -36,-6 -31,-10 C -27,-13 -22,-10 -16,-3 Z" fill="url(#lid-foil)" />
                            <path d="M 17,-10 C 29,-21 39,-20 42,-11 C 43,-7 36,-6 31,-10 C 27,-13 22,-10 16,-3 Z" fill="url(#lid-foil)" />
                            <path d="M 0,-36 C 14,-36 22,-22 20,-4 C 18,12 11,22 0,24 C -11,22 -18,12 -20,-4 C -22,-22 -14,-36 0,-36 Z" fill="url(#lid-foil)" />
                            <circle cx="-8" cy="-22" r="3" fill="#2A1B56" />
                            <circle cx="8" cy="-22" r="3" fill="#2A1B56" />
                          </g>

                          {/* Box typography */}
                          <text
                            x="250"
                            y="152"
                            textAnchor="middle"
                            fill="url(#lid-foil)"
                            fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                            fontSize="20"
                            fontWeight="700"
                            letterSpacing="5"
                          >
                            HONEYDUKES
                          </text>
                          <text
                            x="250"
                            y="346"
                            textAnchor="middle"
                            fill="#FFF1C2"
                            fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                            fontSize="23"
                            fontWeight="700"
                            letterSpacing="2.8"
                          >
                            CHOCOLATE FROG
                          </text>
                          <text
                            x="250"
                            y="369"
                            textAnchor="middle"
                            fill="#D9BC73"
                            fontFamily="Cormorant Garamond, Georgia, serif"
                            fontSize="12.5"
                            fontStyle="italic"
                            letterSpacing="1.4"
                          >
                            70% Finest Croakoa
                          </text>

                          {/* Moving specular gold gloss sheen */}
                          <rect
                            x="0"
                            y="0"
                            width="500"
                            height="500"
                            fill="url(#lid-foil)"
                            opacity={tilt.active ? '0.16' : '0.06'}
                            style={{ mixBlendMode: 'screen' }}
                          />
                        </g>
                      </svg>
                    </div>
                  )}

                  {/* Stage 4: Glowing Face-Down Pentagonal Mystery Card */}
                  {stage === 'card_waiting' && pulledCard && (
                    <button
                      type="button"
                      onClick={triggerReveal}
                      aria-label="Flip glowing mystery card to reveal character"
                      className="cf-card-rise absolute inset-0 z-30 m-auto h-[350px] w-[350px] sm:h-[385px] sm:w-[385px] flex items-center justify-center cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#E7C266] rounded-full"
                    >
                      <div
                        aria-hidden="true"
                        className="cf-aura-pulse absolute inset-2 rounded-full blur-2xl"
                        style={{ background: TIER_AURA_BG[pulledCard.rarity] }}
                      />
                      <svg
                        viewBox="0 0 500 500"
                        className="relative h-full w-full drop-shadow-[0_26px_44px_rgba(0,0,0,0.78)] transition-transform duration-200 group-hover:scale-[1.03]"
                      >
                        <defs>
                          <radialGradient id="myst-bg" cx="50%" cy="40%" r="70%">
                            <stop offset="0%" stopColor="#4A3292" />
                            <stop offset="100%" stopColor="#160D38" />
                          </radialGradient>
                          <linearGradient id="myst-gold" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#FFF1C2" />
                            <stop offset="50%" stopColor="#E0B654" />
                            <stop offset="100%" stopColor="#9C711E" />
                          </linearGradient>
                        </defs>
                        <path d={pentagonPath(250, 260, 218)} fill="url(#myst-bg)" stroke="url(#myst-gold)" strokeWidth="6" />
                        <path d={pentagonPath(250, 260, 198)} fill="none" stroke="url(#myst-gold)" strokeWidth="2" strokeDasharray="3 6" />
                        <circle cx="250" cy="252" r="76" fill="#1B1142" stroke="url(#myst-gold)" strokeWidth="3" />
                        <path d={starPath(250, 252, 46, 16, 4)} fill="url(#myst-gold)" />
                        <text
                          x="250"
                          y="376"
                          textAnchor="middle"
                          fill="#FFF1C2"
                          fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                          fontSize="16"
                          fontWeight="700"
                          letterSpacing="4"
                        >
                          HONEYDUKES
                        </text>
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {/* Interactive Seal & Concise stage instruction cleanly beneath box */}
              <div className="text-center space-y-3">
                {(stage === 'sealed' || stage === 'unsealing') && (
                  <div className="flex flex-col items-center gap-2.5">
                    <button
                      type="button"
                      onPointerDown={handleSealDown}
                      onPointerMove={handleSealMove}
                      onPointerUp={handleSealUp}
                      onClick={() => triggerUnseal()}
                      aria-label="Tear wax seal to open Chocolate Frog box"
                      className={`inline-flex items-center gap-2 rounded-full border border-[#FFE48F]/70 bg-gradient-to-b from-[#B32835] to-[#74131D] px-6 py-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.62)] hover:brightness-110 active:scale-95 cursor-grab active:cursor-grabbing ${
                        stage === 'unsealing' ? 'cf-seal-snap' : ''
                      }`}
                      style={
                        tearProgress > 0 && stage === 'sealed'
                          ? {
                              transform: `scale(${(1 + tearProgress * 0.0022).toFixed(3)})`,
                            }
                          : undefined
                      }
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#FFE8A3]" aria-hidden="true" />
                      <span className="font-display text-xs tracking-[0.18em] uppercase text-[#FFF1C2] font-semibold whitespace-nowrap">
                        {tearProgress > 12
                          ? `Breaking Seal ${Math.round(tearProgress)}%`
                          : 'Break Seal to Open'}
                      </span>
                    </button>
                    <p className="font-serif italic text-lg text-[#F4ECDC]/80">
                      {stage === 'sealed'
                        ? 'Click or drag across the crimson seal — watch out for the frog!'
                        : 'Breaking the wax seal…'}
                    </p>
                  </div>
                )}
                {stage === 'frog_hop' && (
                  <p className="font-serif italic text-lg text-[#E7C266]">
                    Hop! It’s only got one good jump in it…
                  </p>
                )}
                {stage === 'card_waiting' && pulledCard && (
                  <div className="space-y-3">
                    <p
                      className="font-sans text-xs tracking-[0.2em] uppercase font-semibold inline-flex items-center gap-2"
                      style={{ color: RARITY_META[pulledCard.rarity].color }}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: RARITY_META[pulledCard.rarity].dotColor }}
                        aria-hidden="true"
                      />
                      A Card Awaits Inside
                    </p>
                    <div>
                      <button
                        type="button"
                        onClick={triggerReveal}
                        className="btn-crimson rounded-full px-6 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Sparkles className="h-4 w-4" />
                        Flip &amp; Reveal Card
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Stage 5: Full Card Reveal + Collection Feedback */}
          {stage === 'revealed' && pulledCard && pullMeta && (
            <div className="cf-pack-reveal-in grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full">
              <div className="lg:col-span-7 flex justify-center">
                <div className="w-full max-w-[390px]">
                  <ChocolateFrogCardView key={`pack-${pulledCard.id}-${collection.boxesOpened}`} card={pulledCard} />
                </div>
              </div>

              <div className="lg:col-span-5 space-y-5 text-center lg:text-left">
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                  <span
                    className={`rounded-full px-3 py-1 font-sans text-[11px] tracking-[0.16em] uppercase font-semibold border ${
                      pullMeta.isNew
                        ? 'border-[#E7C266] bg-[#E7C266]/16 text-[#FFF1C2]'
                        : 'border-[#F4ECDC]/22 bg-[#F4ECDC]/8 text-[#F4ECDC]/82'
                    }`}
                  >
                    {pullMeta.isNew ? 'New Discovery' : `Owned ×${pullMeta.ownedCount}`}
                  </span>
                  <span
                    className="inline-flex items-center gap-1.5 font-sans text-xs tracking-[0.16em] uppercase font-semibold"
                    style={{ color: RARITY_META[pulledCard.rarity].color }}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: RARITY_META[pulledCard.rarity].dotColor }}
                      aria-hidden="true"
                    />
                    {RARITY_META[pulledCard.rarity].label}
                  </span>
                </div>

                <div>
                  <p className="font-sans text-xs tracking-[0.18em] uppercase text-[#F4ECDC]/56">
                    Card #{pulledCard.cardNumber}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F4ECDC] leading-tight mt-1">
                    {pulledCard.name}
                  </h2>
                  <p className="font-serif italic text-lg text-[#F4ECDC]/78 mt-1">
                    {pulledCard.title}
                  </p>
                </div>

                <p className="font-serif italic text-base leading-relaxed text-[#E7C266]/92 border-l-2 border-[#E7C266]/45 pl-3.5 text-left">
                  {getPullQuip(pulledCard, pullMeta.ownedCount, pullMeta.isNew)}
                </p>

                <p className="font-sans text-xs text-[#F4ECDC]/62">
                  Collection progress: <strong className="text-[#F4ECDC]">{uniqueOwnedCount}</strong> / {readyCards.length} illustrated ·{' '}
                  <strong className="text-[#F4ECDC]">{collection.boxesOpened}</strong> box{collection.boxesOpened === 1 ? '' : 'es'} opened
                </p>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={resetPack}
                    className="btn-crimson rounded-full px-5 py-2.5 text-sm inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <PackageOpen className="h-4 w-4 shrink-0" />
                    Open Another Box
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const id = pulledCard.id;
                      dialogRef.current?.close();
                      onInspectCard(id);
                    }}
                    className="rounded-full border border-[#E7C266]/40 px-4 py-2.5 font-sans text-sm text-[#F4ECDC] hover:border-[#E7C266] whitespace-nowrap cursor-pointer"
                  >
                    View in Catalogue
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
