'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useWizarding } from '@/context/WizardingContext';
import { downloadSvgAsPng } from '@/lib/exportSvg';
import { Download } from 'lucide-react';
import Link from 'next/link';

/**
 * Banknote-engraved ivory & antique-gold Hogwarts Express ticket with
 * interactive 3D tilt and dynamic holographic embossed-foil sheen across
 * "Platform 9¾", borders, and scalloped corner cartouches.
 */
export function PersonalizedTicket() {
  const { profile, pushToast } = useWizarding();
  const svgRef = useRef<SVGSVGElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  // Interactive holographic foil tilt state (0..1 pointer coords + active flag)
  const [holo, setHolo] = useState<{ active: boolean; px: number; py: number }>({
    active: false,
    px: 0.5,
    py: 0.5,
  });

  const hasPassedExam = Object.values(profile.bestGrades).some((g) => g === 'O' || g === 'E' || g === 'A');
  const unlocked = profile.sorted || hasPassedExam;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setHolo({ active: true, px, py });
  };

  const handlePointerLeave = () => {
    setHolo({ active: false, px: 0.5, py: 0.5 });
  };

  // Dynamic tilt angles & shifting contact shadow
  const rx = holo.active ? (0.5 - holo.py) * 10.5 : 0;
  const ry = holo.active ? (holo.px - 0.5) * 10.5 : 0;
  const shadowX = holo.active ? (0.5 - holo.px) * 28 : 0;
  const shadowY = holo.active ? 26 + (0.5 - holo.py) * 16 : 26;

  // Dynamic gradient vectors & holographic stop positions driven by cursor position
  const gx1 = `${(holo.px * 45 - 10).toFixed(1)}%`;
  const gy1 = `${(holo.py * 45 - 10).toFixed(1)}%`;
  const gx2 = `${(55 + holo.px * 55).toFixed(1)}%`;
  const gy2 = `${(55 + holo.py * 55).toFixed(1)}%`;
  const sheenPos = Math.max(18, Math.min(82, holo.px * 100));
  const s1 = `${Math.max(0, sheenPos - 22).toFixed(0)}%`;
  const s2 = `${Math.max(4, sheenPos - 10).toFixed(0)}%`;
  const s3 = `${sheenPos.toFixed(0)}%`;
  const s4 = `${Math.min(96, sheenPos + 10).toFixed(0)}%`;
  const s5 = `${Math.min(100, sheenPos + 22).toFixed(0)}%`;

  // Programmatic figure-8 banknote guilloché paths (computed once)
  const guillochePaths = useMemo(() => {
    const out: string[] = [];
    const cx = 560;
    const cy = 344;
    for (const dx of [-108, 108]) {
      for (let ring = 0; ring < 9; ring++) {
        const phase = (ring * Math.PI) / 9;
        const rxL = 142 + ring * 4.4;
        const ryL = 104 + ring * 3.4;
        const pts: string[] = [];
        const steps = 160;
        for (let s = 0; s <= steps; s++) {
          const t = (s / steps) * Math.PI * 2;
          const mod = 1 + 0.085 * Math.sin(14 * t + phase) + 0.03 * Math.cos(28 * t);
          pts.push(`${(cx + dx + rxL * mod * Math.cos(t)).toFixed(1)},${(cy + ryL * mod * Math.sin(t)).toFixed(1)}`);
        }
        out.push(`M ${pts.join(' L ')} Z`);
      }
    }
    return out;
  }, []);

  // Marching trefoil coordinates around outer border
  const trefoils = useMemo(() => {
    const items: Array<{ x: number; y: number; r: number }> = [];
    for (let i = 0; i <= 36; i++) {
      const x = 32 + (1056 * i) / 36;
      items.push({ x, y: 26, r: 0 });
      items.push({ x, y: 624, r: 180 });
    }
    for (let j = 0; j <= 19; j++) {
      const y = 54 + (542 * j) / 19;
      items.push({ x: 26, y, r: -90 });
      items.push({ x: 1094, y, r: 90 });
    }
    return items;
  }, []);

  // Solid alternating antique-gold triangles stopping cleanly at the 4 corners (skip = 170)
  const triangleLatticePath = useMemo(() => {
    const x0 = 56;
    const y0 = 56;
    const w = 1008;
    const h = 538;
    const bandW = 12;
    const pitch = 25.5;
    const skip = 170;
    const tris: string[] = [];

    const hx0 = x0 + skip;
    const hx1 = x0 + w - skip;
    const hw = hx1 - hx0;
    const nx = Math.max(1, Math.round(hw / pitch));
    for (let i = 0; i < nx; i++) {
      const xa = hx0 + (i * hw) / nx;
      const xb = hx0 + ((i + 1) * hw) / nx;
      const xm = (xa + xb) / 2;
      tris.push(`M ${xa.toFixed(1)},${y0 + bandW} L ${xm.toFixed(1)},${y0 + 0.8} L ${xb.toFixed(1)},${y0 + bandW} Z`);
      const by = y0 + h - bandW;
      tris.push(`M ${xa.toFixed(1)},${by} L ${xm.toFixed(1)},${y0 + h - 0.8} L ${xb.toFixed(1)},${by} Z`);
    }

    const vy0 = y0 + skip;
    const vy1 = y0 + h - skip;
    const vh = vy1 - vy0;
    const ny = Math.max(1, Math.round(vh / pitch));
    for (let j = 0; j < ny; j++) {
      const ya = vy0 + (j * vh) / ny;
      const yb = vy0 + ((j + 1) * vh) / ny;
      const ym = (ya + yb) / 2;
      tris.push(`M ${x0 + bandW},${ya.toFixed(1)} L ${x0 + 0.8},${ym.toFixed(1)} L ${x0 + bandW},${yb.toFixed(1)} Z`);
      const rxT = x0 + w - bandW;
      tris.push(`M ${rxT},${ya.toFixed(1)} L ${x0 + w - 0.8},${ym.toFixed(1)} L ${rxT},${yb.toFixed(1)} Z`);
    }
    return tris.join(' ');
  }, []);

  // Precomputed intricate Victorian corner geometry in local (0..168) space (mirrored for 4 corners)
  const cornerMarkup = useMemo(() => {
    const invR2 = 1 / Math.sqrt(2);
    const hcx = 80.5;
    const hcy = 80.5;
    const hypPt = (u: number, v: number): [number, number] => [
      hcx + (u - v) * invR2,
      hcy + (-u - v) * invR2,
    ];
    const bx = 89.5;
    const by = 89.5;
    const bp = (u: number, wIn: number): [number, number] => [
      bx + (u + wIn) * invR2,
      by + (-u + wIn) * invR2,
    ];

    const hubL = hypPt(-16.5, 0);
    const hubR = hypPt(16.5, 0);
    const eye = hypPt(0, 5.5);

    const arcs = [
      { r: 22.5, sw: 2.2, col: '#9B7A32' },
      { r: 54.5, sw: 3.2, col: '#8C6B24' },
      { r: 62.0, sw: 1.6, col: '#9B7A32' },
      { r: 71.0, sw: 3.4, col: '#8A6922' },
    ].map((a) => {
      const l = hypPt(-a.r, 0);
      const r = hypPt(a.r, 0);
      return { ...a, d: `M ${l[0].toFixed(1)},${l[1].toFixed(1)} A ${a.r},${a.r} 0 0,1 ${r[0].toFixed(1)},${r[1].toFixed(1)}` };
    });

    const petals = Array.from({ length: 7 }).map((_, k) => {
      const rad = ((14 + k * (152 / 6)) * Math.PI) / 180;
      const ca = Math.cos(rad);
      const sa = Math.sin(rad);
      const base = hypPt(23.5 * ca, 23.5 * sa);
      const tip = hypPt(52.2 * ca, 52.2 * sa);
      const l = hypPt(41 * Math.cos(rad - 0.18), 41 * Math.sin(rad - 0.18));
      const r = hypPt(41 * Math.cos(rad + 0.18), 41 * Math.sin(rad + 0.18));
      const seed = hypPt(38.5 * ca, 38.5 * sa);
      return {
        d: `M ${base[0].toFixed(1)},${base[1].toFixed(1)} Q ${l[0].toFixed(1)},${l[1].toFixed(1)} ${tip[0].toFixed(1)},${tip[1].toFixed(1)} Q ${r[0].toFixed(1)},${r[1].toFixed(1)} ${base[0].toFixed(1)},${base[1].toFixed(1)} Z`,
        sx: seed[0],
        sy: seed[1],
      };
    });

    const dots = Array.from({ length: 9 }).map((_, k) => {
      const rad = ((10 + k * (160 / 8)) * Math.PI) / 180;
      return hypPt(66.4 * Math.cos(rad), 66.4 * Math.sin(rad));
    });

    const wedges = Array.from({ length: 8 }).map((_, k) => {
      const rad = ((20 + k * (140 / 7)) * Math.PI) / 180;
      const pin = hypPt(62.2 * Math.cos(rad), 62.2 * Math.sin(rad));
      const ol = hypPt(70.6 * Math.cos(rad - 0.08), 70.6 * Math.sin(rad - 0.08));
      const or = hypPt(70.6 * Math.cos(rad + 0.08), 70.6 * Math.sin(rad + 0.08));
      return `${pin[0].toFixed(1)},${pin[1].toFixed(1)} ${ol[0].toFixed(1)},${ol[1].toFixed(1)} ${or[0].toFixed(1)},${or[1].toFixed(1)}`;
    });

    const c0 = bp(0, 2);
    const c1 = bp(-6.8, 27.5);
    const c2 = bp(0, 51.5);
    const c3 = bp(6.8, 27.5);
    const cs0 = bp(0, 13.5);
    const cs1 = bp(0, 38.5);
    const tipPearl = bp(0, 58.5);

    const sides = [-1, 1].map((sgn) => {
      const p0 = bp(sgn * 2.5, 3.5);
      const p1 = bp(sgn * 14.5, 21);
      const p2 = bp(sgn * 20.5, 43.5);
      const p3 = bp(sgn * 8.5, 28.5);
      const t0 = bp(sgn * 5.5, 4.5);
      const t1 = bp(sgn * 31.5, 9);
      const t2 = bp(sgn * 35.5, 30.5);
      const t3 = bp(sgn * 26.5, 28);
      const tEye = bp(sgn * 26, 23.8);
      const d0 = bp(sgn * 14.5, 2.5);
      const d1 = bp(sgn * 42.5, 4.2);
      const d2 = bp(sgn * 49.5, 14.2);
      const dDot = bp(sgn * 49.8, 15.6);
      const berries = [
        [11.5, 49.5, 2.6],
        [27.5, 41.5, 2.2],
        [38.5, 20.5, 2.0],
      ].map(([u, w, r]) => {
        const pt = bp(sgn * u, w);
        return { x: pt[0], y: pt[1], r };
      });
      return {
        petalD: `M ${p0[0].toFixed(1)},${p0[1].toFixed(1)} Q ${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)} Q ${p3[0].toFixed(1)},${p3[1].toFixed(1)} ${p0[0].toFixed(1)},${p0[1].toFixed(1)} Z`,
        scrollD: `M ${t0[0].toFixed(1)},${t0[1].toFixed(1)} C ${t1[0].toFixed(1)},${t1[1].toFixed(1)} ${t2[0].toFixed(1)},${t2[1].toFixed(1)} ${t3[0].toFixed(1)},${t3[1].toFixed(1)}`,
        tEye,
        diagD: `M ${d0[0].toFixed(1)},${d0[1].toFixed(1)} Q ${d1[0].toFixed(1)},${d1[1].toFixed(1)} ${d2[0].toFixed(1)},${d2[1].toFixed(1)}`,
        dDot,
        berries,
      };
    });

    return {
      hubD: `M ${hubL[0].toFixed(1)},${hubL[1].toFixed(1)} A 16.5,16.5 0 0,1 ${hubR[0].toFixed(1)},${hubR[1].toFixed(1)} Z`,
      eye,
      arcs,
      petals,
      dots,
      wedges,
      centerFrondD: `M ${c0[0].toFixed(1)},${c0[1].toFixed(1)} Q ${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} Q ${c3[0].toFixed(1)},${c3[1].toFixed(1)} ${c0[0].toFixed(1)},${c0[1].toFixed(1)} Z`,
      cs0,
      cs1,
      tipPearl,
      sides,
    };
  }, []);

  const handleDownload = async () => {
    if (!svgRef.current) return;
    setDownloading(true);
    setHolo({ active: false, px: 0.5, py: 0.5 });
    await new Promise((r) => setTimeout(r, 40));
    try {
      await downloadSvgAsPng(
        svgRef.current,
        `Hogwarts_Express_Ticket_${profile.wizardName.replace(/[^a-z0-9]/gi, '_')}.png`,
        2240,
        1300
      );
      pushToast('Ticket downloaded', 'Saved at 2240×1300 px.', 'gold');
    } catch {
      pushToast('Download failed', 'Please try again.', 'muted');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[var(--ink-primary)]">
            Hogwarts Express Ticket
          </h2>
          <p className="font-sans text-xs text-[var(--ink-muted)] mt-0.5">
            Move your cursor across the ticket to catch the embossed holographic foil.
          </p>
        </div>
        {unlocked ? (
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="no-print btn-crimson rounded-full px-4 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            {downloading ? 'Preparing…' : 'Download PNG'}
          </button>
        ) : (
          <Link href="/exams" className="btn-outline rounded-full px-4 py-2 text-xs">
            Sit an O.W.L. Exam
          </Link>
        )}
      </div>

      {/* Dedicated 3D Holographic Tilt Stage */}
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ perspective: '1300px' }}
        className={`relative ${unlocked ? '' : 'opacity-85'}`}
      >
        <div
          className="relative overflow-hidden transition-transform duration-200 ease-out will-change-transform"
          style={{
            transform: `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`,
            boxShadow: `${shadowX.toFixed(1)}px ${shadowY.toFixed(1)}px 64px -26px rgba(24,14,6,0.58)`,
          }}
        >
          <svg
            ref={svgRef}
            viewBox="0 0 1120 650"
            className="w-full h-auto block"
            aria-label="Banknote-engraved Hogwarts Express Ticket"
          >
            <defs>
              <radialGradient id="bnPaper" cx="50%" cy="46%" r="74%">
                <stop offset="0%" stopColor="#FCF9F0" />
                <stop offset="56%" stopColor="#F6F0DF" />
                <stop offset="88%" stopColor="#EDE2C8" />
                <stop offset="100%" stopColor="#E4D6B4" />
              </radialGradient>
              <pattern id="bnLinen" width="52" height="52" patternUnits="userSpaceOnUse">
                <line x1="0" y1="8" x2="52" y2="8" stroke="#BCA572" strokeWidth="0.45" strokeOpacity="0.16" />
                <line x1="0" y1="24" x2="52" y2="24" stroke="#CEBB8C" strokeWidth="0.40" strokeOpacity="0.14" />
                <line x1="0" y1="40" x2="52" y2="40" stroke="#B69E6B" strokeWidth="0.38" strokeOpacity="0.12" />
                <line x1="11" y1="0" x2="11" y2="52" stroke="#B9A271" strokeWidth="0.36" strokeOpacity="0.12" />
                <line x1="29" y1="0" x2="29" y2="52" stroke="#D1C098" strokeWidth="0.34" strokeOpacity="0.11" />
                <circle cx="7" cy="18" r="0.55" fill="#8E794E" fillOpacity="0.12" />
                <circle cx="37" cy="5" r="0.45" fill="#8E794E" fillOpacity="0.10" />
                <circle cx="22" cy="36" r="0.50" fill="#A0895A" fillOpacity="0.10" />
              </pattern>

              {/* Dynamic Holographic Embossed Gold Foil for "Platform 9¾" */}
              <linearGradient id="bnGold" x1={gx1} y1={gy1} x2={gx2} y2={gy2}>
                {holo.active ? (
                  <>
                    <stop offset="0%" stopColor="#9A7226" />
                    <stop offset={s1} stopColor="#DFBA62" />
                    <stop offset={s2} stopColor="#B8EFE6" />
                    <stop offset={s3} stopColor="#FFFBE0" />
                    <stop offset={s4} stopColor="#F5C7DA" />
                    <stop offset={s5} stopColor="#D8AD4C" />
                    <stop offset="100%" stopColor="#85621E" />
                  </>
                ) : (
                  <>
                    <stop offset="0%" stopColor="#A68232" />
                    <stop offset="22%" stopColor="#E6C978" />
                    <stop offset="38%" stopColor="#FFF0BC" />
                    <stop offset="54%" stopColor="#B89038" />
                    <stop offset="72%" stopColor="#EAD084" />
                    <stop offset="88%" stopColor="#C9A249" />
                    <stop offset="100%" stopColor="#8C6B24" />
                  </>
                )}
              </linearGradient>

              {/* Dynamic shimmering foil gradient for borders, guilloché & ornaments */}
              <linearGradient id="bnHolo" x1={gx1} y1="0%" x2={gx2} y2="100%">
                {holo.active ? (
                  <>
                    <stop offset="0%" stopColor="#8AA8A2" stopOpacity="0.42" />
                    <stop offset={s2} stopColor="#A8DFD6" stopOpacity="0.48" />
                    <stop offset={s3} stopColor="#FFF4BE" stopOpacity="0.55" />
                    <stop offset={s4} stopColor="#E3B6C8" stopOpacity="0.44" />
                    <stop offset="100%" stopColor="#9F947E" stopOpacity="0.38" />
                  </>
                ) : (
                  <>
                    <stop offset="0%" stopColor="#9FA69A" stopOpacity="0.4" />
                    <stop offset="35%" stopColor="#B7C1B8" stopOpacity="0.28" />
                    <stop offset="65%" stopColor="#B6A88E" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#A8A18E" stopOpacity="0.38" />
                  </>
                )}
              </linearGradient>

              {/* Dynamic foil sweep across embossed trefoils & triangle border */}
              <linearGradient id="bnBorderFoil" x1={gx1} y1="0%" x2={gx2} y2="0%">
                {holo.active ? (
                  <>
                    <stop offset="0%" stopColor="#8C6B24" />
                    <stop offset={s2} stopColor="#C8B685" />
                    <stop offset={s3} stopColor="#F5E19E" />
                    <stop offset={s4} stopColor="#B5CEC6" />
                    <stop offset="100%" stopColor="#8C6B24" />
                  </>
                ) : (
                  <>
                    <stop offset="0%" stopColor="#9E7E36" />
                    <stop offset="50%" stopColor="#AE8C3C" />
                    <stop offset="100%" stopColor="#94742E" />
                  </>
                )}
              </linearGradient>

              {/* Iridescent glare overlay clipped to the embossed hero text only */}
              <linearGradient id="bnTextGlint" x1={gx1} y1={gy1} x2={gx2} y2={gy2}>
                <stop offset={s1} stopColor="#FFFFFF" stopOpacity="0" />
                <stop offset={s2} stopColor="#9FF4E8" stopOpacity={holo.active ? '0.45' : '0'} />
                <stop offset={s3} stopColor="#FFFFFF" stopOpacity={holo.active ? '0.72' : '0'} />
                <stop offset={s4} stopColor="#F7B8D4" stopOpacity={holo.active ? '0.40' : '0'} />
                <stop offset={s5} stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
            </defs>

            <rect x="0" y="0" width="1120" height="650" fill="url(#bnPaper)" />
            <rect x="0" y="0" width="1120" height="650" fill="url(#bnLinen)" />

            {/* Outer marching trefoil perimeter */}
            {trefoils.map((t, i) => (
              <g key={i} transform={`translate(${t.x.toFixed(1)},${t.y.toFixed(1)}) rotate(${t.r}) scale(9.2)`} fill={holo.active ? 'url(#bnBorderFoil)' : '#9E7E36'} fillOpacity="0.92">
                <ellipse cx="0" cy="-0.85" rx="0.4" ry="0.72" />
                <ellipse cx="-0.72" cy="-0.22" rx="0.56" ry="0.33" transform="rotate(-24 -0.72 -0.22)" />
                <ellipse cx="0.72" cy="-0.22" rx="0.56" ry="0.33" transform="rotate(24 0.72 -0.22)" />
                <rect x="-0.5" y="0.18" width="1.0" height="0.22" rx="0.08" />
                <path d="M -0.18,0.40 L 0.18,0.40 L 0.08,1.02 L -0.08,1.02 Z" />
              </g>
            ))}

            {/* Fine pearl line & solid alternating antique-gold triangle ribbon */}
            <rect x="45" y="45" width="1030" height="560" fill="none" stroke="#9F7E36" strokeWidth="3.2" strokeDasharray="0.5 13.8" strokeLinecap="round" />
            <rect x="56" y="56" width="1008" height="538" fill="none" stroke="#8C6B24" strokeWidth="3.0" />
            <rect x="60.5" y="60.5" width="999" height="529" fill="none" stroke="#B6954A" strokeWidth="1.4" />
            <rect x="68" y="68" width="984" height="514" fill="none" stroke="#8C6B24" strokeWidth="2.8" />
            <path d={triangleLatticePath} transform="translate(0.7,0.9)" fill="#6A4D16" fillOpacity="0.24" />
            <path d={triangleLatticePath} fill="url(#bnBorderFoil)" stroke="#7F601E" strokeWidth="0.8" strokeLinejoin="miter" />

            {/* Four 45° diagonal scalloped dome & fleur-de-lis Victorian corner cartouches */}
            {[
              { cx: 68, cy: 68, sx: 1, sy: 1 },
              { cx: 1052, cy: 68, sx: -1, sy: 1 },
              { cx: 68, cy: 582, sx: 1, sy: -1 },
              { cx: 1052, cy: 582, sx: -1, sy: -1 },
            ].map((c, idx) => (
              <g key={idx} transform={`translate(${c.cx},${c.cy}) scale(${c.sx},${c.sy})`}>
                <g transform="translate(1.1,1.3)" opacity="0.22">
                  <polygon points="0,0 168,0 0,168" fill="none" stroke="#5E4312" strokeWidth="4.6" />
                </g>
                <polygon points="0,0 168,0 0,168" fill="#F6F0DF" stroke="#8C6B24" strokeWidth="4.2" strokeLinejoin="miter" />
                <polygon points="6.2,6.2 152.8,6.2 6.2,152.8" fill="none" stroke="#9B7A32" strokeWidth="2.2" />
                <polygon points="10.5,10.5 142.5,10.5 10.5,142.5" fill="none" stroke="#B6954A" strokeWidth="1.4" />

                <path d={cornerMarkup.hubD} fill={holo.active ? 'url(#bnBorderFoil)' : '#9A7830'} stroke="#7E5E1D" strokeWidth="1.6" />
                <circle cx={cornerMarkup.eye[0]} cy={cornerMarkup.eye[1]} r="3.4" fill="#F8F2E2" />

                {cornerMarkup.arcs.map((a, i) => (
                  <path key={i} d={a.d} fill="none" stroke={a.col} strokeWidth={a.sw} />
                ))}

                {cornerMarkup.petals.map((p, i) => (
                  <g key={i}>
                    <path d={p.d} fill="#F8F2E2" stroke="#8C6B24" strokeWidth="2.4" />
                    <circle cx={p.sx} cy={p.sy} r="3.4" fill="#9E7D34" />
                  </g>
                ))}

                {cornerMarkup.dots.map((d, i) => (
                  <circle key={i} cx={d[0]} cy={d[1]} r="2.7" fill="#96742C" />
                ))}
                {cornerMarkup.wedges.map((pts, i) => (
                  <polygon key={i} points={pts} fill="#9A7830" fillOpacity="0.88" />
                ))}

                <path d="M 14.5,14.5 L 45.5,14.5 Q 26.5,25.5 14.5,45.5 Z" fill="#9A7830" stroke="#7E5E1D" strokeWidth="1.6" />
                <path d="M 19.5,19.5 L 33.5,19.5 Q 24.0,24.0 19.5,33.5 Z" fill="#F6F0DF" />
                <path d="M 114,13.5 L 143,13.5 L 126,30.5 Q 121,20.5 114,13.5 Z" fill="#9A7830" fillOpacity="0.9" />
                <circle cx="126.5" cy="19.2" r="3.0" fill="#F6F0DF" />
                <path d="M 13.5,114 L 13.5,143 L 30.5,126 Q 20.5,121 13.5,114 Z" fill="#9A7830" fillOpacity="0.9" />
                <circle cx="19.2" cy="126.5" r="3.0" fill="#F6F0DF" />

                <path d={cornerMarkup.centerFrondD} fill="#9E7C33" stroke="#7E5E1D" strokeWidth="1.6" />
                <line x1={cornerMarkup.cs0[0]} y1={cornerMarkup.cs0[1]} x2={cornerMarkup.cs1[0]} y2={cornerMarkup.cs1[1]} stroke="#F6F0DF" strokeWidth="2.2" strokeLinecap="round" />
                {cornerMarkup.sides.map((s, i) => (
                  <g key={i}>
                    <path d={s.petalD} fill="#A7863A" stroke="#7E5E1D" strokeWidth="1.4" />
                    <path d={s.scrollD} fill="none" stroke="#8F6E26" strokeWidth="3.4" strokeLinecap="round" />
                    <circle cx={s.tEye[0]} cy={s.tEye[1]} r="3.8" fill="#8F6E26" />
                    <circle cx={s.tEye[0]} cy={s.tEye[1]} r="1.6" fill="#F6F0DF" />
                    <path d={s.diagD} fill="none" stroke="#9A7830" strokeWidth="2.6" strokeLinecap="round" />
                    <circle cx={s.dDot[0]} cy={s.dDot[1]} r="2.4" fill="#9A7830" />
                    {s.berries.map((b, j) => (
                      <circle key={j} cx={b.x} cy={b.y} r={b.r} fill="#9B7A32" />
                    ))}
                  </g>
                ))}
                <circle cx={cornerMarkup.tipPearl[0]} cy={cornerMarkup.tipPearl[1]} r="3.0" fill="#8C6B24" />
              </g>
            ))}

            {/* Enriched Left & Right Victorian baroque side vignettes */}
            {[
              { cx: 84, sx: 1 },
              { cx: 1036, sx: -1 },
            ].map((v, i) => (
              <g key={i} transform={`translate(${v.cx},325) scale(${v.sx},1)`} fill="none" stroke="#917029" strokeLinecap="round" strokeLinejoin="round">
                <path d="M 0,-74 C 25,-74 36,-46 18,-33 C 5,-23 9,-9 29,-8 C 42,-7 44,0 44,0 C 44,0 42,7 29,8 C 9,9 5,23 18,33 C 36,46 25,74 0,74" transform="translate(0.8,1.0)" stroke="#5E4312" strokeOpacity="0.20" strokeWidth="4.2" />
                <path d="M 0,-74 C 25,-74 36,-46 18,-33 C 5,-23 9,-9 29,-8 C 42,-7 44,0 44,0 C 44,0 42,7 29,8 C 9,9 5,23 18,33 C 36,46 25,74 0,74" strokeWidth="4.0" />
                <path d="M 0,-51 C 17,-48 20,-27 7,-17 C 1,-11 1,11 7,17 C 20,27 17,48 0,51" strokeWidth="2.4" />
                <path d="M 0,-32 C 9,-30 12,-16 4,-9 M 0,32 C 9,30 12,16 4,9" strokeWidth="1.8" />
                <line x1="0" y1="-82" x2="0" y2="82" strokeWidth="2.4" />
                <polygon points="0,-13.5 14.5,0 0,13.5 -11.5,0" fill="#9E7C33" stroke="none" />
                <circle cx="0" cy="0" r="3.4" fill="#F6F0DF" stroke="none" />
                <circle cx="25.5" cy="-50" r="4.2" fill="#9E7C33" stroke="none" />
                <circle cx="25.5" cy="50" r="4.2" fill="#9E7C33" stroke="none" />
                <circle cx="25.5" cy="-50" r="1.6" fill="#F6F0DF" stroke="none" />
                <circle cx="25.5" cy="50" r="1.6" fill="#F6F0DF" stroke="none" />
                <circle cx="33.5" cy="0" r="3.8" fill="#9E7C33" stroke="none" />
                <circle cx="19.5" cy="-22.5" r="2.2" fill="#9E7C33" stroke="none" />
                <circle cx="19.5" cy="22.5" r="2.2" fill="#9E7C33" stroke="none" />
                <circle cx="0" cy="-85.5" r="3.0" fill="#9E7C33" stroke="none" />
                <circle cx="0" cy="85.5" r="3.0" fill="#9E7C33" stroke="none" />
              </g>
            ))}

            {/* Fine radiating banknote sunburst rays */}
            {Array.from({ length: 72 }).map((_, i) => {
              const ang = (i * Math.PI * 2) / 72;
              const rxOut = i % 2 === 0 ? 360 : 305;
              const ryOut = i % 2 === 0 ? 205 : 174;
              return (
                <line
                  key={i}
                  x1={560 + 145 * Math.cos(ang)}
                  y1={344 + 82 * Math.sin(ang)}
                  x2={560 + rxOut * Math.cos(ang)}
                  y2={344 + ryOut * Math.sin(ang)}
                  stroke="#A9A18E"
                  strokeWidth={i % 2 === 0 ? 1.2 : 0.75}
                  strokeOpacity={i % 2 === 0 ? 0.36 : 0.22}
                />
              );
            })}

            {/* Overlapping figure-8 banknote guilloché lathe (catches iridescent sheen on hover!) */}
            <g fill="none" stroke="url(#bnHolo)" strokeWidth="1.15">
              {guillochePaths.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </g>

            {/* Recessed engraved Hogwarts Crest security watermark */}
            <g opacity="0.54">
              <circle cx="560" cy="344" r="142" fill="#F7F2E3" fillOpacity="0.82" stroke="#9F9885" strokeWidth="2.4" />
              <circle cx="560" cy="344" r="128" fill="none" stroke="#9F9885" strokeWidth="1.4" strokeDasharray="6 5" />
              <path d="M 476,269 Q 560,242 644,269 L 650,292 Q 560,268 470,292 Z" fill="#ECE6D5" stroke="#8F8875" strokeWidth="2" />
              <text x="560" y="279" textAnchor="middle" fontFamily="Georgia, serif" fontSize="15" fontWeight="bold" letterSpacing="2.4" fill="#7D7664">
                HOGWARTS
              </text>
              <path d="M 502,299 L 618,299 L 618,356 C 618,390 590,412 560,425 C 530,412 502,390 502,356 Z" fill="#ECE6D5" stroke="#8B8472" strokeWidth="3.2" />
              <line x1="560" y1="299" x2="560" y2="424" stroke="#8B8472" strokeWidth="2" />
              <line x1="502" y1="355" x2="618" y2="355" stroke="#8B8472" strokeWidth="2" />
              <text x="532" y="335" textAnchor="middle" fontFamily="Georgia, serif" fontSize="22" fontWeight="bold" fill="#8C8573">G</text>
              <text x="588" y="335" textAnchor="middle" fontFamily="Georgia, serif" fontSize="22" fontWeight="bold" fill="#8C8573">S</text>
              <text x="532" y="388" textAnchor="middle" fontFamily="Georgia, serif" fontSize="22" fontWeight="bold" fill="#8C8573">R</text>
              <text x="588" y="388" textAnchor="middle" fontFamily="Georgia, serif" fontSize="22" fontWeight="bold" fill="#8C8573">H</text>
              <polygon points="560,329 581,355 560,381 539,355" fill="#8B8472" />
              <text x="560" y="364" textAnchor="middle" fontFamily="Georgia, serif" fontSize="27" fontWeight="bold" fill="#F6F1E2">H</text>
              <text x="560" y="454" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="11.5" letterSpacing="0.8" fill="#857E6B">
                DRACO DORMIENS NUNQUAM TITILLANDUS
              </text>
            </g>

            {/* Primary dark letterpress heading (sized to clear both diagonal corners in Georgia) */}
            <text x="560" y="164" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="43" letterSpacing="3.1" fill="#221912">
              LONDON <tspan fontSize="24" dy="-10" letterSpacing="2">TO</tspan><tspan dy="10"> </tspan>HOGWARTS
            </text>
            <text x="560" y="210" textAnchor="middle" fontFamily="Georgia, serif" fontSize="27" fill="#2A1E15" letterSpacing="1.4">
              <tspan fontStyle="italic">for</tspan>
              <tspan dx="10" fontWeight="bold" fontSize="23" letterSpacing="3">ONE WAY</tspan>
              <tspan dx="10" fontStyle="italic">travel</tspan>
            </text>

            {/* Dual-bevel + Interactive Holographic Embossed Foil "Platform 9¾" */}
            <text x="498" y="388" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="112" letterSpacing="1.5" fill="#5D4415" fillOpacity="0.34" transform="translate(1.8,2.1)">
              Platform
            </text>
            <text x="498" y="388" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="112" letterSpacing="1.5" fill="#FFF5CC" fillOpacity="0.44" transform="translate(-0.8,-0.8)">
              Platform
            </text>
            <text x="498" y="388" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="112" letterSpacing="1.5" fill="url(#bnGold)" stroke="#7F5F1E" strokeWidth="1.8">
              Platform
            </text>
            <text x="498" y="388" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="112" letterSpacing="1.5" fill="url(#bnTextGlint)">
              Platform
            </text>

            <text x="802" y="389" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="118" fill="#5D4415" fillOpacity="0.34" transform="translate(1.8,2.1)">
              9
            </text>
            <text x="802" y="389" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="118" fill="#FFF5CC" fillOpacity="0.44" transform="translate(-0.8,-0.8)">
              9
            </text>
            <text x="802" y="389" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="118" fill="url(#bnGold)" stroke="#7F5F1E" strokeWidth="1.8">
              9
            </text>
            <text x="802" y="389" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="118" fill="url(#bnTextGlint)">
              9
            </text>
            <line x1="842" y1="376" x2="874" y2="314" stroke="#8E6C24" strokeWidth="5.4" strokeLinecap="round" />
            <text x="844" y="336" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="48" fill="url(#bnGold)" stroke="#7F5F1E" strokeWidth="1.1">3</text>
            <text x="874" y="386" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="48" fill="url(#bnGold)" stroke="#7F5F1E" strokeWidth="1.1">4</text>

            {/* Bottom fine print + clean serial number */}
            <text x="560" y="512" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="22" fill="#221912">
              Issued to {profile.wizardName} — subject to the Rules &amp; Regulations of the
            </text>
            <text x="560" y="540" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="22" letterSpacing="1" fill="#221912">
              Hogwarts Express Railway Authorities
            </text>
            <text x="260" y="544" fontFamily="Georgia, serif" fontSize="12" letterSpacing="2" fill="#8C6E2E">
              NO. {profile.ticketNumber}
            </text>
          </svg>

          {/* Subtle holographic pearl-gold glare plane moving smoothly over ticket stock */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: holo.active ? 1 : 0,
              mixBlendMode: 'soft-light',
              background: `radial-gradient(460px circle at ${(holo.px * 100).toFixed(1)}% ${(holo.py * 100).toFixed(1)}%, rgba(255,250,210,0.42), rgba(160,235,222,0.22) 28%, rgba(240,185,212,0.16) 46%, transparent 72%)`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
