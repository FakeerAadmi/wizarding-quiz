'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChocolateFrogCard as CardData } from '@/data/chocolateFrogCards';
import { assetPath } from '@/lib/assetPath';
import { downloadSvgAsPng } from '@/lib/exportSvg';
import { Download, RotateCw } from 'lucide-react';

interface Point {
  x: number;
  y: number;
}

const CX = 400;
const CY = 412;

/** Regular upright pentagon vertices (top apex at -90 deg, flat horizontal base). */
function pentagonVertices(radius: number, cx = CX, cy = CY): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i < 5; i++) {
    const angle = (-90 + i * 72) * (Math.PI / 180);
    pts.push({
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    });
  }
  return pts;
}

function pointsToPath(pts: Point[]): string {
  return `M ${pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ')} Z`;
}

/** Star polygon path (alternating outer/inner radii). */
function starPath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number,
  rotDeg = -90
): string {
  const coords: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (rotDeg + (i * 180) / points) * (Math.PI / 180);
    coords.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return `M ${coords.join(' L ')} Z`;
}

/** Word-wrap helper for crisp inline SVG reverse-face typography (exports cleanly to PNG). */
function wrapSvgText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function ChocolateFrogCardView({ card }: { card: CardData }) {
  const [flipped, setFlipped] = useState(false);
  const [shownSide, setShownSide] = useState<'front' | 'back'>('front');
  const [flipPhase, setFlipPhase] = useState<'idle' | 'out' | 'in'>('idle');
  const [flipDir, setFlipDir] = useState<1 | -1>(1);
  const [turnToken, setTurnToken] = useState(0);
  const [hoverTilt, setHoverTilt] = useState<{ active: boolean; px: number; py: number }>({
    active: false,
    px: 0.5,
    py: 0.5,
  });
  const [downloading, setDownloading] = useState<'front' | 'back' | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frontSvgRef = useRef<SVGSVGElement>(null);
  const backSvgRef = useRef<SVGSVGElement>(null);
  const timersRef = useRef<number[]>([]);

  const clearFlipTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearFlipTimers();
  }, []);

  const handleToggleFlip = () => {
    if (flipPhase !== 'idle') return;
    const nextFlipped = !flipped;
    const nextSide: 'front' | 'back' = nextFlipped ? 'back' : 'front';
    const dir: 1 | -1 = nextFlipped ? 1 : -1;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setFlipped(nextFlipped);
      setShownSide(nextSide);
      setFlipPhase('idle');
      return;
    }

    clearFlipTimers();
    setHoverTilt({ active: false, px: 0.5, py: 0.5 });
    setFlipped(nextFlipped);
    setFlipDir(dir);
    setTurnToken((n) => n + 1);
    setFlipPhase('out');

    const t1 = window.setTimeout(() => {
      setShownSide(nextSide);
      setFlipPhase('in');
      const t2 = window.setTimeout(() => {
        setFlipPhase('idle');
      }, 390);
      timersRef.current.push(t2);
    }, 240);
    timersRef.current.push(t1);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (flipPhase !== 'idle' || !stageRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setHoverTilt({ active: true, px, py });
  };

  const handlePointerLeave = () => {
    setHoverTilt({ active: false, px: 0.5, py: 0.5 });
  };

  // Concentric upright pentagon rings
  const outerVerts = useMemo(() => pentagonVertices(388), []);
  const outerPath = useMemo(() => pointsToPath(outerVerts), [outerVerts]);
  const ruleOuterPath = useMemo(() => pointsToPath(pentagonVertices(374)), []);
  const bandOuterPath = useMemo(() => pointsToPath(pentagonVertices(367)), []);
  const bandInnerPath = useMemo(() => pointsToPath(pentagonVertices(351)), []);
  const ruleInnerPath = useMemo(() => pointsToPath(pentagonVertices(344)), []);
  const fieldPath = useMemo(() => pointsToPath(pentagonVertices(340)), []);

  // Evenly distributed diamond-and-bead banknote lattice along all 5 edges
  const borderDecor = useMemo(() => {
    const ring = pentagonVertices(359);
    const diamonds: string[] = [];
    const beads: Point[] = [];
    const countPerEdge = 24;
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
      for (let i = 1; i < countPerEdge; i++) {
        const t = i / countPerEdge;
        const px = a.x + dx * t;
        const py = a.y + dy * t;
        if (i % 2 === 1) {
          const halfAlong = 5.4;
          const halfAcross = 4.5;
          diamonds.push(
            `M ${(px - ux * halfAlong).toFixed(1)},${(py - uy * halfAlong).toFixed(1)} ` +
              `L ${(px + nx * halfAcross).toFixed(1)},${(py + ny * halfAcross).toFixed(1)} ` +
              `L ${(px + ux * halfAlong).toFixed(1)},${(py + uy * halfAlong).toFixed(1)} ` +
              `L ${(px - nx * halfAcross).toFixed(1)},${(py - ny * halfAcross).toFixed(1)} Z`
          );
        } else {
          beads.push({ x: px, y: py });
        }
      }
    }
    return { diamondsPath: diamonds.join(' '), beads, vertices: ring };
  }, []);

  // Background radiating banknote starburst guilloché behind arch
  const guillochePath = useMemo(() => {
    const parts: string[] = [];
    const cx = 400;
    const cy = 365;
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const r1 = 80;
      const r2 = i % 2 === 0 ? 370 : 285;
      parts.push(
        `M ${(cx + r1 * Math.cos(a)).toFixed(1)},${(cy + r1 * Math.sin(a)).toFixed(1)} ` +
          `L ${(cx + r2 * Math.cos(a)).toFixed(1)},${(cy + r2 * Math.sin(a)).toFixed(1)}`
      );
    }
    for (let ring = 0; ring < 6; ring++) {
      const rBase = 165 + ring * 26;
      const phase = ring * 0.25;
      const pts: string[] = [];
      for (let s = 0; s <= 120; s++) {
        const t = (s / 120) * Math.PI * 2;
        const mod = 1 + 0.055 * Math.sin(16 * t + phase);
        pts.push(
          `${(cx + rBase * mod * Math.cos(t)).toFixed(1)},${(cy + rBase * mod * Math.sin(t)).toFixed(1)}`
        );
      }
      parts.push(`M ${pts.join(' L ')} Z`);
    }
    return parts.join(' ');
  }, []);

  // Engraved castle brickwork courses for left & right Gothic walls
  const brickLines = useMemo(() => {
    const mortar: string[] = [];
    const rowH = 14;
    const startY = 446;
    const endY = 696;
    for (const side of [
      { x0: 24, x1: 232 },
      { x0: 568, x1: 776 },
    ]) {
      let row = 0;
      for (let y = startY; y <= endY; y += rowH) {
        mortar.push(`M ${side.x0},${y} L ${side.x1},${y}`);
        const offset = row % 2 === 0 ? 0 : 14;
        for (let x = side.x0 + offset; x <= side.x1; x += 28) {
          mortar.push(`M ${x},${y} L ${x},${Math.min(endY, y + rowH)}`);
        }
        row++;
      }
    }
    return mortar.join(' ');
  }, []);

  // Symmetrical chevron/barley-twist flutes on left & right gold columns
  const columnFlutesPath = useMemo(() => {
    const segs: string[] = [];
    for (const cx of [238, 562]) {
      for (let y = 342; y < 614; y += 16) {
        segs.push(`M ${cx - 11},${y} L ${cx + 11},${y + 11}`);
      }
    }
    return segs.join(' ');
  }, []);

  // Symmetrical starfield across the upper sky & flanks
  const skyStars = useMemo(() => {
    const pairs: Array<{ x: number; y: number; r: number; pts: number }> = [
      { x: 400, y: 78, r: 9.5, pts: 8 },
      { x: 344, y: 120, r: 10.5, pts: 5 },
      { x: 300, y: 158, r: 7.5, pts: 8 },
      { x: 256, y: 196, r: 9, pts: 5 },
      { x: 204, y: 232, r: 13.5, pts: 5 },
      { x: 146, y: 268, r: 8.5, pts: 8 },
      { x: 104, y: 318, r: 10.5, pts: 5 },
      { x: 198, y: 306, r: 6.5, pts: 5 },
      { x: 162, y: 360, r: 9, pts: 5 },
      { x: 124, y: 396, r: 5.5, pts: 8 },
    ];
    const all: Array<{ d: string; key: string }> = [];
    for (const s of pairs) {
      all.push({
        d: starPath(s.x, s.y, s.r, s.r * (s.pts === 8 ? 0.36 : 0.44), s.pts),
        key: `L-${s.x}-${s.y}`,
      });
      if (s.x !== 400) {
        const mx = 800 - s.x;
        all.push({
          d: starPath(mx, s.y, s.r, s.r * (s.pts === 8 ? 0.36 : 0.44), s.pts),
          key: `R-${mx}-${s.y}`,
        });
      }
    }
    return all;
  }, []);

  // Small gilded sparkle dots around sky
  const starDust: Array<[number, number, number]> = [
    [372, 108, 1.8], [428, 108, 1.8], [318, 198, 1.7], [482, 198, 1.7],
    [262, 166, 1.9], [538, 166, 1.9], [176, 250, 2.0], [624, 250, 2.0],
    [136, 304, 1.6], [664, 304, 1.6], [88, 360, 2.0], [712, 360, 2.0],
    [194, 390, 1.7], [606, 390, 1.7], [220, 254, 1.6], [580, 254, 1.6],
    [364, 152, 1.5], [436, 152, 1.5], [146, 336, 1.5], [654, 336, 1.5],
  ];

  const bioLines = useMemo(() => wrapSvgText(card.bio, 54), [card.bio]);

  const handleDownload = async (side: 'front' | 'back') => {
    const svgEl = side === 'front' ? frontSvgRef.current : backSvgRef.current;
    if (!svgEl) return;
    setDownloading(side);
    try {
      await downloadSvgAsPng(
        svgEl,
        `chocolate-frog-${card.cardNumber}-${card.id}-${side}.png`,
        1600,
        1560
      );
    } finally {
      setDownloading(null);
    }
  };

  // Portrait aperture path (pointed Gothic cusped arch opening)
  const aperturePath =
    'M 250,626 L 250,368 C 250,318 286,274 334,254 C 364,242 388,214 400,194 ' +
    'C 412,214 436,242 466,254 C 514,274 550,318 550,368 L 550,626 Z';

  // Curled Gothic crocket leaves along outer slope of ogee arch
  const crocketCoords: Array<{ x: number; y: number; rot: number }> = [
    { x: 263, y: 318, rot: -52 },
    { x: 282, y: 284, rot: -45 },
    { x: 309, y: 256, rot: -38 },
    { x: 342, y: 234, rot: -32 },
    { x: 368, y: 208, rot: -48 },
    { x: 384, y: 182, rot: -58 },
  ];

  const renderCard = (side: 'front' | 'back') => {
    const isFront = side === 'front';
    const prefix = isFront ? 'cf-front' : 'cf-back';
    const svgRef = isFront ? frontSvgRef : backSvgRef;
    const g = (name: string) => `url(#${prefix}-${name})`;

    const renderSharedDefs = () => (
      <defs>
        <clipPath id={`${prefix}-outer-clip`}>
          <path d={outerPath} />
        </clipPath>
        <clipPath id={`${prefix}-field-clip`}>
          <path d={fieldPath} />
        </clipPath>
        <clipPath id={`${prefix}-aperture-clip`}>
          <path d={aperturePath} />
        </clipPath>

        {/* Deep royal-indigo sky gradient */}
        <radialGradient id={`${prefix}-sky`} cx="50%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#5237A3" />
          <stop offset="48%" stopColor="#31206B" />
          <stop offset="100%" stopColor="#180F3E" />
        </radialGradient>

        {/* Rarity-tiered metallic antique-gold & holographic foil gradients */}
        {(() => {
          const isStatic = card.rarity === 'common';
          const px = hoverTilt.active ? hoverTilt.px : 0.5;
          const py = hoverTilt.active ? hoverTilt.py : 0.35;
          const x1 = isStatic ? '0%' : `${(px * 45 - 12).toFixed(1)}%`;
          const y1 = isStatic ? '0%' : `${(py * 45 - 12).toFixed(1)}%`;
          const x2 = isStatic ? '100%' : `${(58 + px * 52).toFixed(1)}%`;
          const y2 = isStatic ? '100%' : `${(58 + py * 52).toFixed(1)}%`;
          const sCenter = Math.max(20, Math.min(80, px * 100));
          const off = (d: number) => `${Math.max(0, Math.min(100, sCenter + d)).toFixed(0)}%`;

          if (card.rarity === 'uncommon') {
            return (
              <>
                <linearGradient id={`${prefix}-gold-main`} x1={x1} y1={y1} x2={x2} y2={y2}>
                  <stop offset="0%" stopColor="#D7AE4C" />
                  <stop offset={off(-24)} stopColor="#B8882C" />
                  <stop offset={off(-4)} stopColor="#FFF5CC" />
                  <stop offset={off(12)} stopColor="#FFE48F" />
                  <stop offset={off(30)} stopColor="#C49434" />
                  <stop offset="100%" stopColor="#E4BF64" />
                </linearGradient>
                <linearGradient id={`${prefix}-gold-hi`} x1={x1} y1="0%" x2={x2} y2="100%">
                  <stop offset="0%" stopColor="#FFF5CE" />
                  <stop offset={off(0)} stopColor="#FFFDF0" />
                  <stop offset="60%" stopColor="#E7C264" />
                  <stop offset="100%" stopColor="#AD7F28" />
                </linearGradient>
                <linearGradient id={`${prefix}-gold-deep`} x1={x1} y1="0%" x2={x2} y2="0%">
                  <stop offset="0%" stopColor="#8E641B" />
                  <stop offset={off(0)} stopColor="#E8C268" />
                  <stop offset="100%" stopColor="#7B5414" />
                </linearGradient>
                <linearGradient id={`${prefix}-gold-col`} x1="0%" y1={y1} x2="100%" y2={y2}>
                  <stop offset="0%" stopColor="#8A6118" />
                  <stop offset="28%" stopColor="#FFF1BE" />
                  <stop offset="56%" stopColor="#D6AD49" />
                  <stop offset="82%" stopColor="#9A6D1F" />
                  <stop offset="100%" stopColor="#6D4B12" />
                </linearGradient>
              </>
            );
          }

          if (card.rarity === 'rare') {
            return (
              <>
                <linearGradient id={`${prefix}-gold-main`} x1={x1} y1={y1} x2={x2} y2={y2}>
                  <stop offset="0%" stopColor="#DFB44E" />
                  <stop offset={off(-26)} stopColor="#9DD4FF" />
                  <stop offset={off(-6)} stopColor="#FFF9E0" />
                  <stop offset={off(12)} stopColor="#DFB6FF" />
                  <stop offset={off(28)} stopColor="#F8C2D6" />
                  <stop offset="100%" stopColor="#C99A36" />
                </linearGradient>
                <linearGradient id={`${prefix}-gold-hi`} x1={x1} y1="0%" x2={x2} y2="100%">
                  <stop offset="0%" stopColor="#FFF6D6" />
                  <stop offset={off(-10)} stopColor="#B4E2FF" />
                  <stop offset={off(8)} stopColor="#FFFDF4" />
                  <stop offset={off(26)} stopColor="#E3BAFF" />
                  <stop offset="100%" stopColor="#BC8C2D" />
                </linearGradient>
                <linearGradient id={`${prefix}-gold-deep`} x1={x1} y1="0%" x2={x2} y2="0%">
                  <stop offset="0%" stopColor="#856224" />
                  <stop offset={off(-10)} stopColor="#9AC8F5" />
                  <stop offset={off(10)} stopColor="#E8C678" />
                  <stop offset="100%" stopColor="#705121" />
                </linearGradient>
                <linearGradient id={`${prefix}-gold-col`} x1="0%" y1={y1} x2="100%" y2={y2}>
                  <stop offset="0%" stopColor="#7E5D1E" />
                  <stop offset="28%" stopColor="#FFF4CC" />
                  <stop offset="52%" stopColor="#B5DCFF" />
                  <stop offset="76%" stopColor="#DFBC68" />
                  <stop offset="100%" stopColor="#6D4B12" />
                </linearGradient>
              </>
            );
          }

          if (card.rarity === 'ultra_rare') {
            return (
              <>
                <linearGradient id={`${prefix}-gold-main`} x1={x1} y1={y1} x2={x2} y2={y2}>
                  <stop offset="0%" stopColor="#FFD45A" />
                  <stop offset={off(-32)} stopColor="#FF7EA8" />
                  <stop offset={off(-16)} stopColor="#FFE98E" />
                  <stop offset={off(0)} stopColor="#FFFCE8" />
                  <stop offset={off(16)} stopColor="#6CF0C2" />
                  <stop offset={off(32)} stopColor="#72C4FF" />
                  <stop offset={off(46)} stopColor="#C78EFF" />
                  <stop offset="100%" stopColor="#E7B94B" />
                </linearGradient>
                <linearGradient id={`${prefix}-gold-hi`} x1={x1} y1="0%" x2={x2} y2="100%">
                  <stop offset="0%" stopColor="#FFE88A" />
                  <stop offset={off(-22)} stopColor="#FF9DC0" />
                  <stop offset={off(-4)} stopColor="#FFFFFF" />
                  <stop offset={off(14)} stopColor="#8BF8D6" />
                  <stop offset={off(32)} stopColor="#8ED0FF" />
                  <stop offset="100%" stopColor="#C794FF" />
                </linearGradient>
                <linearGradient id={`${prefix}-gold-deep`} x1={x1} y1="0%" x2={x2} y2="0%">
                  <stop offset="0%" stopColor="#9C6A22" />
                  <stop offset={off(-14)} stopColor="#D96B96" />
                  <stop offset={off(8)} stopColor="#67C9B0" />
                  <stop offset="100%" stopColor="#7A5BA8" />
                </linearGradient>
                <linearGradient id={`${prefix}-gold-col`} x1="0%" y1={y1} x2="100%" y2={y2}>
                  <stop offset="0%" stopColor="#8C5D1B" />
                  <stop offset="22%" stopColor="#FF9BB8" />
                  <stop offset="44%" stopColor="#FFFCE6" />
                  <stop offset="66%" stopColor="#7BF0CA" />
                  <stop offset="84%" stopColor="#7AC5FF" />
                  <stop offset="100%" stopColor="#754FA0" />
                </linearGradient>
              </>
            );
          }

          // Common: classic matte antique gold (zero holographic effect)
          return (
            <>
              <linearGradient id={`${prefix}-gold-main`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F5DC8E" />
                <stop offset="32%" stopColor="#D7AE4C" />
                <stop offset="56%" stopColor="#F2D785" />
                <stop offset="82%" stopColor="#AE8028" />
                <stop offset="100%" stopColor="#DFBA60" />
              </linearGradient>
              <linearGradient id={`${prefix}-gold-hi`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFF2C2" />
                <stop offset="48%" stopColor="#E4BE5E" />
                <stop offset="100%" stopColor="#AC7E26" />
              </linearGradient>
              <linearGradient id={`${prefix}-gold-deep`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8E641B" />
                <stop offset="50%" stopColor="#CFA544" />
                <stop offset="100%" stopColor="#7B5414" />
              </linearGradient>
              <linearGradient id={`${prefix}-gold-col`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8A6118" />
                <stop offset="28%" stopColor="#F6DF96" />
                <stop offset="54%" stopColor="#D6AD49" />
                <stop offset="82%" stopColor="#9A6D1F" />
                <stop offset="100%" stopColor="#6D4B12" />
              </linearGradient>
            </>
          );
        })()}
        <linearGradient id={`${prefix}-nameplate-bg`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F7EAC8" />
          <stop offset="50%" stopColor="#EAD29E" />
          <stop offset="100%" stopColor="#DFC080" />
        </linearGradient>

        {/* Castle stone & cobalt turret gradients */}
        <linearGradient id={`${prefix}-wall-shade`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#EFE3C3" />
          <stop offset="45%" stopColor="#DAC89B" />
          <stop offset="100%" stopColor="#B8A276" />
        </linearGradient>
        <linearGradient id={`${prefix}-spire-blue`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1D3264" />
          <stop offset="36%" stopColor="#5880C8" />
          <stop offset="72%" stopColor="#284688" />
          <stop offset="100%" stopColor="#15234A" />
        </linearGradient>
        <linearGradient id={`${prefix}-window-glass`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2A2750" />
          <stop offset="65%" stopColor="#141226" />
          <stop offset="100%" stopColor="#0D0B18" />
        </linearGradient>
        <linearGradient id={`${prefix}-frog-crimson`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D64A42" />
          <stop offset="55%" stopColor="#9E1F28" />
          <stop offset="100%" stopColor="#631018" />
        </linearGradient>

        {/* Soft recessed portrait arch vignette */}
        <radialGradient id={`${prefix}-arch-vignette`} cx="50%" cy="46%" r="58%">
          <stop offset="64%" stopColor="#0B0714" stopOpacity="0" />
          <stop offset="100%" stopColor="#0B0714" stopOpacity="0.62" />
        </radialGradient>

        {/* Subtle architectural shadow */}
        <filter id={`${prefix}-soft-shadow`} x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#0B061A" floodOpacity="0.65" />
        </filter>
      </defs>
    );

    const renderPentagonFrame = () => (
      <g>
        <path d={ruleOuterPath} fill="none" stroke={g('gold-hi')} strokeWidth="2.4" />
        <path d={bandOuterPath} fill="none" stroke={g('gold-main')} strokeWidth="1.5" opacity="0.92" />
        <path d={bandInnerPath} fill="none" stroke={g('gold-main')} strokeWidth="1.5" opacity="0.92" />
        <path d={borderDecor.diamondsPath} fill={g('gold-main')} stroke="#5E4012" strokeWidth="0.6" />
        {borderDecor.beads.map((pt, i) => (
          <circle key={i} cx={pt.x} cy={pt.y} r="2.4" fill={g('gold-hi')} stroke="#5E4012" strokeWidth="0.55" />
        ))}
        <path d={ruleInnerPath} fill="none" stroke={g('gold-hi')} strokeWidth="2.6" />
        {borderDecor.vertices.map((v, i) => (
          <g key={i}>
            <circle cx={v.x} cy={v.y} r="7.5" fill="#2A1B61" stroke={g('gold-hi')} strokeWidth="1.8" />
            <path d={starPath(v.x, v.y, 5.5, 2.2, 4, 45)} fill={g('gold-hi')} />
            {card.rarity === 'ultra_rare' && (
              <path
                d={starPath(v.x, v.y, 14, 2.1, 4, 0)}
                fill="#FFFDF2"
                className="cf-star-glint"
                style={{ animationDelay: `${i * 0.62}s` }}
              />
            )}
          </g>
        ))}
        {card.rarity === 'ultra_rare' && (
          <path
            d={starPath(400, 97, 17, 2.4, 4, 0)}
            fill="#FFFDF2"
            className="cf-star-glint"
            style={{ animationDelay: '0.35s' }}
          />
        )}
      </g>
    );

    const renderLocalLancet = (wx: number, wy: number, w: number, h: number, key: string) => {
      const hw = w / 2;
      const archTop = wy;
      const shoulder = wy + h * 0.34;
      const bot = wy + h;
      const path =
        `M ${wx - hw},${bot} L ${wx - hw},${shoulder} ` +
        `Q ${wx - hw},${archTop + 10} ${wx},${archTop} ` +
        `Q ${wx + hw},${archTop + 10} ${wx + hw},${shoulder} L ${wx + hw},${bot} Z`;
      return (
        <g key={key}>
          <path d={path} fill="#2B2138" stroke="#BFA980" strokeWidth="2.6" />
          <path d={path} fill={g('window-glass')} stroke="#524168" strokeWidth="1.4" />
          <line x1={wx} y1={archTop + 6} x2={wx} y2={bot - 2} stroke="#8B7C5E" strokeWidth="1.2" opacity="0.72" />
          <line x1={wx - hw + 3} y1={shoulder + 12} x2={wx + hw - 3} y2={shoulder + 12} stroke="#8B7C5E" strokeWidth="1.2" opacity="0.72" />
          <line x1={wx - hw + 3} y1={shoulder + 28} x2={wx + hw - 3} y2={shoulder + 28} stroke="#8B7C5E" strokeWidth="1.1" opacity="0.65" />
          <rect x={wx - hw - 4} y={bot - 1} width={w + 8} height={6} rx="1.2" fill="#D5C194" stroke="#85704A" strokeWidth="1" />
          <line x1={wx} y1={archTop - 9} x2={wx} y2={archTop} stroke="#8C7448" strokeWidth="1.8" />
          <circle cx={wx} cy={archTop - 11} r="2.2" fill="#D6BA73" />
        </g>
      );
    };

    const renderLocalTurret = (tx: number, key: string) => {
      const bodyW = 46;
      const bodyTop = 368;
      const roofPeak = 290;
      const roofBase = 374;
      return (
        <g key={key}>
          <rect x={tx - bodyW / 2} y={bodyTop} width={bodyW} height={290} fill={g('wall-shade')} stroke="#7A6542" strokeWidth="1.4" />
          <line x1={tx + bodyW * 0.16} y1={bodyTop} x2={tx + bodyW * 0.16} y2={660} stroke="#8D764E" strokeWidth="0.9" opacity="0.45" />
          <rect x={tx - 3.5} y={394} width={7} height={24} rx="3.5" fill="#1C1830" stroke="#A69168" strokeWidth="1" />
          <rect x={tx - bodyW / 2 - 4} y={roofBase - 2} width={bodyW + 8} height={11} rx="1" fill="#C9B382" stroke="#7A6542" strokeWidth="1.2" />
          {[-16, -8, 0, 8, 16].map((ox) => (
            <line key={ox} x1={tx + ox} y1={roofBase - 1} x2={tx + ox} y2={roofBase + 8} stroke="#6E5A38" strokeWidth="1.1" />
          ))}
          <path
            d={`M ${tx},${roofPeak} L ${tx + bodyW / 2 + 10},${roofBase} Q ${tx},${roofBase + 6} ${tx - bodyW / 2 - 10},${roofBase} Z`}
            fill={g('spire-blue')}
            stroke="#19284F"
            strokeWidth="1.5"
          />
          {[318, 336, 354].map((ry, i) => {
            const half = 8 + i * 7.5;
            return (
              <path key={ry} d={`M ${tx - half},${ry} Q ${tx},${ry + 3} ${tx + half},${ry}`} fill="none" stroke="#7EA0DC" strokeWidth="0.9" opacity="0.45" />
            );
          })}
          <line x1={tx} y1={roofPeak - 17} x2={tx} y2={roofPeak + 2} stroke={g('gold-main')} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx={tx} cy={roofPeak - 12} r="3.4" fill={g('gold-hi')} stroke="#6B4D18" strokeWidth="0.9" />
        </g>
      );
    };

    const renderLocalStatuette = (sx: number, sy: number, mirror: boolean, key: string) => (
      <g key={key} transform={`translate(${sx},${sy}) scale(${mirror ? -1 : 1},1)`} filter={g('soft-shadow')}>
        <rect x="-13" y="-6" width="26" height="6" rx="1.2" fill={g('gold-deep')} stroke="#5E4012" strokeWidth="1" />
        <path d="M -10,-6 C -11,-24 -9,-40 -6,-52 L 6,-52 C 9,-40 12,-24 11,-6 Z" fill={g('gold-main')} stroke="#5E4012" strokeWidth="1.15" />
        <path d="M -3,-8 L -2,-46 M 3,-8 L 4,-44" stroke="#6E4D19" strokeWidth="0.9" opacity="0.7" />
        <path d="M 5,-47 L 14,-37" stroke={g('gold-hi')} strokeWidth="4.2" strokeLinecap="round" />
        <line x1="14" y1="-56" x2="12" y2="-10" stroke={g('gold-hi')} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="14" cy="-58" r="2.2" fill="#FFF0BD" />
        <path d="M -9,-48 Q 0,-56 9,-48 L 6,-42 L -6,-42 Z" fill={g('gold-hi')} stroke="#5E4012" strokeWidth="0.9" />
        <circle cx="0" cy="-57" r="5.2" fill={g('gold-hi')} stroke="#5E4012" strokeWidth="0.9" />
        <path d="M -7,-61 Q 0,-63 7,-61 L 0,-72 Z" fill={g('gold-main')} stroke="#5E4012" strokeWidth="0.9" />
      </g>
    );

    const renderLocalCrocket = (x: number, y: number, rot: number, mirror: boolean, key: string) => (
      <g key={key} transform={`translate(${mirror ? 800 - x : x},${y}) scale(${mirror ? -1 : 1},1) rotate(${rot})`}>
        <path
          d="M 0,4 C -6,-2 -13,-4 -15,-12 C -16,-17 -9,-19 -6,-14 C -3,-9 -1,-4 4,0 Z"
          fill={g('gold-hi')}
          stroke="#5E4012"
          strokeWidth="1.05"
        />
        <path d="M -1,-2 Q -7,-7 -10,-12" fill="none" stroke="#6B4D18" strokeWidth="0.8" />
      </g>
    );

    if (isFront) {
      return (
        <svg
          ref={svgRef}
          viewBox="0 0 800 780"
          className="w-full h-full overflow-visible"
          style={{ filter: 'drop-shadow(0 28px 46px rgba(10, 6, 26, 0.56))' }}
          role="img"
          aria-label={`${card.name} pentagonal Chocolate Frog collector card front`}
        >
          {renderSharedDefs()}
          <g clipPath={`url(#${prefix}-outer-clip)`}>
            <path d={outerPath} fill="#2B1C63" />
            <g clipPath={`url(#${prefix}-field-clip)`}>
              <rect x="0" y="0" width="800" height="780" fill={g('sky')} />
              <path d={guillochePath} fill="none" stroke="#E4C16B" strokeWidth="0.85" opacity="0.14" />
              {skyStars.map((s) => (
                <path key={s.key} d={s.d} fill={g('gold-main')} stroke="#5D3F12" strokeWidth="0.5" opacity="0.95" />
              ))}
              {starDust.map(([dx, dy, dr], idx) => (
                <circle key={idx} cx={dx} cy={dy} r={dr} fill="#F8E4A8" opacity="0.72" />
              ))}

              {/* Flanking Gothic stone castle walls */}
              <rect x="24" y="446" width="214" height="252" fill={g('wall-shade')} stroke="#7A6542" strokeWidth="1.2" />
              <rect x="562" y="446" width="214" height="252" fill={g('wall-shade')} stroke="#7A6542" strokeWidth="1.2" />
              <path d={brickLines} fill="none" stroke="#8F7951" strokeWidth="0.8" opacity="0.46" />
              <g fill={g('wall-shade')} stroke="#7A6542" strokeWidth="1.15">
                {[28, 56, 84, 112, 168, 196].map((bx) => (
                  <rect key={`L-${bx}`} x={bx} y="430" width="18" height="18" rx="0.8" />
                ))}
                {[586, 614, 642, 698, 726, 754].map((bx) => (
                  <rect key={`R-${bx}`} x={bx} y="430" width="18" height="18" rx="0.8" />
                ))}
                <rect x="24" y="444" width="214" height="6" fill="#C9B382" />
                <rect x="562" y="444" width="214" height="6" fill="#C9B382" />
                <rect x="24" y="556" width="214" height="6" fill="#C9B382" />
                <rect x="562" y="556" width="214" height="6" fill="#C9B382" />
              </g>

              {renderLocalTurret(148, 'turret-left')}
              {renderLocalTurret(652, 'turret-right')}

              {renderLocalLancet(148, 466, 28, 66, 'win-lt')}
              {renderLocalLancet(148, 576, 30, 74, 'win-lb')}
              {renderLocalLancet(198, 480, 22, 54, 'win-l-in')}
              {renderLocalLancet(652, 466, 28, 66, 'win-rt')}
              {renderLocalLancet(652, 576, 30, 74, 'win-rb')}
              {renderLocalLancet(602, 480, 22, 54, 'win-r-in')}

              <rect x="24" y="648" width="752" height="84" fill="#23174E" opacity="0.94" />
              <line x1="24" y1="648" x2="776" y2="648" stroke={g('gold-main')} strokeWidth="1.5" opacity="0.7" />
            </g>

            {/* Portrait Aperture inside Gothic Ogee Arch */}
            <g clipPath={`url(#${prefix}-aperture-clip)`}>
              <rect x="244" y="188" width="312" height="444" fill="#0C0515" />
              {card.portraitPath ? (
                <image
                  href={assetPath(card.portraitPath)}
                  x="248"
                  y="232"
                  width="304"
                  height="402"
                  preserveAspectRatio="xMidYMin slice"
                />
              ) : null}
              <rect x="244" y="188" width="312" height="444" fill={g('arch-vignette')} />
              <path d={aperturePath} fill="none" stroke="#0C0515" strokeWidth="6" opacity="0.58" />
            </g>

            {/* Ornate Gold Gothic Ogee Arch Frame */}
            <g filter={g('soft-shadow')}>
              <path
                d="M 244,368 C 244,312 280,266 332,246 C 362,234 388,204 400,178 C 412,204 438,234 468,246 C 520,266 556,312 556,368"
                fill="none"
                stroke="#5E4012"
                strokeWidth="19"
                strokeLinecap="round"
              />
              <path
                d="M 244,368 C 244,312 280,266 332,246 C 362,234 388,204 400,178 C 412,204 438,234 468,246 C 520,266 556,312 556,368"
                fill="none"
                stroke={g('gold-main')}
                strokeWidth="13.5"
                strokeLinecap="round"
              />
              <path
                d="M 244,368 C 244,312 280,266 332,246 C 362,234 388,204 400,178 C 412,204 438,234 468,246 C 520,266 556,312 556,368"
                fill="none"
                stroke="#FFF1BE"
                strokeWidth="2.1"
                opacity="0.72"
              />
              {[
                'M 253,344 Q 268,340 264,322',
                'M 264,318 Q 282,316 282,296',
                'M 284,292 Q 302,294 307,274',
                'M 310,270 Q 328,274 336,256',
                'M 547,344 Q 532,340 536,322',
                'M 536,318 Q 518,316 518,296',
                'M 516,292 Q 498,294 493,274',
                'M 490,270 Q 472,274 464,256',
              ].map((d, i) => (
                <path key={i} d={d} fill="none" stroke={g('gold-hi')} strokeWidth="4.2" strokeLinecap="round" />
              ))}
              {crocketCoords.map((c, i) => (
                <React.Fragment key={i}>
                  {renderLocalCrocket(c.x, c.y, c.rot, false, `cL-${i}`)}
                  {renderLocalCrocket(c.x, c.y, c.rot, true, `cR-${i}`)}
                </React.Fragment>
              ))}

              {/* Crown Fleur-de-Lis / Acanthus Apex Finial */}
              <g transform="translate(400,180)">
                <rect x="-6.5" y="-26" width="13" height="28" rx="2" fill={g('gold-col')} stroke="#5E4012" strokeWidth="1.2" />
                <rect x="-24" y="-32" width="48" height="9" rx="4.5" fill={g('gold-hi')} stroke="#5E4012" strokeWidth="1.2" />
                <path d="M 0,-78 C 12,-62 12,-44 7,-32 L -7,-32 C -12,-44 -12,-62 0,-78 Z" fill={g('gold-hi')} stroke="#5E4012" strokeWidth="1.3" />
                <line x1="0" y1="-68" x2="0" y2="-36" stroke="#7A561A" strokeWidth="1.1" />
                <path d="M -6,-32 C -26,-36 -38,-56 -24,-64 C -15,-69 -11,-56 -16,-50 C -20,-45 -13,-40 -6,-44 Z" fill={g('gold-main')} stroke="#5E4012" strokeWidth="1.2" />
                <path d="M 6,-32 C 26,-36 38,-56 24,-64 C 15,-69 11,-56 16,-50 C 20,-45 13,-40 6,-44 Z" fill={g('gold-main')} stroke="#5E4012" strokeWidth="1.2" />
                <circle cx="-18" cy="-20" r="5" fill={g('gold-main')} stroke="#5E4012" strokeWidth="1" />
                <circle cx="18" cy="-20" r="5" fill={g('gold-main')} stroke="#5E4012" strokeWidth="1" />
                <path d={starPath(0, -83, 6, 2.3, 4, 0)} fill="#FFF0BC" stroke="#5E4012" strokeWidth="0.6" />
              </g>
            </g>

            {/* Left & Right Engraved Antique-Gold Columns */}
            {[238, 562].map((cx) => (
              <g key={`col-${cx}`} filter={g('soft-shadow')}>
                <rect x={cx - 12} y="340" width="24" height="284" fill={g('gold-col')} stroke="#5E4012" strokeWidth="1.4" />
                {[350, 476, 608].map((ry) => (
                  <rect key={ry} x={cx - 15} y={ry} width="30" height="6" rx="2.5" fill={g('gold-hi')} stroke="#5E4012" strokeWidth="1" />
                ))}
                <path d={`M ${cx - 16},340 L ${cx - 21},328 L ${cx + 21},328 L ${cx + 16},340 Z`} fill={g('gold-hi')} stroke="#5E4012" strokeWidth="1.2" />
                <rect x={cx - 18} y="620" width="36" height="10" rx="1.5" fill={g('gold-hi')} stroke="#5E4012" strokeWidth="1.1" />
                <rect x={cx - 22} y="630" width="44" height="12" rx="1.5" fill={g('gold-deep')} stroke="#5E4012" strokeWidth="1.1" />
                <rect x={cx - 26} y="642" width="52" height="10" rx="1.5" fill={g('gold-main')} stroke="#5E4012" strokeWidth="1.1" />
              </g>
            ))}
            <path d={columnFlutesPath} fill="none" stroke="#684814" strokeWidth="1.6" opacity="0.58" />

            {renderLocalStatuette(238, 329, false, 'stat-left')}
            {renderLocalStatuette(562, 329, true, 'stat-right')}

            {/* Engraved Nameplate Cartouche Banner */}
            <g filter={g('soft-shadow')}>
              <rect x="206" y="614" width="388" height="48" rx="4" fill={g('gold-main')} stroke="#5E4012" strokeWidth="1.8" />
              <rect x="213" y="620" width="374" height="36" rx="2" fill={g('nameplate-bg')} stroke="#7A561A" strokeWidth="1.2" />
              {[[221, 627], [579, 627], [221, 649], [579, 649]].map(([rx, ry], i) => (
                <circle key={i} cx={rx} cy={ry} r="2.2" fill="#9E7328" />
              ))}
              <text
                x="400"
                y="646"
                textAnchor="middle"
                fill="#261A10"
                fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                fontSize="26"
                fontWeight="700"
                letterSpacing="1.2"
              >
                {card.name}
              </text>
            </g>

            <text
              x="400"
              y="680"
              textAnchor="middle"
              fill={g('gold-hi')}
              fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
              fontSize="11.5"
              fontWeight="600"
              letterSpacing="4"
              opacity="0.94"
            >
              {`#${card.cardNumber}  ·  ${card.years.toUpperCase()}`}
            </text>

            {renderPentagonFrame()}
          </g>
        </svg>
      );
    }

    return (
      <svg
        ref={svgRef}
        viewBox="0 0 800 780"
        className="w-full h-full overflow-visible"
        role="img"
        aria-label={`${card.name} pentagonal Chocolate Frog collector card reverse`}
      >
        {renderSharedDefs()}
        <g clipPath={`url(#${prefix}-outer-clip)`}>
          <path d={outerPath} fill="#2B1C63" />
          <g clipPath={`url(#${prefix}-field-clip)`}>
            <rect x="0" y="0" width="800" height="780" fill={g('sky')} />
            {/* Enriched banknote guilloché backdrop */}
            <path d={guillochePath} fill="none" stroke="#E4C16B" strokeWidth="0.9" opacity="0.15" />

            {/* Subtle spandrel constellation hairlines connecting the 5 stars */}
            <g stroke="#E4C16B" strokeWidth="0.8" strokeDasharray="3 5" opacity="0.34" fill="none">
              <path d="M 400,106 L 194,262 L 142,514 M 400,106 L 606,262 L 658,514" />
            </g>

            {/* Symmetrical curled Gothic corner flourishes inside outer spandrels */}
            {[
              { x: 400, y: 106, s: 1 },
              { x: 194, y: 262, s: 0.85 },
              { x: 606, y: 262, s: 0.85 },
              { x: 142, y: 514, s: 0.85 },
              { x: 658, y: 514, s: 0.85 },
            ].map((sp, i) => (
              <g key={`fl-${i}`} transform={`translate(${sp.x},${sp.y}) scale(${sp.s})`} opacity="0.78">
                <path
                  d="M -28,0 C -22,-10 -16,-14 -12,-6 M 28,0 C 22,-10 16,-14 12,-6"
                  fill="none"
                  stroke={g('gold-hi')}
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
                <circle cx="-31" cy="2" r="2" fill={g('gold-hi')} />
                <circle cx="31" cy="2" r="2" fill={g('gold-hi')} />
              </g>
            ))}

            {/* Small gilded 4-point sparkles scattered in outer indigo sky */}
            {[
              [318, 128, 6], [482, 128, 6], [116, 336, 7], [684, 336, 7],
              [122, 434, 5], [678, 434, 5], [176, 616, 6], [624, 616, 6],
              [262, 694, 5], [538, 694, 5], [400, 62, 5],
            ].map(([sx, sy, sr], idx) => (
              <path key={`spk-${idx}`} d={starPath(sx, sy, sr, sr * 0.3, 4, 0)} fill={g('gold-hi')} opacity="0.75" />
            ))}

            {/* Five crimson-gold stars in the outer spandrels */}
            {[
              [400, 106, 17],
              [194, 262, 15],
              [606, 262, 15],
              [142, 514, 15],
              [658, 514, 15],
            ].map(([sx, sy, sr], idx) => (
              <path key={idx} d={starPath(sx, sy, sr, sr * 0.42, 5)} fill={g('frog-crimson')} stroke={g('gold-main')} strokeWidth="1.35" />
            ))}

            {/* Spacious multi-lobed gold biography cartouche */}
            <path
              d={
                'M 400,152 ' +
                'C 452,152 480,192 482,232 ' +
                'C 572,240 634,296 632,374 ' +
                'C 666,422 648,504 596,554 ' +
                'C 602,616 538,674 470,668 ' +
                'C 434,696 366,696 330,668 ' +
                'C 262,674 198,616 204,554 ' +
                'C 152,504 134,422 168,374 ' +
                'C 166,296 228,240 318,232 ' +
                'C 320,192 348,152 400,152 Z'
              }
              fill="#1A1142"
              fillOpacity="0.93"
              stroke={g('gold-main')}
              strokeWidth="4.4"
            />
            <path
              d={
                'M 400,162 ' +
                'C 444,162 470,198 472,238 ' +
                'C 560,246 620,300 618,374 ' +
                'C 650,418 634,496 584,544 ' +
                'C 590,604 530,660 464,654 ' +
                'C 430,680 370,680 336,654 ' +
                'C 270,660 210,604 216,544 ' +
                'C 166,496 150,418 182,374 ' +
                'C 180,300 240,246 328,238 ' +
                'C 330,198 356,162 400,162 Z'
              }
              fill="none"
              stroke={g('gold-hi')}
              strokeWidth="1.25"
              opacity="0.78"
            />
            {/* Fine dotted pearl-bead trace inside the cartouche moulding */}
            <path
              d={
                'M 400,170 ' +
                'C 438,170 462,204 464,244 ' +
                'C 550,252 608,304 606,374 ' +
                'C 636,416 622,490 574,536 ' +
                'C 580,594 522,648 458,642 ' +
                'C 426,668 374,668 342,642 ' +
                'C 278,648 220,594 226,536 ' +
                'C 178,490 164,416 194,374 ' +
                'C 192,304 250,252 336,244 ' +
                'C 338,204 362,170 400,170 Z'
              }
              fill="none"
              stroke="#EED38C"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeDasharray="0.8 7.5"
              opacity="0.58"
            />

            {/* Subtle recessed astrolabe / starburst watermark behind bio */}
            <g transform="translate(400,455)" opacity="0.065" stroke="#F4DC94" fill="none">
              <circle cx="0" cy="0" r="108" strokeWidth="1.2" />
              <circle cx="0" cy="0" r="88" strokeWidth="0.9" strokeDasharray="3 5" />
              <circle cx="0" cy="0" r="62" strokeWidth="1.1" />
              {Array.from({ length: 16 }).map((_, i) => {
                const a = (i / 16) * Math.PI * 2;
                return (
                  <line
                    key={i}
                    x1={(Math.cos(a) * 28).toFixed(1)}
                    y1={(Math.sin(a) * 28).toFixed(1)}
                    x2={(Math.cos(a) * 108).toFixed(1)}
                    y2={(Math.sin(a) * 108).toFixed(1)}
                    strokeWidth={i % 2 === 0 ? '1' : '0.6'}
                  />
                );
              })}
              <path d={starPath(0, 0, 52, 20, 8, -90)} strokeWidth="1.2" />
            </g>

            {/* Ornamental corner gold studs with small recessed rings */}
            {[[318, 232], [482, 232], [168, 374], [632, 374], [204, 554], [596, 554], [330, 668], [470, 668]].map(([bx, by], i) => (
              <g key={i}>
                <circle cx={bx} cy={by} r="11" fill={g('gold-main')} stroke="#5E4012" strokeWidth="1.35" />
                <circle cx={bx} cy={by} r="6.2" fill="none" stroke="#5E4012" strokeWidth="0.8" opacity="0.65" />
                <circle cx={bx} cy={by} r="2.2" fill="#FFF0BC" />
              </g>
            ))}

            {/* Beaded gold Honeydukes medallion with radiating sunburst */}
            <g transform="translate(400,218)">
              <circle cx="0" cy="0" r="42" fill="#231654" stroke={g('gold-main')} strokeWidth="2.4" />
              <circle cx="0" cy="0" r="36" fill="none" stroke={g('gold-hi')} strokeWidth="1" strokeDasharray="1.5 4.2" opacity="0.85" />
              {Array.from({ length: 12 }).map((_, i) => {
                const a = (i / 12) * Math.PI * 2;
                return (
                  <line
                    key={i}
                    x1={(Math.cos(a) * 18).toFixed(1)}
                    y1={(Math.sin(a) * 18).toFixed(1)}
                    x2={(Math.cos(a) * 33).toFixed(1)}
                    y2={(Math.sin(a) * 33).toFixed(1)}
                    stroke="#F4DC94"
                    strokeWidth="0.8"
                    opacity="0.32"
                  />
                );
              })}

              {/* Leaping Crimson-Gold Chocolate Frog Crest */}
              <g transform="translate(0,2) scale(0.86)">
                <path d="M -14,8 C -26,12 -32,20 -26,28 C -21,34 -16,28 -20,23 C -22,20 -18,16 -10,13 Z" fill={g('frog-crimson')} stroke={g('gold-hi')} strokeWidth="1.4" />
                <path d="M 14,8 C 26,12 32,20 26,28 C 21,34 16,28 20,23 C 22,20 18,16 10,13 Z" fill={g('frog-crimson')} stroke={g('gold-hi')} strokeWidth="1.4" />
                <path d="M -13,-8 C -22,-16 -30,-16 -33,-9 C -34,-6 -29,-5 -25,-8 C -22,-10 -18,-8 -13,-3 Z" fill={g('frog-crimson')} stroke={g('gold-hi')} strokeWidth="1.4" />
                <path d="M 13,-8 C 22,-16 30,-16 33,-9 C 34,-6 29,-5 25,-8 C 22,-10 18,-8 13,-3 Z" fill={g('frog-crimson')} stroke={g('gold-hi')} strokeWidth="1.4" />
                <path d="M 0,-28 C 11,-28 17,-18 16,-4 C 15,8 9,17 0,18 C -9,17 -15,8 -16,-4 C -17,-18 -11,-28 0,-28 Z" fill={g('frog-crimson')} stroke={g('gold-hi')} strokeWidth="1.6" />
                <path d="M 0,-18 C 5,-10 5,4 0,12 C -5,4 -5,-10 0,-18 Z" fill={g('gold-hi')} opacity="0.24" />
                <circle cx="-7" cy="-18" r="2.6" fill="#FFF0BC" stroke="#5E4012" strokeWidth="0.6" />
                <circle cx="7" cy="-18" r="2.6" fill="#FFF0BC" stroke="#5E4012" strokeWidth="0.6" />
              </g>
            </g>

            {/* Engraved Honeydukes Scroll Banner */}
            <g transform="translate(400,279)">
              <path
                d="M -94,-11 L 94,-11 L 106,0 L 94,11 L -94,11 L -106,0 Z"
                fill="#241654"
                stroke={g('gold-main')}
                strokeWidth="1.35"
              />
              <path d={starPath(-88, 0, 3.6, 1.5, 4, 0)} fill={g('gold-hi')} />
              <path d={starPath(88, 0, 3.6, 1.5, 4, 0)} fill={g('gold-hi')} />
              <text
                x="0"
                y="4.8"
                textAnchor="middle"
                fill={g('gold-hi')}
                fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                fontSize="13.5"
                fontWeight="700"
                letterSpacing="4.6"
              >
                HONEYDUKES
              </text>
            </g>

            {/* Character Display Title & Distinction */}
            <text
              x="400"
              y="334"
              textAnchor="middle"
              fill={g('gold-hi')}
              fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
              fontSize="29"
              fontWeight="700"
              letterSpacing="0.8"
            >
              {card.name}
            </text>

            <text
              x="400"
              y="360"
              textAnchor="middle"
              fill="#E5CD92"
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontSize="16"
              fontStyle="italic"
              letterSpacing="0.6"
            >
              {card.distinction}
            </text>

            {/* Ornamental divider */}
            <line x1="258" y1="378" x2="386" y2="378" stroke={g('gold-main')} strokeWidth="1" opacity="0.72" />
            <path d={starPath(400, 378, 5, 2, 4, 0)} fill={g('gold-hi')} />
            <line x1="414" y1="378" x2="542" y2="378" stroke={g('gold-main')} strokeWidth="1" opacity="0.72" />

            {/* Well-spaced biography copy */}
            <text
              x="400"
              y="404"
              textAnchor="middle"
              fill="#F5EBD6"
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontSize="16.5"
              fontWeight="500"
            >
              {bioLines.map((line, i) => (
                <tspan key={i} x="400" dy={i === 0 ? 0 : 21.5}>
                  {line}
                </tspan>
              ))}
            </text>

            {/* 3-Column Micro-Engraved Collector Ledger */}
            <g transform="translate(0,542)">
              <line x1="252" y1="0" x2="548" y2="0" stroke={g('gold-main')} strokeWidth="1.05" opacity="0.7" />
              <line x1="252" y1="48" x2="548" y2="48" stroke={g('gold-main')} strokeWidth="1.05" opacity="0.7" />
              <line x1="350" y1="7" x2="350" y2="41" stroke={g('gold-main')} strokeWidth="0.9" opacity="0.52" />
              <line x1="450" y1="7" x2="450" y2="41" stroke={g('gold-main')} strokeWidth="0.9" opacity="0.52" />

              {[
                { x: 301, label: 'HOUSE', value: card.house },
                { x: 400, label: 'PATRONUS', value: card.patronus },
                { x: 499, label: 'ERA', value: card.years },
              ].map((col) => (
                <g key={col.label}>
                  <text
                    x={col.x}
                    y="16.5"
                    textAnchor="middle"
                    fill="#D4B365"
                    fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                    fontSize="8.8"
                    fontWeight="600"
                    letterSpacing="2"
                    opacity="0.9"
                  >
                    {col.label}
                  </text>
                  <text
                    x={col.x}
                    y="36.5"
                    textAnchor="middle"
                    fill="#F5EBD6"
                    fontFamily="Cormorant Garamond, Georgia, serif"
                    fontSize="14.5"
                    fontWeight="600"
                  >
                    {col.value}
                  </text>
                </g>
              ))}
            </g>

            {/* Footer Legend */}
            <text
              x="400"
              y="620"
              textAnchor="middle"
              fill="#D9BC73"
              fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
              fontSize="9.5"
              fontWeight="600"
              letterSpacing="2.2"
              opacity="0.9"
            >
              {`FAMOUS WITCHES & WIZARDS · #${card.cardNumber}`}
            </text>
          </g>

          {renderPentagonFrame()}
        </g>
      </svg>
    );
  };

  const inactiveSide: 'front' | 'back' = shownSide === 'front' ? 'back' : 'front';

  // Resting tactile hover tilt (tier-scaled) + pure-CSS continuous physical turn keyframes
  const maxTiltDeg =
    card.rarity === 'ultra_rare' ? 13 : card.rarity === 'rare' ? 11.5 : card.rarity === 'uncommon' ? 10 : 8;
  const hoverRx = hoverTilt.active ? (0.5 - hoverTilt.py) * maxTiltDeg : 0;
  const hoverRy = hoverTilt.active ? (hoverTilt.px - 0.5) * maxTiltDeg : 0;

  const flipAnimClass =
    flipPhase === 'out'
      ? flipDir === 1
        ? 'cf-flip-out-fwd'
        : 'cf-flip-out-rev'
      : flipPhase === 'in'
        ? flipDir === 1
          ? 'cf-flip-in-fwd'
          : 'cf-flip-in-rev'
        : '';

  const idleTransform = `perspective(1400px) rotateX(${hoverRx.toFixed(2)}deg) rotateY(${hoverRy.toFixed(2)}deg) scale(1)`;
  const idleTransition = hoverTilt.active
    ? 'transform 90ms ease-out'
    : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)';
  const idleShadow = hoverTilt.active
    ? `drop-shadow(${((0.5 - hoverTilt.px) * 18).toFixed(1)}px ${(26 + (0.5 - hoverTilt.py) * 12).toFixed(1)}px 44px rgba(10, 6, 26, 0.58))`
    : 'drop-shadow(0 28px 46px rgba(10, 6, 26, 0.56))';

  // Subtle warm metallic glare sweep clipped strictly to the upright pentagon
  const glareClip = `polygon(${outerVerts
    .map((p) => `${((p.x / 800) * 100).toFixed(2)}% ${((p.y / 780) * 100).toFixed(2)}%`)
    .join(', ')})`;

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Continuous physical 3D turn stage (zero preserve-3d WebKit mirroring) */}
      <div
        ref={stageRef}
        className="w-full max-w-[460px] sm:max-w-[500px] aspect-[800/780] cursor-pointer select-none"
        onClick={handleToggleFlip}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        role="button"
        tabIndex={0}
        aria-label={`Flip ${card.name} Chocolate Frog trading card to view ${flipped ? 'front portrait' : 'reverse biography'}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleToggleFlip();
          }
        }}
      >
        <div
          className={`relative w-full h-full motion-reduce:transition-none motion-reduce:animate-none ${flipAnimClass}`}
          style={
            flipPhase === 'idle'
              ? {
                  transform: idleTransform,
                  transition: idleTransition,
                  filter: idleShadow,
                  willChange: 'transform, filter',
                }
              : { willChange: 'transform, filter' }
          }
        >
          {renderCard(shownSide)}

          {/* Tiered holographic foil sheen overlays (strictly clipped to pentagon; Common has NONE) */}
          {card.rarity === 'uncommon' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                clipPath: glareClip,
                WebkitClipPath: glareClip,
                opacity: hoverTilt.active ? 0.24 : 0,
                background:
                  'linear-gradient(122deg, transparent 28%, rgba(255, 232, 153, 0.26) 45%, rgba(255, 249, 224, 0.58) 50%, rgba(226, 188, 96, 0.22) 55%, transparent 72%)',
                backgroundSize: '230% 230%',
                backgroundPosition: `${(hoverTilt.px * 100).toFixed(1)}% ${(hoverTilt.py * 100).toFixed(1)}%`,
                transition: 'opacity 260ms ease',
                mixBlendMode: 'screen',
              }}
            />
          )}

          {card.rarity === 'rare' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                clipPath: glareClip,
                WebkitClipPath: glareClip,
                opacity: hoverTilt.active ? 0.36 : 0.12,
                background:
                  'linear-gradient(125deg, transparent 18%, rgba(142, 208, 255, 0.34) 36%, rgba(255, 248, 220, 0.56) 49%, rgba(214, 162, 255, 0.36) 62%, rgba(248, 194, 214, 0.24) 74%, transparent 86%)',
                backgroundSize: '240% 240%',
                backgroundPosition: `${(hoverTilt.px * 100).toFixed(1)}% ${(hoverTilt.py * 100).toFixed(1)}%`,
                transition: 'opacity 260ms ease',
                mixBlendMode: 'screen',
              }}
            />
          )}

          {card.rarity === 'ultra_rare' && (
            <>
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 ${hoverTilt.active ? '' : 'cf-ultra-shimmer'}`}
                style={{
                  clipPath: glareClip,
                  WebkitClipPath: glareClip,
                  opacity: hoverTilt.active ? 0.34 : undefined,
                  background:
                    'linear-gradient(128deg, transparent 10%, rgba(255, 146, 182, 0.24) 24%, rgba(255, 224, 128, 0.30) 38%, rgba(255, 252, 236, 0.42) 50%, rgba(124, 240, 206, 0.26) 62%, rgba(132, 204, 255, 0.26) 76%, rgba(206, 160, 255, 0.22) 88%, transparent 98%)',
                  backgroundSize: '260% 260%',
                  backgroundPosition: hoverTilt.active
                    ? `${(hoverTilt.px * 100).toFixed(1)}% ${(hoverTilt.py * 100).toFixed(1)}%`
                    : undefined,
                  transition: 'opacity 260ms ease',
                  mixBlendMode: 'screen',
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  clipPath: glareClip,
                  WebkitClipPath: glareClip,
                  opacity: hoverTilt.active ? 0.24 : 0,
                  background:
                    'linear-gradient(108deg, transparent 34%, rgba(255, 248, 220, 0.34) 47%, rgba(255, 255, 245, 0.54) 50%, rgba(255, 224, 138, 0.28) 53%, transparent 66%)',
                  backgroundSize: '240% 240%',
                  backgroundPosition: `${(hoverTilt.px * 100).toFixed(1)}% ${(hoverTilt.py * 100).toFixed(1)}%`,
                  transition: 'opacity 220ms ease',
                  mixBlendMode: 'screen',
                }}
              />
            </>
          )}

          {/* Warm antique-gold directional light sheen during card flip */}
          <div
            key={turnToken}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 ${flipPhase !== 'idle' ? 'cf-glare-active' : 'opacity-0'}`}
            style={{
              clipPath: glareClip,
              WebkitClipPath: glareClip,
              background:
                'linear-gradient(112deg, transparent 22%, rgba(255, 238, 184, 0.28) 44%, rgba(255, 248, 224, 0.58) 50%, rgba(226, 188, 96, 0.22) 56%, transparent 78%)',
              backgroundSize: '220% 100%',
              mixBlendMode: 'screen',
            }}
          />
        </div>
      </div>

      {/* Off-stage inactive SVG stays mounted so both PNG downloads work anytime */}
      <div
        aria-hidden="true"
        className="fixed -left-[9999px] top-0 w-[800px] h-[780px] opacity-0 pointer-events-none"
      >
        {renderCard(inactiveSide)}
      </div>

      {/* Minimal Action Row */}
      <div className="flex flex-wrap items-center justify-center gap-3 no-print">
        <button
          type="button"
          onClick={handleToggleFlip}
          className="btn-crimson rounded-full px-5 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <RotateCw className="h-4 w-4" />
          {flipped ? 'Show Portrait Front' : 'Flip to Reverse Bio'}
        </button>

        <button
          type="button"
          onClick={() => handleDownload('front')}
          disabled={downloading !== null}
          className="rounded-full border border-[var(--border-strong)] px-4 py-2.5 text-sm font-sans text-[var(--ink-primary)] hover:border-[var(--accent-gold)] inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Download className="h-4 w-4 text-[var(--accent-gold)]" />
          {downloading === 'front' ? 'Exporting...' : 'Download Front PNG'}
        </button>

        <button
          type="button"
          onClick={() => handleDownload('back')}
          disabled={downloading !== null}
          className="rounded-full border border-[var(--border-strong)] px-4 py-2.5 text-sm font-sans text-[var(--ink-primary)] hover:border-[var(--accent-gold)] inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Download className="h-4 w-4 text-[var(--accent-gold)]" />
          {downloading === 'back' ? 'Exporting...' : 'Download Back PNG'}
        </button>
      </div>
    </div>
  );
}
