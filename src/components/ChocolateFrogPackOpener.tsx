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
import { FastForward, PackageOpen, Sparkles, Volume2, VolumeX, X } from 'lucide-react';

type PackStage =
  | 'sealed'
  | 'opening_show'
  | 'card_waiting'
  | 'flipping'
  | 'revealed';

interface Point {
  x: number;
  y: number;
}

type ParticleKind = 'spark' | 'foil' | 'wax' | 'vapour';

interface Particle {
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  rotation: number;
  vRot: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

const TIER_SPARK_COLORS: Record<CardRarity, string[]> = {
  common: ['#F6DF96', '#D9B066', '#FFF5D2', '#B58326'],
  uncommon: ['#52CC94', '#A8F0CE', '#FFF3C8', '#2A9D6B'],
  rare: ['#6DAEFF', '#DFB6FF', '#F8C2D6', '#FFF9E0'],
  ultra_rare: ['#FF7EA8', '#FFD45A', '#6CF0C2', '#72C4FF', '#C78EFF', '#FFFFFF'],
};

const TIER_RAY_COLOR: Record<CardRarity, string> = {
  common: 'rgba(231, 194, 102, 0.34)',
  uncommon: 'rgba(82, 204, 148, 0.42)',
  rare: 'rgba(116, 182, 255, 0.5)',
  ultra_rare: 'rgba(255, 214, 106, 0.58)',
};

const TIER_AURA_BG: Record<CardRarity, string> = {
  common:
    'radial-gradient(circle, rgba(231, 194, 102, 0.54) 0%, rgba(166, 118, 28, 0.18) 46%, transparent 72%)',
  uncommon:
    'radial-gradient(circle, rgba(82, 204, 148, 0.6) 0%, rgba(34, 128, 88, 0.22) 48%, transparent 72%)',
  rare:
    'radial-gradient(circle, rgba(109, 174, 255, 0.64) 0%, rgba(214, 162, 255, 0.3) 44%, transparent 72%)',
  ultra_rare:
    'conic-gradient(from 0deg, rgba(255,126,168,0.62), rgba(255,212,90,0.64), rgba(108,240,194,0.62), rgba(114,196,255,0.64), rgba(199,142,255,0.62), rgba(255,126,168,0.62))',
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const u = clamp01(t);
  return 1 - Math.pow(1 - u, 3);
}

function easeInOutQuad(t: number): number {
  const u = clamp01(t);
  return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
}

/** Underdamped spring curve (0 -> ~1.07 -> 0.985 -> 1). */
function springEase(t: number): number {
  const u = clamp01(t);
  if (u === 0 || u === 1) return u;
  return 1 - Math.exp(-6.2 * u) * Math.cos(10.5 * u);
}

function pentagonVerts(cx: number, cy: number, r: number): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i < 5; i++) {
    const a = (-90 + i * 72) * (Math.PI / 180);
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return pts;
}

function vertsToPath(pts: Point[]): string {
  return `M ${pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ')} Z`;
}

function pentagonPath(cx: number, cy: number, r: number): string {
  return vertsToPath(pentagonVerts(cx, cy, r));
}

function starPath(cx: number, cy: number, outerR: number, innerR: number, pts: number, rotDeg = -90): string {
  const coords: string[] = [];
  for (let i = 0; i < pts * 2; i++) {
    const rad = i % 2 === 0 ? outerR : innerR;
    const a = (rotDeg + (i * 180) / pts) * (Math.PI / 180);
    coords.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return `M ${coords.join(' L ')} Z`;
}

function buildPentagonLattice(cx: number, cy: number, radius: number, perEdge = 18) {
  const ring = pentagonVerts(cx, cy, radius);
  const diamonds: string[] = [];
  const beads: Point[] = [];
  for (let edge = 0; edge < 5; edge++) {
    const a = ring[edge];
    const b = ring[(edge + 1) % 5];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;
    for (let i = 1; i < perEdge; i++) {
      const t = i / perEdge;
      const px = a.x + dx * t;
      const py = a.y + dy * t;
      if (i % 2 === 1) {
        const ha = 4.2;
        const hc = 3.3;
        diamonds.push(
          `M ${(px - ux * ha).toFixed(1)},${(py - uy * ha).toFixed(1)} ` +
            `L ${(px + nx * hc).toFixed(1)},${(py + ny * hc).toFixed(1)} ` +
            `L ${(px + ux * ha).toFixed(1)},${(py + uy * ha).toFixed(1)} ` +
            `L ${(px - nx * hc).toFixed(1)},${(py - ny * hc).toFixed(1)} Z`
        );
      } else {
        beads.push({ x: px, y: py });
      }
    }
  }
  return { diamondsPath: diamonds.join(' '), beads, vertices: ring };
}

function buildGuilloche(cx: number, cy: number, baseR: number, rings = 5): string {
  const parts: string[] = [];
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const r1 = baseR * 0.34;
    const r2 = i % 2 === 0 ? baseR * 1.45 : baseR * 1.15;
    parts.push(
      `M ${(cx + r1 * Math.cos(a)).toFixed(1)},${(cy + r1 * Math.sin(a)).toFixed(1)} ` +
        `L ${(cx + r2 * Math.cos(a)).toFixed(1)},${(cy + r2 * Math.sin(a)).toFixed(1)}`
    );
  }
  for (let ring = 0; ring < rings; ring++) {
    const r = baseR * (0.68 + ring * 0.14);
    const phase = ring * 0.28;
    const pts: string[] = [];
    for (let s = 0; s <= 96; s++) {
      const t = (s / 96) * Math.PI * 2;
      const mod = 1 + 0.055 * Math.sin(14 * t + phase);
      pts.push(`${(cx + r * mod * Math.cos(t)).toFixed(1)},${(cy + r * mod * Math.sin(t)).toFixed(1)}`);
    }
    parts.push(`M ${pts.join(' L ')} Z`);
  }
  return parts.join(' ');
}

/**
 * Unmistakable anatomical crouching frog glyph: pointed-rounded snout, lateral eye domes,
 * slight neck waist, plump rounded frog back, separated folded hind thighs + shins + 3 webbed toes,
 * and bent elbows with 3 splayed frog fingers & toe-pads.
 */
function HeraldicFrogGlyph({
  fillUrl,
  strokeColor,
  eyeFill,
}: {
  fillUrl: string;
  strokeColor: string;
  eyeFill: string;
}) {
  const hindShinAndFoot =
    'M -30,14 C -42,19 -48,29 -43,36 L -51,43 C -53,45 -50,48 -47,46 L -39,40 L -42,50 C -43,53 -39,54 -37,50 L -32,41 L -30,50 C -29,53 -25,52 -26,48 L -27,37 C -21,33 -19,24 -23,16 Z';
  const hindThigh =
    'M -16,9 C -23,-4 -39,-8 -45,0 C -50,7 -44,19 -33,24 C -24,28 -16,24 -13,17 Z';
  const foreLeg =
    'M -15,-15 C -24,-16 -34,-16 -37,-23 C -39,-27 -35,-31 -32,-33 L -39,-38 C -41,-40 -38,-43 -35,-40 L -29,-35 L -30,-44 C -30,-47 -26,-47 -26,-43 L -25,-35 L -19,-41 C -17,-43 -14,-40 -17,-38 L -23,-31 C -23,-26 -28,-22 -25,-19 C -21,-16 -17,-13 -14,-9 Z';

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* Folded shins & 3-toed webbed hind feet (left + mirrored right) */}
      <path d={hindShinAndFoot} fill={fillUrl} stroke={strokeColor} strokeWidth="1.35" />
      <g transform="scale(-1, 1)">
        <path d={hindShinAndFoot} fill={fillUrl} stroke={strokeColor} strokeWidth="1.35" />
      </g>

      {/* Muscular folded hind thighs jutting out to knees (left + mirrored right) */}
      <path d={hindThigh} fill={fillUrl} stroke={strokeColor} strokeWidth="1.45" />
      <g transform="scale(-1, 1)">
        <path d={hindThigh} fill={fillUrl} stroke={strokeColor} strokeWidth="1.45" />
      </g>

      {/* Bent forelegs & 3 splayed frog fingers (left + mirrored right) */}
      <path d={foreLeg} fill={fillUrl} stroke={strokeColor} strokeWidth="1.3" />
      <g transform="scale(-1, 1)">
        <path d={foreLeg} fill={fillUrl} stroke={strokeColor} strokeWidth="1.3" />
      </g>

      {/* Pointed-arch frog snout, lateral eye domes, slight neck waist & plump oval frog back */}
      <path
        d="M 0,-42 C 7,-42 13,-37 16,-31 C 21,-31 24,-26 21,-21 C 19,-18 17,-16 16,-13 C 23,-4 25,10 20,22 C 16,31 8,36 0,36 C -8,36 -16,31 -20,22 C -25,10 -23,-4 -16,-13 C -17,-16 -19,-18 -21,-21 C -24,-26 -21,-31 -16,-31 C -13,-37 -7,-42 0,-42 Z"
        fill={fillUrl}
        stroke={strokeColor}
        strokeWidth="1.55"
      />

      {/* Dorsal spine relief highlight & plump flank sheen */}
      <path d="M 0,-32 C 4,-16 5,10 0,27 C -5,10 -4,-16 0,-32 Z" fill="#FFF9E2" opacity="0.34" />
      <path
        d="M -13,-2 C -17,7 -16,18 -11,25"
        fill="none"
        stroke="#FFF8DC"
        strokeWidth="1.4"
        opacity="0.38"
      />

      {/* Prominent lateral bulging frog eyes */}
      <circle cx="-15.5" cy="-25.5" r="4.6" fill={eyeFill} stroke={strokeColor} strokeWidth="1.15" />
      <circle cx="15.5" cy="-25.5" r="4.6" fill={eyeFill} stroke={strokeColor} strokeWidth="1.15" />
      <circle cx="-15.5" cy="-26.2" r="1.9" fill={strokeColor} />
      <circle cx="15.5" cy="-26.2" r="1.9" fill={strokeColor} />
    </g>
  );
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
  const stageBoxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Direct 60fps/120fps DOM refs driven by requestAnimationFrame physics (works identically onscreen & in headless WebKit!)
  const lidFrontRef = useRef<HTMLDivElement>(null);
  const lidInsideRef = useRef<HTMLDivElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);
  const sealLeftRef = useRef<SVGGElement>(null);
  const sealRightRef = useRef<SVGGElement>(null);
  const frogRef = useRef<HTMLDivElement>(null);
  const frogShadowRef = useRef<HTMLDivElement>(null);
  const mysteryCardWrapRef = useRef<HTMLDivElement>(null);
  const revealedCardColRef = useRef<HTMLDivElement>(null);
  const revealedMetaColRef = useRef<HTMLDivElement>(null);

  const particlesRef = useRef<Particle[]>([]);
  const wavesRef = useRef<Shockwave[]>([]);
  const canvasRafRef = useRef<number | null>(null);
  const showRafRef = useRef<number | null>(null);
  const cardRafRef = useRef<number | null>(null);

  const [stage, setStage] = useState<PackStage>('sealed');
  const [caption, setCaption] = useState<string>('');
  const [pulledCard, setPulledCard] = useState<ChocolateFrogCard | null>(null);
  const [pullMeta, setPullMeta] = useState<{ isNew: boolean; ownedCount: number } | null>(null);
  const [tilt, setTilt] = useState({ px: 0.5, py: 0.45, active: false });
  const [cardTilt, setCardTilt] = useState({ px: 0.5, py: 0.5, active: false });
  const [tearProgress, setTearProgress] = useState(0);
  const dragStartRef = useRef<number | null>(null);

  const stopShowTimelines = useCallback(() => {
    if (showRafRef.current !== null) {
      cancelAnimationFrame(showRafRef.current);
      showRafRef.current = null;
    }
    if (cardRafRef.current !== null) {
      cancelAnimationFrame(cardRafRef.current);
      cardRafRef.current = null;
    }
  }, []);

  const resetPack = useCallback(() => {
    stopShowTimelines();
    setStage('sealed');
    setCaption('');
    setPulledCard(null);
    setPullMeta(null);
    setTearProgress(0);
    dragStartRef.current = null;
    setTilt({ px: 0.5, py: 0.45, active: false });
    setCardTilt({ px: 0.5, py: 0.5, active: false });
  }, [stopShowTimelines]);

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
      stopShowTimelines();
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);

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
  }, [onClose, stopShowTimelines]);

  useEffect(() => {
    return () => {
      stopShowTimelines();
      if (canvasRafRef.current !== null) cancelAnimationFrame(canvasRafRef.current);
    };
  }, [stopShowTimelines]);

  /** High-DPI 60fps Canvas VFX loop. */
  const ensureCanvasLoop = useCallback(() => {
    if (canvasRafRef.current !== null) return;

    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        canvasRafRef.current = null;
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 900;
      const cssH = canvas.clientHeight || 580;
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        canvasRafRef.current = null;
        return;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      const nextWaves: Shockwave[] = [];
      for (const w of wavesRef.current) {
        w.radius += (w.maxRadius - w.radius) * 0.085 + 2.5;
        w.alpha -= 0.022;
        if (w.alpha <= 0) continue;
        nextWaves.push(w);
        ctx.save();
        ctx.globalAlpha = Math.max(0, w.alpha);
        ctx.strokeStyle = w.color;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      wavesRef.current = nextWaves;

      const nextParticles: Particle[] = [];
      for (const p of particlesRef.current) {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.alpha -= p.decay;
        if (p.alpha <= 0) continue;
        nextParticles.push(p);

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.kind === 'vapour') {
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
          grad.addColorStop(0, p.color);
          grad.addColorStop(1, 'rgba(255, 224, 150, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'wax') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(-p.size, -p.size * 0.6);
          ctx.lineTo(p.size * 0.9, -p.size * 0.4);
          ctx.lineTo(p.size * 0.5, p.size * 0.9);
          ctx.lineTo(-p.size * 0.7, p.size * 0.5);
          ctx.closePath();
          ctx.fill();
        } else if (p.kind === 'foil') {
          const flap = Math.cos(p.rotation * 2.2);
          ctx.scale(1, Math.max(0.22, Math.abs(flap)));
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size * 0.7, -p.size * 0.42, p.size * 1.4, p.size * 0.84);
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          for (let k = 0; k < 8; k++) {
            const rad = k % 2 === 0 ? p.size * 1.55 : p.size * 0.36;
            const a = (k * Math.PI) / 4;
            if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
            else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
          }
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      particlesRef.current = nextParticles;

      if (nextParticles.length > 0 || nextWaves.length > 0) {
        canvasRafRef.current = requestAnimationFrame(tick);
      } else {
        canvasRafRef.current = null;
      }
    };

    canvasRafRef.current = requestAnimationFrame(tick);
  }, []);

  const isReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const getCanvasCenter = () => {
    const canvas = canvasRef.current;
    const stageBox = stageBoxRef.current;
    if (!canvas) return { cx: 450, cy: 270 };
    if (!stageBox) return { cx: canvas.clientWidth * 0.5, cy: canvas.clientHeight * 0.46 };
    const cr = canvas.getBoundingClientRect();
    const sr = stageBox.getBoundingClientRect();
    return {
      cx: sr.left - cr.left + sr.width * 0.5,
      cy: sr.top - cr.top + sr.height * 0.5,
    };
  };

  const emitUnsealVfx = useCallback(() => {
    if (isReducedMotion()) return;
    const { cx, cy } = getCanvasCenter();
    const sealY = cy + 120;

    const waxColors = ['#B32432', '#7E131D', '#E7C266', '#D43D4A', '#FFF0BE'];
    for (let i = 0; i < 24; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      particlesRef.current.push({
        kind: 'wax',
        x: cx + (Math.random() - 0.5) * 44,
        y: sealY + (Math.random() - 0.5) * 14,
        vx: side * (1.8 + Math.random() * 4.6),
        vy: -2.2 - Math.random() * 3.8,
        gravity: 0.18,
        drag: 0.985,
        size: 3.2 + Math.random() * 4.4,
        alpha: 1,
        decay: 0.018 + Math.random() * 0.012,
        color: waxColors[i % waxColors.length],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.28,
      });
    }

    for (let i = 0; i < 20; i++) {
      particlesRef.current.push({
        kind: 'vapour',
        x: cx + (Math.random() - 0.5) * 124,
        y: cy + (Math.random() - 0.5) * 42,
        vx: (Math.random() - 0.5) * 1.1,
        vy: -0.7 - Math.random() * 1.5,
        gravity: -0.015,
        drag: 0.992,
        size: 24 + Math.random() * 34,
        alpha: 0.36,
        decay: 0.0055 + Math.random() * 0.004,
        color: i % 2 === 0 ? 'rgba(247, 211, 126, 0.55)' : 'rgba(206, 174, 255, 0.36)',
        rotation: 0,
        vRot: 0,
      });
    }

    for (let i = 0; i < 28; i++) {
      const a = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      const sp = 1.4 + Math.random() * 4.2;
      particlesRef.current.push({
        kind: 'spark',
        x: cx + (Math.random() - 0.5) * 70,
        y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        gravity: 0.04,
        drag: 0.985,
        size: 2.5 + Math.random() * 3.5,
        alpha: 0.95,
        decay: 0.012 + Math.random() * 0.01,
        color: i % 3 === 0 ? '#FFF6D6' : '#E7C266',
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.12,
      });
    }
    ensureCanvasLoop();
  }, [ensureCanvasLoop]);

  const emitRevealVfx = useCallback(
    (rarity: CardRarity) => {
      if (isReducedMotion()) return;
      const { cx: ox, cy: oy } = getCanvasCenter();
      const colors = TIER_SPARK_COLORS[rarity];

      wavesRef.current.push({
        x: ox,
        y: oy,
        radius: 36,
        maxRadius: rarity === 'ultra_rare' ? 340 : rarity === 'rare' ? 280 : 220,
        alpha: 0.86,
        color: colors[0],
      });
      if (rarity === 'ultra_rare' || rarity === 'rare') {
        wavesRef.current.push({
          x: ox,
          y: oy,
          radius: 14,
          maxRadius: 245,
          alpha: 0.65,
          color: colors[2],
        });
      }

      const count =
        rarity === 'ultra_rare' ? 96 : rarity === 'rare' ? 68 : rarity === 'uncommon' ? 46 : 28;
      const power = rarity === 'ultra_rare' ? 1.32 : 1.05;

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (2.0 + Math.random() * 6.4) * power;
        particlesRef.current.push({
          kind: i % 3 === 0 ? 'foil' : 'spark',
          x: ox + (Math.random() - 0.5) * 38,
          y: oy + (Math.random() - 0.5) * 38,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          gravity: 0.075,
          drag: 0.984,
          size: 3 + Math.random() * 5.2,
          alpha: 1,
          decay: 0.009 + Math.random() * 0.012,
          color: colors[i % colors.length],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.22,
        });
      }
      ensureCanvasLoop();
    },
    [ensureCanvasLoop]
  );

  /** Smoothly springs the mystery card out of the open box tray via rAF. */
  const enterCardWaiting = useCallback(() => {
    stopShowTimelines();
    if (lidInsideRef.current) {
      lidInsideRef.current.style.opacity = '';
    }
    if (trayRef.current) {
      trayRef.current.style.transform = '';
    }
    playPackSfx(soundEnabled, 'card_slide');
    setStage('card_waiting');
    setCaption('');

    if (isReducedMotion()) return;
    const t0 = performance.now();
    const dur = 760;

    const tickCard = (now: number) => {
      const el = mysteryCardWrapRef.current;
      const u = clamp01((now - t0) / dur);
      if (el) {
        const s = springEase(u);
        const y = (1 - s) * 74;
        const scale = 0.62 + 0.38 * s;
        const rx = (1 - easeOutCubic(u)) * 28;
        const op = Math.min(1, 0.3 + u * 1.4);
        el.style.opacity = op.toFixed(3);
        el.style.transform = `perspective(1300px) translate3d(0, ${y.toFixed(2)}px, 0) rotateX(${rx.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      }
      if (u < 1) {
        cardRafRef.current = requestAnimationFrame(tickCard);
      } else {
        if (el) {
          el.style.opacity = '1';
          el.style.transform = 'none';
        }
        cardRafRef.current = null;
      }
    };
    cardRafRef.current = requestAnimationFrame(tickCard);
  }, [soundEnabled, stopShowTimelines]);

  /**
   * Master 60fps/120fps rAF Choreography (2,720ms total):
   *  - 0..760ms: Wax seal splits, pentagonal lid swings open in 3D & props open behind the box!
   *  - 520..1260ms: Glossy dark-chocolate frog wakes, breathes, and shifts inside its 24k gold cradle!
   *  - 1260..2700ms: Frog coils -> hops onto foreground velvet rim -> turns -> leaps on a gravitational
   *                  parabolic arc right toward the moonlit compartment window with pixel-locked gold sparks!
   */
  const triggerUnseal = useCallback(() => {
    if (stage !== 'sealed' || readyCards.length === 0) return;

    const card = rollChocolateFrogCard(readyCards);
    setPulledCard(card);
    setTearProgress(100);
    setTilt({ px: 0.5, py: 0.45, active: false });

    playPackSfx(soundEnabled, 'unseal');
    emitUnsealVfx();

    if (isReducedMotion()) {
      setStage('card_waiting');
      return;
    }

    setStage('opening_show');
    setCaption('The crimson wax seal snaps…');

    const startTime = performance.now();
    let playedAwake = false;
    let playedHop = false;
    let lastTrailEmit = 0;

    const step = (now: number) => {
      const elapsed = now - startTime;

      // 1. Split wax seal halves (0..420ms)
      const sealT = easeOutCubic(elapsed / 420);
      if (sealLeftRef.current && sealRightRef.current) {
        const op = (1 - sealT).toFixed(3);
        sealLeftRef.current.style.opacity = op;
        sealLeftRef.current.style.transform = `translate(${(-48 * sealT).toFixed(1)}px, ${(18 * sealT).toFixed(1)}px) rotate(${(-24 * sealT).toFixed(1)}deg)`;
        sealRightRef.current.style.opacity = op;
        sealRightRef.current.style.transform = `translate(${(50 * sealT).toFixed(1)}px, ${(20 * sealT).toFixed(1)}px) rotate(${(26 * sealT).toFixed(1)}deg)`;
      }

      // 2. 3D Hinged Lid (front swings up 0..420ms; cream-lined inside swings open behind box 360..880ms)
      const lidP = clamp01(elapsed / 860);
      if (lidFrontRef.current) {
        if (lidP < 0.46) {
          const u = easeInOutQuad(lidP / 0.46);
          lidFrontRef.current.style.opacity = '1';
          lidFrontRef.current.style.transform = `perspective(1300px) rotateX(${(u * 89).toFixed(1)}deg) translate3d(0, ${(-12 * u).toFixed(1)}px, ${(14 * u).toFixed(1)}px)`;
        } else {
          lidFrontRef.current.style.opacity = '0';
        }
      }
      if (lidInsideRef.current) {
        if (lidP < 0.44) {
          lidInsideRef.current.style.opacity = '0';
        } else {
          const u = springEase((lidP - 0.44) / 0.56);
          const rx = -88 + u * 62; // settles propped open at -26deg above box!
          const ty = -24 - u * 138;
          const sc = 0.96 - u * 0.08;
          lidInsideRef.current.style.opacity = Math.min(0.96, (lidP - 0.44) * 5).toFixed(3);
          lidInsideRef.current.style.transform = `perspective(1300px) translate3d(0, ${ty.toFixed(1)}px, -24px) rotateX(${rx.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
        }
      }

      // 3. Velvet Box Base tilts smoothly into tabletop 3D view (120..840ms)
      if (trayRef.current) {
        const trayU = easeOutCubic((elapsed - 120) / 720);
        trayRef.current.style.transform = `perspective(1300px) rotateX(${(trayU * 20).toFixed(2)}deg) translate3d(0, ${(trayU * 26).toFixed(1)}px, 0) scale(${(1 - trayU * 0.04).toFixed(3)})`;
      }

      // 4. Chocolate Frog Awakening + Double Gravitational Leap (0..2680ms)
      let fx = 0;
      let fy = 0;
      let sx = 1;
      let sy = 1;
      let rot = 0;
      let fOp = 1;
      let shX = 0;
      let shY = 8;
      let shScale = 1;
      let shOp = 0.58;

      if (elapsed >= 520 && !playedAwake) {
        playedAwake = true;
        playPackSfx(soundEnabled, 'frog_awake');
        setCaption('Careful — the Chocolate Frog is waking up in its gold foil cradle!');
      }

      if (elapsed < 1260) {
        // Breathing & head-tilt twitch inside the gold foil cavity
        const b = clamp01((elapsed - 460) / 800);
        const pulse = Math.sin(b * Math.PI * 3);
        sx = 1 + pulse * 0.065;
        sy = 1 - pulse * 0.055;
        fy = -Math.abs(pulse) * 4;
        rot = Math.sin(b * Math.PI * 2) * 5.5;
      } else {
        if (!playedHop) {
          playedHop = true;
          playPackSfx(soundEnabled, 'frog_hop');
          setCaption('Hop! Onto the velvet table — and right out the train window!');
        }

        const hopElapsed = elapsed - 1260; // 0..1440ms

        if (hopElapsed < 190) {
          // Deep muscular coil inside blister
          const u = easeInOutQuad(hopElapsed / 190);
          fx = -5 * u;
          fy = 16 * u;
          sx = 1 + 0.22 * u;
          sy = 1 - 0.26 * u;
          rot = -14 * u;
          shScale = 1 + 0.16 * u;
        } else if (hopElapsed < 560) {
          // Parabolic Hop #1 forward-left onto the velvet foreground rim!
          const u = (hopElapsed - 190) / 370; // 0..1
          fx = -5 - 98 * u; // -> -103px
          // True gravitational arc: peak -86px, lands at +64px
          const arc = -4 * 118 * u * (1 - u);
          fy = 16 + 48 * u + arc;
          sx = u < 0.7 ? 0.88 : 0.88 + ((u - 0.7) / 0.3) * 0.34;
          sy = u < 0.7 ? 1.22 : 1.22 - ((u - 0.7) / 0.3) * 0.44;
          rot = -14 - 12 * Math.sin(u * Math.PI);
          shX = fx;
          shY = 14 + 56 * u;
          shScale = 1 - 0.38 * Math.sin(u * Math.PI);
          shOp = 0.58 - 0.34 * Math.sin(u * Math.PI);
        } else if (hopElapsed < 790) {
          // Elastic table squash-settle & turn toward upper-right moonlit window!
          const u = (hopElapsed - 560) / 230;
          const turn = easeInOutQuad(u);
          fx = -103 + 10 * turn;
          fy = 64 - Math.sin(u * Math.PI) * 8 + 10 * turn;
          sx = 1.22 - 0.12 * Math.sin(u * Math.PI) + 0.12 * turn;
          sy = 0.78 + 0.22 * Math.sin(u * Math.PI) - 0.24 * turn;
          rot = -14 + 46 * turn; // pivots to +32deg aimed straight at the window!
          shX = fx;
          shY = 72;
          shScale = 1.18;
          shOp = 0.65;
        } else {
          // Mighty Parabolic Launch #2 up & across right through the open moonlit train window!
          const u = clamp01((hopElapsed - 790) / 650);
          fx = -93 + 505 * u; // sweeps right across stage into open window pane (+412px)
          const arc = -4 * 145 * u * (1 - u);
          fy = 74 - 182 * u + arc; // arcs over box (-162px peak) & dives into window pane (-108px)!
          const sc = 1 - 0.42 * u;
          sx = (0.84 + 0.16 * u) * sc;
          sy = (1.32 - 0.28 * u) * sc;
          rot = 32 + 34 * u;
          fOp = u > 0.76 ? 1 - (u - 0.76) / 0.24 : 1;
          shX = fx * 0.82;
          shY = 72 - 36 * u;
          shScale = Math.max(0.18, 0.8 * (1 - u));
          shOp = 0.38 * (1 - u);

          // Pixel-locked golden enchantment trail emitted directly from frog's exact coordinates!
          if (now - lastTrailEmit > 26 && u < 0.94) {
            lastTrailEmit = now;
            const { cx, cy } = getCanvasCenter();
            for (let k = 0; k < 3; k++) {
              particlesRef.current.push({
                kind: k === 0 ? 'foil' : 'spark',
                x: cx + fx + (Math.random() - 0.5) * 16,
                y: cy + fy + (Math.random() - 0.5) * 16,
                vx: -1.1 + (Math.random() - 0.5) * 1.4,
                vy: 0.5 + Math.random() * 1.3,
                gravity: 0.04,
                drag: 0.985,
                size: 2.6 + Math.random() * 3.6,
                alpha: 0.94,
                decay: 0.016 + Math.random() * 0.01,
                color: k % 2 === 0 ? '#FFF5CC' : '#E7C266',
                rotation: Math.random() * Math.PI,
                vRot: (Math.random() - 0.5) * 0.18,
              });
            }
            ensureCanvasLoop();
          }
        }
      }

      if (frogRef.current) {
        frogRef.current.style.opacity = fOp.toFixed(3);
        frogRef.current.style.transform = `translate3d(${fx.toFixed(1)}px, ${fy.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      }
      if (frogShadowRef.current) {
        frogShadowRef.current.style.opacity = shOp.toFixed(3);
        frogShadowRef.current.style.transform = `translate3d(${shX.toFixed(1)}px, ${shY.toFixed(1)}px, 0) scale(${shScale.toFixed(3)})`;
      }

      if (elapsed < 2720) {
        showRafRef.current = requestAnimationFrame(step);
      } else {
        showRafRef.current = null;
        enterCardWaiting();
      }
    };

    showRafRef.current = requestAnimationFrame(step);
  }, [emitUnsealVfx, ensureCanvasLoop, enterCardWaiting, readyCards, soundEnabled, stage]);

  /**
   * Smooth rAF-driven 180° card reveal flip:
   *  - Phase A (240ms): Mystery card rotates 0deg -> +84deg
   *  - Phase B (580ms): Revealed card column springs -72deg -> 0deg (safely inside camera FoV — ZERO ray-crossing mirroring!)
   */
  const triggerReveal = useCallback(() => {
    if (stage !== 'card_waiting' || !pulledCard) return;
    const saved = recordCardPull(pulledCard.id);
    setPullMeta({ isNew: saved.isNew, ownedCount: saved.ownedCount });
    onCollectionChange(saved.nextState);

    const sfxMap = {
      common: 'reveal_common',
      uncommon: 'reveal_uncommon',
      rare: 'reveal_rare',
      ultra_rare: 'reveal_ultra_rare',
    } as const;

    if (isReducedMotion()) {
      playPackSfx(soundEnabled, sfxMap[pulledCard.rarity]);
      setStage('revealed');
      return;
    }

    stopShowTimelines();
    setStage('flipping');
    const tOut0 = performance.now();
    const outDur = 240;

    const tickFlipOut = (now: number) => {
      const u = clamp01((now - tOut0) / outDur);
      const el = mysteryCardWrapRef.current;
      if (el) {
        const ease = u * u;
        el.style.transform = `perspective(1400px) rotateY(${(ease * 86).toFixed(1)}deg) rotateX(${(ease * 5).toFixed(1)}deg) scale(${(1 + ease * 0.06).toFixed(3)})`;
      }
      if (u < 1) {
        cardRafRef.current = requestAnimationFrame(tickFlipOut);
      } else {
        playPackSfx(soundEnabled, sfxMap[pulledCard.rarity]);
        emitRevealVfx(pulledCard.rarity);
        setStage('revealed');

        const tIn0 = performance.now();
        const inDur = 580;
        const tickFlipIn = (tNow: number) => {
          const v = clamp01((tNow - tIn0) / inDur);
          const s = springEase(v);
          const cardEl = revealedCardColRef.current;
          const metaEl = revealedMetaColRef.current;
          if (cardEl) {
            // Starts at -70deg -> 0deg: never exceeds +-75deg, so zero perspective ray-crossing mirroring!
            const ry = (1 - s) * -70;
            const sc = 0.94 + 0.06 * s;
            cardEl.style.transform = `perspective(1400px) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
          }
          if (metaEl) {
            const e = easeOutCubic(v);
            metaEl.style.opacity = e.toFixed(3);
            metaEl.style.transform = `translate3d(0, ${((1 - e) * 14).toFixed(1)}px, 0)`;
          }
          if (v < 1) {
            cardRafRef.current = requestAnimationFrame(tickFlipIn);
          } else {
            if (cardEl) cardEl.style.transform = 'none';
            if (metaEl) {
              metaEl.style.opacity = '1';
              metaEl.style.transform = 'none';
            }
            cardRafRef.current = null;
          }
        };
        cardRafRef.current = requestAnimationFrame(tickFlipIn);
      }
    };

    cardRafRef.current = requestAnimationFrame(tickFlipOut);
  }, [emitRevealVfx, onCollectionChange, pulledCard, soundEnabled, stage, stopShowTimelines]);

  // Pointer drag-to-tear across the crimson-gold wax seal
  const handleSealDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (stage !== 'sealed') return;
    dragStartRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const handleSealMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (dragStartRef.current === null || stage !== 'sealed') return;
    const dist = Math.abs(e.clientX - dragStartRef.current);
    const pct = Math.min(100, (dist / 125) * 100);
    setTearProgress(pct);
    if (pct >= 56) {
      dragStartRef.current = null;
      triggerUnseal();
    }
  };
  const handleSealUp = () => {
    if (stage !== 'sealed') return;
    if (dragStartRef.current !== null && tearProgress < 56) {
      dragStartRef.current = null;
      triggerUnseal();
    }
  };

  const uniqueOwnedCount = useMemo(
    () => readyCards.filter((c) => (collection.counts[c.id] ?? 0) > 0).length,
    [collection.counts, readyCards]
  );

  const geom = useMemo(() => {
    const cx = 250;
    const cy = 252;
    const topVerts = pentagonVerts(cx, cy, 206);
    const depth = 24;
    const botVerts = topVerts.map((p) => ({ x: p.x, y: p.y + depth }));
    const quad = (i: number, j: number) =>
      `M ${topVerts[i].x.toFixed(1)},${topVerts[i].y.toFixed(1)} ` +
      `L ${topVerts[j].x.toFixed(1)},${topVerts[j].y.toFixed(1)} ` +
      `L ${botVerts[j].x.toFixed(1)},${botVerts[j].y.toFixed(1)} ` +
      `L ${botVerts[i].x.toFixed(1)},${botVerts[i].y.toFixed(1)} Z`;

    return {
      cx,
      cy,
      topVerts,
      botVerts,
      outerPath: vertsToPath(topVerts),
      sideRightLower: quad(1, 2),
      sideBottomFront: quad(2, 3),
      sideLeftLower: quad(3, 4),
      rimOuter: pentagonPath(cx, cy, 198),
      rimInner: pentagonPath(cx, cy, 178),
      fieldPath: pentagonPath(cx, cy, 172),
      lattice: buildPentagonLattice(cx, cy, 188, 18),
      guilloche: buildGuilloche(cx, cy - 4, 118, 5),
      cardOuter: pentagonPath(250, 256, 212),
      cardRuleOuter: pentagonPath(250, 256, 203),
      cardRuleInner: pentagonPath(250, 256, 186),
      cardField: pentagonPath(250, 256, 181),
      cardLattice: buildPentagonLattice(250, 256, 194.5, 20),
    };
  }, []);

  const hoverRx = tilt.active ? (0.5 - tilt.py) * 15 : 0;
  const hoverRy = tilt.active ? (tilt.px - 0.5) * 15 : 0;
  const cardRx = cardTilt.active ? (0.5 - cardTilt.py) * 14 : 0;
  const cardRy = cardTilt.active ? (cardTilt.px - 0.5) * 14 : 0;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="honeydukes-pack-title"
      className="cf-pack-dialog"
    >
      <div className="relative p-5 sm:p-8 min-h-[610px] flex flex-col overflow-hidden">
        {/* Subtle Hogwarts Express Night Window Silhouette (positioned cleanly below header buttons!) */}
        <svg
          viewBox="0 0 960 620"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-38"
        >
          <defs>
            <linearGradient id="exp-moonbeam" x1="100%" y1="12%" x2="22%" y2="88%">
              <stop offset="0%" stopColor="#BFD8FF" stopOpacity="0.2" />
              <stop offset="55%" stopColor="#8AA8E0" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#120B22" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g transform="translate(808, 102)" opacity="0.48">
            <rect x="0" y="0" width="114" height="158" rx="14" fill="#090C1A" stroke="#5A4630" strokeWidth="4" />
            <circle cx="78" cy="40" r="12" fill="#DCE8FF" opacity="0.65" />
            <circle cx="83" cy="36" r="10" fill="#090C1A" />
            <line x1="0" y1="90" x2="114" y2="90" stroke="#6E5539" strokeWidth="3.5" />
            <path d="M 4,87 Q 38,73 74,83 T 110,79 L 110,88 L 4,88 Z" fill="#14192E" />
          </g>
          <polygon points="808,108 922,256 540,565 350,485" fill="url(#exp-moonbeam)" />
          <ellipse cx="480" cy="548" rx="460" ry="92" fill="rgba(22, 11, 28, 0.55)" />
        </svg>

        {/* High-DPI 60fps Canvas VFX Layer */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full z-30"
        />

        {/* Theater Header */}
        <div className="relative z-40 flex items-center justify-between gap-4 border-b border-[#E7C266]/20 pb-3.5">
          <div>
            <p className="font-sans text-[10px] tracking-[0.22em] uppercase text-[#E7C266]/85">
              Honeydukes · Hogsmeade Express Trolley
            </p>
            <h1
              id="honeydukes-pack-title"
              className="font-display text-xl sm:text-2xl font-semibold text-[#F4ECDC] leading-tight"
            >
              Chocolate Frog Box
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {stage === 'opening_show' && (
              <button
                type="button"
                onClick={enterCardWaiting}
                className="rounded-full border border-[#E7C266]/35 bg-[#160F29]/85 px-3 py-1.5 font-sans text-xs text-[#E7C266] hover:border-[#E7C266] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FastForward className="h-3.5 w-3.5" />
                Skip
              </button>
            )}
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              title={soundEnabled ? 'Sound on' : 'Sound muted'}
              className="h-9 w-9 rounded-full border border-[#F4ECDC]/18 bg-[#120C22]/70 text-[#F4ECDC]/78 hover:border-[#E7C266] hover:text-[#E7C266] inline-flex items-center justify-center cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close Chocolate Frog Box"
              className="h-9 w-9 rounded-full border border-[#F4ECDC]/18 bg-[#120C22]/70 text-[#F4ECDC]/78 hover:border-[#E7C266] hover:text-[#E7C266] inline-flex items-center justify-center cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Center 3D Unboxing Stage */}
        <div className="relative z-20 flex-1 flex flex-col items-center justify-center py-5">
          {stage !== 'revealed' && (
            <div className="flex flex-col items-center gap-5 w-full">
              <div
                ref={stageBoxRef}
                className="relative w-full max-w-[430px] aspect-square flex items-center justify-center"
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
                {/* Dynamic Table Contact Shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-[76%] h-14 rounded-full blur-2xl bg-black/80 transition-transform duration-300"
                  style={
                    stage === 'sealed' && tilt.active
                      ? {
                          transform: `translate(calc(-50% + ${((0.5 - tilt.px) * 24).toFixed(1)}px), ${((0.5 - tilt.py) * 10).toFixed(1)}px)`,
                        }
                      : undefined
                  }
                />

                {/* Volumetric Rarity God-Rays & Aura when Card Rises */}
                {(stage === 'card_waiting' || stage === 'flipping') && pulledCard && (
                  <>
                    <div
                      aria-hidden="true"
                      className="cf-aura-pulse pointer-events-none absolute inset-4 rounded-full blur-2xl"
                      style={{ background: TIER_AURA_BG[pulledCard.rarity] }}
                    />
                    <svg
                      viewBox="0 0 400 400"
                      aria-hidden="true"
                      className="cf-god-rays pointer-events-none absolute inset-[-10%] h-[120%] w-[120%] opacity-80"
                    >
                      <defs>
                        <radialGradient id="cf-ray-fade" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor={TIER_RAY_COLOR[pulledCard.rarity]} />
                          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
                        </radialGradient>
                      </defs>
                      {Array.from({ length: 12 }).map((_, idx) => {
                        const a1 = (idx * 30 - 7) * (Math.PI / 180);
                        const a2 = (idx * 30 + 7) * (Math.PI / 180);
                        return (
                          <polygon
                            key={idx}
                            points={`200,200 ${(200 + Math.cos(a1) * 198).toFixed(1)},${(200 + Math.sin(a1) * 198).toFixed(1)} ${(200 + Math.cos(a2) * 198).toFixed(1)},${(200 + Math.sin(a2) * 198).toFixed(1)}`}
                            fill="url(#cf-ray-fade)"
                          />
                        );
                      })}
                    </svg>
                  </>
                )}

                {/* ============================================================
                    LAYER 1: Hinged Open Lid Underside (propped open behind box!)
                   ============================================================ */}
                {stage !== 'sealed' && (
                  <div
                    ref={lidInsideRef}
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 z-0 ${
                      stage === 'card_waiting' || stage === 'flipping'
                        ? 'opacity-15 transition-opacity duration-500'
                        : ''
                    }`}
                    style={
                      stage === 'opening_show'
                        ? { opacity: 0, transformOrigin: '50% 88%' }
                        : {
                            transform:
                              'perspective(1300px) translate3d(0, -162px, -24px) rotateX(-26deg) scale(0.88)',
                            transformOrigin: '50% 88%',
                          }
                    }
                  >
                    <svg viewBox="0 0 500 500" className="h-full w-full drop-shadow-[0_20px_32px_rgba(0,0,0,0.75)]">
                      <defs>
                        <linearGradient id="lid-under-cream" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#F5E9CE" />
                          <stop offset="55%" stopColor="#DFCAA0" />
                          <stop offset="100%" stopColor="#B89B67" />
                        </linearGradient>
                      </defs>
                      <path d={geom.outerPath} fill="#2A1B56" stroke="#C99B3B" strokeWidth="4" />
                      <path d={geom.rimInner} fill="url(#lid-under-cream)" stroke="#8E641B" strokeWidth="2" />
                      <path d={pentagonPath(geom.cx, geom.cy, 166)} fill="none" stroke="#9B7226" strokeWidth="1.2" strokeDasharray="3 5" />
                      <text
                        x="250"
                        y="238"
                        textAnchor="middle"
                        fill="#4A3219"
                        fontFamily="Cinzel, Georgia, serif"
                        fontSize="13"
                        fontWeight="700"
                        letterSpacing="3.2"
                      >
                        FAMOUS WITCHES &amp; WIZARDS
                      </text>
                      <text
                        x="250"
                        y="262"
                        textAnchor="middle"
                        fill="#6E4E28"
                        fontFamily="Cormorant Garamond, Georgia, serif"
                        fontSize="14"
                        fontStyle="italic"
                      >
                        Collectible Card Enclosed Beneath Foil
                      </text>
                    </svg>
                  </div>
                )}

                {/* ============================================================
                    LAYER 2: Extruded 3D Velvet Box Base + Gold Thermoformed Blister
                   ============================================================ */}
                <div
                  ref={trayRef}
                  className={`relative h-full w-full flex items-center justify-center ${
                    stage === 'card_waiting' || stage === 'flipping'
                      ? 'opacity-18 scale-90 translate-y-10 transition-all duration-500'
                      : ''
                  }`}
                  style={
                    stage === 'sealed'
                      ? {
                          transform: `perspective(1300px) rotateX(${hoverRx.toFixed(2)}deg) rotateY(${hoverRy.toFixed(2)}deg)`,
                          transition: tilt.active
                            ? 'transform 80ms ease-out'
                            : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
                        }
                      : { transformOrigin: '50% 65%' }
                  }
                >
                  <svg
                    viewBox="0 0 500 500"
                    className="absolute inset-0 h-full w-full"
                    role="img"
                    aria-label="3D Honeydukes Chocolate Frog box tray and gold foil cradle"
                  >
                    <defs>
                      <linearGradient id="box-gold" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FFF3C8" />
                        <stop offset="32%" stopColor="#DEB554" />
                        <stop offset="68%" stopColor="#9E711F" />
                        <stop offset="100%" stopColor="#E6C267" />
                      </linearGradient>
                      <radialGradient id="tray-velvet" cx="50%" cy="44%" r="64%">
                        <stop offset="0%" stopColor="#3B1936" />
                        <stop offset="62%" stopColor="#1E0C22" />
                        <stop offset="100%" stopColor="#0E0614" />
                      </radialGradient>
                      <radialGradient id="gold-blister" cx="42%" cy="36%" r="68%">
                        <stop offset="0%" stopColor="#FFEFA8" />
                        <stop offset="28%" stopColor="#D8AD48" />
                        <stop offset="62%" stopColor="#7C5614" />
                        <stop offset="88%" stopColor="#B8892B" />
                        <stop offset="100%" stopColor="#4A320A" />
                      </radialGradient>
                      <radialGradient id="blister-cavity" cx="54%" cy="54%" r="58%">
                        <stop offset="0%" stopColor="#261706" />
                        <stop offset="62%" stopColor="#5A3E10" />
                        <stop offset="88%" stopColor="#CFA33E" />
                        <stop offset="100%" stopColor="#FFF0B8" />
                      </radialGradient>
                    </defs>

                    <path d={geom.sideLeftLower} fill="#25164D" stroke="#6E4E17" strokeWidth="1.4" />
                    <path d={geom.sideRightLower} fill="#140B2E" stroke="#53390E" strokeWidth="1.4" />
                    <path d={geom.sideBottomFront} fill="#1B103B" stroke="#7E5B1C" strokeWidth="1.6" />
                    {[1, 2, 3, 4].map((idx) => (
                      <line
                        key={idx}
                        x1={geom.topVerts[idx].x}
                        y1={geom.topVerts[idx].y}
                        x2={geom.botVerts[idx].x}
                        y2={geom.botVerts[idx].y}
                        stroke="url(#box-gold)"
                        strokeWidth="2"
                      />
                    ))}

                    <g transform={`translate(${geom.botVerts[2].x.toFixed(1)}, ${geom.botVerts[2].y.toFixed(1)})`}>
                      <path d="M 0,0 Q 12,18 8,34" fill="none" stroke="#D8AD48" strokeWidth="2.2" />
                      <circle cx="8" cy="34" r="4" fill="#FFF0BC" stroke="#6E4D16" strokeWidth="1" />
                      <path d="M 5,37 L 2,52 M 8,38 L 8,54 M 11,37 L 14,52" stroke="#E5BE62" strokeWidth="1.6" strokeLinecap="round" />
                    </g>

                    <path d={geom.outerPath} fill="#271852" stroke="url(#box-gold)" strokeWidth="4" />
                    <path d={geom.rimOuter} fill="#180E36" stroke="url(#box-gold)" strokeWidth="1.6" />
                    <path d={geom.rimInner} fill="url(#tray-velvet)" stroke="url(#box-gold)" strokeWidth="2.6" />

                    {[0, 1, 2, 3, 4].map((i) => (
                      <line
                        key={i}
                        x1="250"
                        y1="252"
                        x2={geom.topVerts[i].x}
                        y2={geom.topVerts[i].y}
                        stroke="rgba(255, 224, 170, 0.12)"
                        strokeWidth="2"
                      />
                    ))}

                    {/* Tucked Pentagonal Collector Card Glimpsing Beneath the Foil Liner */}
                    {stage !== 'card_waiting' && stage !== 'flipping' && (
                      <g transform="translate(0, -12) scale(0.74)" style={{ transformOrigin: '250px 252px' }}>
                        <path d={pentagonPath(250, 252, 198)} fill="#2A1B61" stroke="#F4D88A" strokeWidth="5" />
                        <path
                          d={pentagonPath(250, 252, 182)}
                          fill="none"
                          stroke="#E7C266"
                          strokeWidth="2"
                          strokeDasharray="4 6"
                        />
                      </g>
                    )}

                    {/* Molded 24k Gold-Foil Thermoformed Confectionery Blister Tray */}
                    <path
                      d={pentagonPath(250, 258, 138)}
                      fill="url(#gold-blister)"
                      stroke="#FFF2C2"
                      strokeWidth="1.6"
                    />
                    {[0, 1, 2, 3, 4].map((i) => {
                      const inner = pentagonVerts(250, 258, 136)[i];
                      return (
                        <line
                          key={i}
                          x1="250"
                          y1="258"
                          x2={inner.x}
                          y2={inner.y}
                          stroke="rgba(255,248,214,0.38)"
                          strokeWidth="1.2"
                        />
                      );
                    })}
                    <ellipse
                      cx="250"
                      cy="262"
                      rx="84"
                      ry="90"
                      fill="url(#blister-cavity)"
                      stroke="#FCE7A2"
                      strokeWidth="1.8"
                    />
                  </svg>

                  {/* ============================================================
                      LAYER 3: Anatomical Glossy Tempered Dark-Chocolate Frog
                     ============================================================ */}
                  {stage === 'opening_show' && (
                    <>
                      <div
                        ref={frogShadowRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute z-10 w-32 h-14 rounded-full bg-black/75 blur-md"
                      />

                      <div
                        ref={frogRef}
                        className="absolute z-20 w-48 h-48 sm:w-52 sm:h-52 pointer-events-none"
                      >
                        <svg
                          viewBox="0 0 240 240"
                          className="h-full w-full drop-shadow-[0_18px_20px_rgba(12,5,2,0.88)]"
                          aria-hidden="true"
                        >
                          <defs>
                            <radialGradient id="choc-torso" cx="36%" cy="28%" r="72%">
                              <stop offset="0%" stopColor="#B06C47" />
                              <stop offset="22%" stopColor="#753E22" />
                              <stop offset="58%" stopColor="#3D1B0C" />
                              <stop offset="86%" stopColor="#1E0B04" />
                              <stop offset="100%" stopColor="#46200F" />
                            </radialGradient>
                            <radialGradient id="choc-thigh" cx="34%" cy="26%" r="74%">
                              <stop offset="0%" stopColor="#9D5B39" />
                              <stop offset="44%" stopColor="#522613" />
                              <stop offset="88%" stopColor="#1D0B04" />
                              <stop offset="100%" stopColor="#3E1C0D" />
                            </radialGradient>
                            <radialGradient id="choc-shin" cx="38%" cy="32%" r="74%">
                              <stop offset="0%" stopColor="#82482B" />
                              <stop offset="54%" stopColor="#3E1B0C" />
                              <stop offset="100%" stopColor="#190803" />
                            </radialGradient>
                            <linearGradient id="choc-wet-sheen" x1="18%" y1="6%" x2="76%" y2="90%">
                              <stop offset="0%" stopColor="#FBE0C2" stopOpacity="0.76" />
                              <stop offset="28%" stopColor="#CC8E62" stopOpacity="0.3" />
                              <stop offset="64%" stopColor="#5C2D18" stopOpacity="0" />
                              <stop offset="100%" stopColor="#EBBE93" stopOpacity="0.28" />
                            </linearGradient>
                          </defs>

                          <g transform="translate(120, 122) scale(2.12)" strokeLinejoin="round" strokeLinecap="round">
                            {/* 1. Folded Shins & 3-Toed Webbed Chocolate Feet */}
                            <path
                              d="M -30,14 C -42,19 -48,29 -43,36 L -51,43 C -53,45 -50,48 -47,46 L -39,40 L -42,50 C -43,53 -39,54 -37,50 L -32,41 L -30,50 C -29,53 -25,52 -26,48 L -27,37 C -21,33 -19,24 -23,16 Z"
                              fill="url(#choc-shin)"
                              stroke="#140602"
                              strokeWidth="1.15"
                            />
                            <g transform="scale(-1, 1)">
                              <path
                                d="M -30,14 C -42,19 -48,29 -43,36 L -51,43 C -53,45 -50,48 -47,46 L -39,40 L -42,50 C -43,53 -39,54 -37,50 L -32,41 L -30,50 C -29,53 -25,52 -26,48 L -27,37 C -21,33 -19,24 -23,16 Z"
                                fill="url(#choc-shin)"
                                stroke="#140602"
                                strokeWidth="1.15"
                              />
                            </g>

                            {/* 2. Muscular Folded Hind Thighs + Wet Cocoa Specular Crests */}
                            <path
                              d="M -16,9 C -23,-4 -39,-8 -45,0 C -50,7 -44,19 -33,24 C -24,28 -16,24 -13,17 Z"
                              fill="url(#choc-thigh)"
                              stroke="#140602"
                              strokeWidth="1.25"
                            />
                            <path
                              d="M -23,1 C -32,-2 -40,0 -42,6"
                              fill="none"
                              stroke="#F3C89F"
                              strokeWidth="1.6"
                              opacity="0.62"
                            />
                            <g transform="scale(-1, 1)">
                              <path
                                d="M -16,9 C -23,-4 -39,-8 -45,0 C -50,7 -44,19 -33,24 C -24,28 -16,24 -13,17 Z"
                                fill="url(#choc-thigh)"
                                stroke="#140602"
                                strokeWidth="1.25"
                              />
                              <path
                                d="M -23,1 C -32,-2 -40,0 -42,6"
                                fill="none"
                                stroke="#DDA97E"
                                strokeWidth="1.3"
                                opacity="0.44"
                              />
                            </g>

                            {/* 3. Bent Forelegs & 3 Splayed Chocolate Fingers */}
                            <path
                              d="M -15,-15 C -24,-16 -34,-16 -37,-23 C -39,-27 -35,-31 -32,-33 L -39,-38 C -41,-40 -38,-43 -35,-40 L -29,-35 L -30,-44 C -30,-47 -26,-47 -26,-43 L -25,-35 L -19,-41 C -17,-43 -14,-40 -17,-38 L -23,-31 C -23,-26 -28,-22 -25,-19 C -21,-16 -17,-13 -14,-9 Z"
                              fill="url(#choc-thigh)"
                              stroke="#140602"
                              strokeWidth="1.15"
                            />
                            <path
                              d="M -22,-18 C -29,-19 -33,-21 -34,-26"
                              fill="none"
                              stroke="#F0C39A"
                              strokeWidth="1.2"
                              opacity="0.52"
                            />
                            <g transform="scale(-1, 1)">
                              <path
                                d="M -15,-15 C -24,-16 -34,-16 -37,-23 C -39,-27 -35,-31 -32,-33 L -39,-38 C -41,-40 -38,-43 -35,-40 L -29,-35 L -30,-44 C -30,-47 -26,-47 -26,-43 L -25,-35 L -19,-41 C -17,-43 -14,-40 -17,-38 L -23,-31 C -23,-26 -28,-22 -25,-19 C -21,-16 -17,-13 -14,-9 Z"
                                fill="url(#choc-thigh)"
                                stroke="#140602"
                                strokeWidth="1.15"
                              />
                            </g>

                            {/* 4. Pointed-Arch Frog Snout, Lateral Eye Bulges, Slight Neck & Plump Rounded Back */}
                            <path
                              d="M 0,-42 C 7,-42 13,-37 16,-31 C 21,-31 24,-26 21,-21 C 19,-18 17,-16 16,-13 C 23,-4 25,10 20,22 C 16,31 8,36 0,36 C -8,36 -16,31 -20,22 C -25,10 -23,-4 -16,-13 C -17,-16 -19,-18 -21,-21 C -24,-26 -21,-31 -16,-31 C -13,-37 -7,-42 0,-42 Z"
                              fill="url(#choc-torso)"
                              stroke="#130502"
                              strokeWidth="1.35"
                            />

                            {/* Dorsal Ridge & Molded Confectionery Seam */}
                            <path
                              d="M 0,-34 C 7,-16 8,12 0,29 C -8,12 -7,-16 0,-34 Z"
                              fill="url(#choc-wet-sheen)"
                            />
                            <line
                              x1="0"
                              y1="-38"
                              x2="0"
                              y2="31"
                              stroke="#220D05"
                              strokeWidth="0.7"
                              opacity="0.58"
                            />
                            {/* Wet tempered-chocolate specular highlights on snout & plump flanks */}
                            <path
                              d="M -9,-36 Q 0,-40 9,-36"
                              fill="none"
                              stroke="#FDE4C8"
                              strokeWidth="1.5"
                              opacity="0.7"
                            />
                            <path
                              d="M -15,-3 C -19,7 -18,18 -12,26"
                              fill="none"
                              stroke="#F8D8B8"
                              strokeWidth="1.6"
                              opacity="0.58"
                            />
                            <path
                              d="M 15,0 C 18,9 17,18 12,25"
                              fill="none"
                              stroke="#DDA97E"
                              strokeWidth="1.1"
                              opacity="0.34"
                            />
                            {/* Nostril dimples */}
                            <circle cx="-3.5" cy="-36.5" r="0.85" fill="#180702" opacity="0.8" />
                            <circle cx="3.5" cy="-36.5" r="0.85" fill="#180702" opacity="0.8" />

                            {/* 5. Lateral Bulging Glossy Dark-Cocoa Frog Eyes + Gold Enchantment Spark */}
                            <ellipse cx="-16" cy="-25.5" rx="5.2" ry="5.8" fill="#2F1308" stroke="#110502" strokeWidth="0.9" />
                            <ellipse cx="16" cy="-25.5" rx="5.2" ry="5.8" fill="#2F1308" stroke="#110502" strokeWidth="0.9" />
                            <ellipse cx="-16" cy="-25.8" rx="3.4" ry="4" fill="#120502" />
                            <ellipse cx="16" cy="-25.8" rx="3.4" ry="4" fill="#120502" />
                            <circle cx="-17.6" cy="-27.6" r="1.45" fill="#FCE0C0" opacity="0.94" />
                            <circle cx="14.4" cy="-27.6" r="1.45" fill="#FCE0C0" opacity="0.94" />
                            <circle cx="-14.6" cy="-24.2" r="0.85" fill="#FFD86B" opacity="0.95" />
                            <circle cx="17.4" cy="-24.2" r="0.85" fill="#FFD86B" opacity="0.95" />
                          </g>
                        </svg>
                      </div>
                    </>
                  )}

                  {/* ============================================================
                      LAYER 4: Ornate Embossed Pentagonal Box Lid + Split Wax Seal
                     ============================================================ */}
                  {(stage === 'sealed' || stage === 'opening_show') && (
                    <div
                      ref={lidFrontRef}
                      className="absolute inset-0 z-30 pointer-events-none"
                      style={{ transformOrigin: '50% 10%' }}
                    >
                      <svg
                        viewBox="0 0 500 500"
                        className="h-full w-full"
                        role="img"
                        aria-label="Ornate gilded Honeydukes Chocolate Frog pentagonal box lid"
                      >
                        <defs>
                          <radialGradient id="lid-velvet" cx="48%" cy="34%" r="72%">
                            <stop offset="0%" stopColor="#4F339E" />
                            <stop offset="52%" stopColor="#2A195E" />
                            <stop offset="100%" stopColor="#130A30" />
                          </radialGradient>
                          <linearGradient
                            id="lid-gold-foil"
                            x1={`${(tilt.px * 44).toFixed(0)}%`}
                            y1="0%"
                            x2={`${(56 + tilt.px * 44).toFixed(0)}%`}
                            y2="100%"
                          >
                            <stop offset="0%" stopColor="#F5DC8E" />
                            <stop offset="28%" stopColor="#FFF7D6" />
                            <stop offset="54%" stopColor="#D3A440" />
                            <stop offset="82%" stopColor="#8E6319" />
                            <stop offset="100%" stopColor="#F0CC72" />
                          </linearGradient>
                          <radialGradient id="frog-relief" cx="38%" cy="30%" r="70%">
                            <stop offset="0%" stopColor="#FFF9DF" />
                            <stop offset="35%" stopColor="#ECC565" />
                            <stop offset="72%" stopColor="#AC7E24" />
                            <stop offset="100%" stopColor="#6D4B10" />
                          </radialGradient>
                          <clipPath id="box-lid-clip">
                            <path d={geom.outerPath} />
                          </clipPath>
                        </defs>

                        <g clipPath="url(#box-lid-clip)">
                          <path d={geom.outerPath} fill="url(#lid-velvet)" />
                          <path d={geom.guilloche} fill="none" stroke="#F2D27E" strokeWidth="0.8" opacity="0.18" />

                          <path d={geom.rimOuter} fill="none" stroke="url(#lid-gold-foil)" strokeWidth="3.2" />
                          <path
                            d={geom.lattice.diamondsPath}
                            fill="url(#lid-gold-foil)"
                            stroke="#5A3D10"
                            strokeWidth="0.55"
                          />
                          {geom.lattice.beads.map((pt, idx) => (
                            <circle key={idx} cx={pt.x} cy={pt.y} r="2" fill="#FFF3C6" stroke="#5A3D10" strokeWidth="0.45" />
                          ))}
                          <path d={geom.rimInner} fill="none" stroke="url(#lid-gold-foil)" strokeWidth="2.4" />
                          <path d={geom.fieldPath} fill="none" stroke="rgba(255,243,198,0.45)" strokeWidth="1" strokeDasharray="2 5" />

                          {geom.lattice.vertices.map((v, idx) => (
                            <g key={idx}>
                              <circle cx={v.x} cy={v.y} r="7" fill="#1E1247" stroke="url(#lid-gold-foil)" strokeWidth="1.8" />
                              <path d={starPath(v.x, v.y, 5, 2, 4, 45)} fill="#FFF3C6" />
                            </g>
                          ))}

                          {[
                            [250, 96, 10],
                            [132, 196, 8.5],
                            [368, 196, 8.5],
                            [152, 344, 7.5],
                            [348, 344, 7.5],
                          ].map(([sx, sy, sr], idx) => (
                            <path key={idx} d={starPath(sx, sy, sr, sr * 0.4, 5)} fill="url(#lid-gold-foil)" stroke="#5A3D10" strokeWidth="0.5" />
                          ))}

                          <g transform="translate(250, 146)">
                            <path
                              d="M -92,-13 L 92,-13 L 104,0 L 92,13 L -92,13 L -104,0 Z"
                              fill="#1B1040"
                              stroke="url(#lid-gold-foil)"
                              strokeWidth="1.8"
                            />
                            <text
                              x="0"
                              y="5"
                              textAnchor="middle"
                              fill="url(#lid-gold-foil)"
                              fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                              fontSize="16"
                              fontWeight="700"
                              letterSpacing="5"
                            >
                              HONEYDUKES
                            </text>
                          </g>

                          {/* Center Sculpted Relief Gold Medallion & Anatomical Heraldic Frog */}
                          <g transform="translate(250, 238)">
                            <circle cx="0" cy="3" r="65" fill="rgba(7,3,18,0.55)" />
                            <circle cx="0" cy="0" r="63" fill="#1B1040" stroke="url(#lid-gold-foil)" strokeWidth="3.4" />
                            <circle cx="0" cy="0" r="55" fill="none" stroke="rgba(255,243,198,0.55)" strokeWidth="1.1" strokeDasharray="1.8 4.6" />
                            <g transform="translate(0, -2) scale(0.92)">
                              <HeraldicFrogGlyph
                                fillUrl="url(#frog-relief)"
                                strokeColor="#5A3D10"
                                eyeFill="#FFF8DC"
                              />
                            </g>
                          </g>

                          <text
                            x="250"
                            y="338"
                            textAnchor="middle"
                            fill="#FFF3C6"
                            fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                            fontSize="21.5"
                            fontWeight="700"
                            letterSpacing="2.6"
                          >
                            CHOCOLATE FROG
                          </text>
                          <text
                            x="250"
                            y="359"
                            textAnchor="middle"
                            fill="#E3C476"
                            fontFamily="Cormorant Garamond, Georgia, serif"
                            fontSize="12.5"
                            fontStyle="italic"
                            letterSpacing="1.3"
                          >
                            70% Finest Croakoa · Est. 1621
                          </text>

                          {/* Wrapped Crimson-Silk Ribbon & 3D Wax Stamp across lower seam */}
                          <g transform="translate(250, 392)">
                            <g ref={sealLeftRef}>
                              <path d="M -145,-8 L -2,-8 L -6,0 L 1,8 L -145,8 Z" fill="#8E1924" stroke="#E7C266" strokeWidth="1.2" />
                              <path d="M -20,0 A 20,20 0 0,1 0,-20 L -3,0 L 1,20 A 20,20 0 0,1 -20,0 Z" fill="#B52532" stroke="#F5D98B" strokeWidth="1.2" />
                            </g>
                            <g ref={sealRightRef}>
                              <path d="M -2,-8 L 145,-8 L 145,8 L 1,8 L -6,0 Z" fill="#8E1924" stroke="#E7C266" strokeWidth="1.2" />
                              <path d="M 0,-20 A 20,20 0 0,1 20,0 A 20,20 0 0,1 1,20 L -3,0 Z" fill="#9E1D29" stroke="#F5D98B" strokeWidth="1.2" />
                            </g>
                            {stage === 'sealed' && (
                              <g>
                                <circle cx="0" cy="0" r="14" fill="none" stroke="#F7DF98" strokeWidth="1" opacity="0.8" />
                                <text
                                  x="0"
                                  y="5"
                                  textAnchor="middle"
                                  fill="#FFF1C2"
                                  fontFamily="Cinzel, Georgia, serif"
                                  fontSize="14"
                                  fontWeight="700"
                                >
                                  H
                                </text>
                              </g>
                            )}
                          </g>

                          <rect
                            x="0"
                            y="0"
                            width="500"
                            height="500"
                            fill="url(#lid-gold-foil)"
                            opacity={tilt.active ? '0.19' : '0.06'}
                            style={{ mixBlendMode: 'screen' }}
                          />
                        </g>
                      </svg>
                    </div>
                  )}
                </div>

                {/* ============================================================
                    LAYER 5: Authentic Intricate Pentagonal Mystery Card Rising & Flipping
                   ============================================================ */}
                {(stage === 'card_waiting' || stage === 'flipping') && pulledCard && (
                  <div
                    ref={mysteryCardWrapRef}
                    className="absolute inset-0 z-40 flex items-center justify-center"
                  >
                    <div className={stage === 'card_waiting' ? 'cf-card-float' : ''}>
                      <button
                        type="button"
                        onClick={triggerReveal}
                        onPointerMove={(e) => {
                          if (stage !== 'card_waiting') return;
                          const r = e.currentTarget.getBoundingClientRect();
                          setCardTilt({
                            px: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
                            py: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
                            active: true,
                          });
                        }}
                        onPointerLeave={() => setCardTilt({ px: 0.5, py: 0.5, active: false })}
                        aria-label="Flip glowing mystery card to reveal character"
                        className="relative h-[360px] w-[360px] sm:h-[405px] sm:w-[405px] flex items-center justify-center cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#E7C266] rounded-full"
                        style={
                          stage === 'card_waiting'
                            ? {
                                transform: `perspective(1300px) rotateX(${cardRx.toFixed(2)}deg) rotateY(${cardRy.toFixed(2)}deg)`,
                                transition: cardTilt.active
                                  ? 'transform 80ms ease-out'
                                  : 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1)',
                              }
                            : undefined
                        }
                      >
                        <svg
                          viewBox="0 0 500 500"
                          className="h-full w-full drop-shadow-[0_28px_48px_rgba(0,0,0,0.85)]"
                        >
                          <defs>
                            <radialGradient id="myst-sky" cx="50%" cy="34%" r="72%">
                              <stop offset="0%" stopColor="#5237A3" />
                              <stop offset="52%" stopColor="#2D1D66" />
                              <stop offset="100%" stopColor="#160D38" />
                            </radialGradient>
                            <linearGradient
                              id="myst-foil"
                              x1={`${(cardTilt.px * 45).toFixed(0)}%`}
                              y1="0%"
                              x2={`${(55 + cardTilt.px * 45).toFixed(0)}%`}
                              y2="100%"
                            >
                              <stop offset="0%" stopColor="#FFF4CC" />
                              <stop offset="45%" stopColor="#E2B857" />
                              <stop offset="82%" stopColor="#9B6E1D" />
                              <stop offset="100%" stopColor="#F2CE74" />
                            </linearGradient>
                            <linearGradient id="myst-crimson" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#D64A42" />
                              <stop offset="58%" stopColor="#9E1F28" />
                              <stop offset="100%" stopColor="#631018" />
                            </linearGradient>
                            <clipPath id="myst-clip">
                              <path d={geom.cardOuter} />
                            </clipPath>
                          </defs>

                          <g clipPath="url(#myst-clip)">
                            <path d={geom.cardOuter} fill="#2B1C63" />
                            <path d={geom.cardField} fill="url(#myst-sky)" />
                            <path d={geom.guilloche} fill="none" stroke="#E4C16B" strokeWidth="0.8" opacity="0.16" />

                            {[
                              [250, 94, 11],
                              [136, 178, 9.5],
                              [364, 178, 9.5],
                              [112, 314, 9.5],
                              [388, 314, 9.5],
                            ].map(([sx, sy, sr], idx) => (
                              <path
                                key={idx}
                                d={starPath(sx, sy, sr, sr * 0.42, 5)}
                                fill="url(#myst-crimson)"
                                stroke="url(#myst-foil)"
                                strokeWidth="1.2"
                              />
                            ))}

                            <circle cx="250" cy="256" r="108" fill="#1A1142" stroke="url(#myst-foil)" strokeWidth="3.2" />
                            <circle
                              cx="250"
                              cy="256"
                              r="98"
                              fill="none"
                              stroke="rgba(255,244,204,0.55)"
                              strokeWidth="1.1"
                              strokeDasharray="1.6 5"
                            />

                            {/* Anatomical Crimson-Gold Heraldic Frog Medallion */}
                            <g transform="translate(250, 232)">
                              <circle cx="0" cy="0" r="46" fill="#231654" stroke="url(#myst-foil)" strokeWidth="2.4" />
                              <g transform="translate(0, -1) scale(0.68)">
                                <HeraldicFrogGlyph
                                  fillUrl="url(#myst-crimson)"
                                  strokeColor="#F4D88A"
                                  eyeFill="#FFF0BC"
                                />
                              </g>
                            </g>

                            <g transform="translate(250, 304)">
                              <path
                                d="M -72,-10 L 72,-10 L 82,0 L 72,10 L -72,10 L -82,0 Z"
                                fill="#241654"
                                stroke="url(#myst-foil)"
                                strokeWidth="1.3"
                              />
                              <text
                                x="0"
                                y="4"
                                textAnchor="middle"
                                fill="#FFF3C6"
                                fontFamily="Cinzel, Georgia, serif"
                                fontSize="11.5"
                                fontWeight="700"
                                letterSpacing="3.8"
                              >
                                HONEYDUKES
                              </text>
                            </g>

                            <text
                              x="250"
                              y="338"
                              textAnchor="middle"
                              fill="#D9BC73"
                              fontFamily="Cormorant Garamond, Georgia, serif"
                              fontSize="12.5"
                              fontStyle="italic"
                              letterSpacing="1.2"
                            >
                              Famous Witches &amp; Wizards
                            </text>

                            <path d={geom.cardRuleOuter} fill="none" stroke="url(#myst-foil)" strokeWidth="2.4" />
                            <path
                              d={geom.cardLattice.diamondsPath}
                              fill="url(#myst-foil)"
                              stroke="#5A3D10"
                              strokeWidth="0.5"
                            />
                            {geom.cardLattice.beads.map((pt, idx) => (
                              <circle key={idx} cx={pt.x} cy={pt.y} r="1.9" fill="#FFF4CC" />
                            ))}
                            <path d={geom.cardRuleInner} fill="none" stroke="url(#myst-foil)" strokeWidth="2.2" />

                            <rect
                              x="0"
                              y="0"
                              width="500"
                              height="500"
                              fill="url(#myst-foil)"
                              opacity={cardTilt.active ? '0.18' : '0.05'}
                              style={{ mixBlendMode: 'screen' }}
                            />
                          </g>
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Interactive Seal Control & Stage Captions */}
              <div className="text-center space-y-2.5 min-h-[76px] flex flex-col items-center justify-center">
                {stage === 'sealed' && (
                  <div className="flex flex-col items-center gap-2">
                    <button
                      type="button"
                      onPointerDown={handleSealDown}
                      onPointerMove={handleSealMove}
                      onPointerUp={handleSealUp}
                      onClick={() => triggerUnseal()}
                      aria-label="Tear wax seal to open Chocolate Frog box"
                      className="inline-flex items-center gap-2.5 rounded-full border border-[#FFE48F]/75 bg-gradient-to-b from-[#B52835] to-[#74131D] px-6 py-2.5 shadow-[0_12px_30px_rgba(0,0,0,0.68)] hover:brightness-110 active:scale-95 cursor-grab active:cursor-grabbing"
                      style={
                        tearProgress > 0
                          ? { transform: `scale(${(1 + tearProgress * 0.0024).toFixed(3)})` }
                          : undefined
                      }
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#FFE8A3]" aria-hidden="true" />
                      <span className="font-display text-xs tracking-[0.18em] uppercase text-[#FFF1C2] font-semibold whitespace-nowrap">
                        {tearProgress > 10
                          ? `Cracking Wax Seal ${Math.round(tearProgress)}%`
                          : 'Break Wax Seal to Open'}
                      </span>
                    </button>
                    <p className="font-serif italic text-base sm:text-lg text-[#F4ECDC]/78">
                      Drag across the wax seal or click to unseal — keep an eye on the window!
                    </p>
                  </div>
                )}
                {stage === 'opening_show' && (
                  <p className="font-serif italic text-lg text-[#E7C266]">{caption}</p>
                )}
                {(stage === 'card_waiting' || stage === 'flipping') && pulledCard && (
                  <div className="space-y-2.5">
                    <p
                      className="font-sans text-xs tracking-[0.2em] uppercase font-semibold inline-flex items-center gap-2"
                      style={{ color: RARITY_META[pulledCard.rarity].color }}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: RARITY_META[pulledCard.rarity].dotColor }}
                        aria-hidden="true"
                      />
                      {RARITY_META[pulledCard.rarity].label} Aura Detected
                    </p>
                    <div>
                      <button
                        type="button"
                        onClick={triggerReveal}
                        disabled={stage === 'flipping'}
                        className="btn-crimson rounded-full px-6 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-70"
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

          {/* Stage 6: Full Card Reveal (Card flips cleanly inside its own 390px column — ZERO mirroring!) */}
          {stage === 'revealed' && pulledCard && pullMeta && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full">
              <div className="lg:col-span-7 flex justify-center">
                <div ref={revealedCardColRef} className="w-full max-w-[390px]">
                  <ChocolateFrogCardView
                    key={`pack-${pulledCard.id}-${collection.boxesOpened}`}
                    card={pulledCard}
                  />
                </div>
              </div>

              <div
                ref={revealedMetaColRef}
                className="lg:col-span-5 space-y-5 text-center lg:text-left"
              >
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
                  Collection progress:{' '}
                  <strong className="text-[#F4ECDC]">{uniqueOwnedCount}</strong> /{' '}
                  {readyCards.length} illustrated ·{' '}
                  <strong className="text-[#F4ECDC]">{collection.boxesOpened}</strong> box
                  {collection.boxesOpened === 1 ? '' : 'es'} opened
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
