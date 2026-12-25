'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useWizarding } from '@/context/WizardingContext';
import { downloadSvgAsPng } from '@/lib/exportSvg';
import { Download } from 'lucide-react';
import Link from 'next/link';

/**
 * Banknote-engraved ivory & antique-gold Hogwarts Express ticket
 * matching the currency-note trefoil lace, 45° palmette corners, side flourishes,
 * figure-8 intaglio guilloché lathe, recessed crest watermark, and upright
 * metallic gold-foil "Platform 9¾".
 */
export function PersonalizedTicket() {
  const { profile, pushToast } = useWizarding();
  const svgRef = useRef<SVGSVGElement>(null);
  const [downloading, setDownloading] = useState(false);

  const hasPassedExam = Object.values(profile.bestGrades).some((g) => g === 'O' || g === 'E' || g === 'A');
  const unlocked = profile.sorted || hasPassedExam;

  // Programmatic figure-8 banknote guilloché paths (computed once)
  const guillochePaths = useMemo(() => {
    const out: string[] = [];
    const cx = 560;
    const cy = 344;
    for (const dx of [-108, 108]) {
      for (let ring = 0; ring < 9; ring++) {
        const phase = (ring * Math.PI) / 9;
        const rx = 142 + ring * 4.4;
        const ry = 104 + ring * 3.4;
        const pts: string[] = [];
        const steps = 160;
        for (let s = 0; s <= steps; s++) {
          const t = (s / steps) * Math.PI * 2;
          const mod = 1 + 0.085 * Math.sin(14 * t + phase) + 0.03 * Math.cos(28 * t);
          pts.push(`${(cx + dx + rx * mod * Math.cos(t)).toFixed(1)},${(cy + ry * mod * Math.sin(t)).toFixed(1)}`);
        }
        out.push(`M ${pts.join(' L ')} Z`);
      }
    }
    return out;
  }, []);

  const handleDownload = async () => {
    if (!svgRef.current) return;
    setDownloading(true);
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

  // Marching trefoil coordinates around outer border
  const trefoils = useMemo(() => {
    const items: Array<{ x: number; y: number; r: number }> = [];
    for (let i = 0; i <= 36; i++) {
      const x = 32 + ((1056) * i) / 36;
      items.push({ x, y: 26, r: 0 });
      items.push({ x, y: 624, r: 180 });
    }
    for (let j = 0; j <= 19; j++) {
      const y = 54 + ((542) * j) / 19;
      items.push({ x: 26, y, r: -90 });
      items.push({ x: 1094, y, r: 90 });
    }
    return items;
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-3xl font-semibold text-[var(--ink-primary)]">
          Hogwarts Express Ticket
        </h2>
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

      <div className={`overflow-x-auto shadow-[0_26px_65px_-28px_rgba(30,20,10,0.52)] ${unlocked ? '' : 'opacity-85'}`}>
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
            <linearGradient id="bnGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A68232" />
              <stop offset="22%" stopColor="#E6C978" />
              <stop offset="38%" stopColor="#FFF0BC" />
              <stop offset="54%" stopColor="#B89038" />
              <stop offset="72%" stopColor="#EAD084" />
              <stop offset="88%" stopColor="#C9A249" />
              <stop offset="100%" stopColor="#8C6B24" />
            </linearGradient>
            <linearGradient id="bnHolo" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9FA69A" stopOpacity="0.4" />
              <stop offset="35%" stopColor="#B7C1B8" stopOpacity="0.28" />
              <stop offset="65%" stopColor="#B6A88E" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#A8A18E" stopOpacity="0.38" />
            </linearGradient>
          </defs>

          <rect x="0" y="0" width="1120" height="650" fill="url(#bnPaper)" />

          {/* Outer marching trefoil perimeter */}
          {trefoils.map((t, i) => (
            <g key={i} transform={`translate(${t.x.toFixed(1)},${t.y.toFixed(1)}) rotate(${t.r}) scale(9.2)`} fill="#9E7E36" fillOpacity="0.9">
              <ellipse cx="0" cy="-0.85" rx="0.4" ry="0.72" />
              <ellipse cx="-0.72" cy="-0.22" rx="0.56" ry="0.33" transform="rotate(-24 -0.72 -0.22)" />
              <ellipse cx="0.72" cy="-0.22" rx="0.56" ry="0.33" transform="rotate(24 0.72 -0.22)" />
              <rect x="-0.5" y="0.18" width="1.0" height="0.22" rx="0.08" />
              <path d="M -0.18,0.40 L 0.18,0.40 L 0.08,1.02 L -0.08,1.02 Z" />
            </g>
          ))}

          {/* Fine pearl line & diamond lattice double border */}
          <rect x="45" y="45" width="1030" height="560" fill="none" stroke="#9F7E36" strokeWidth="3.2" strokeDasharray="0.5 13.8" strokeLinecap="round" />
          <rect x="56" y="56" width="1008" height="538" fill="none" stroke="#8C6B24" strokeWidth="2.6" />
          <rect x="68" y="68" width="984" height="514" fill="none" stroke="#8C6B24" strokeWidth="2.6" />
          <rect x="62" y="62" width="996" height="526" fill="none" stroke="#9B7A32" strokeWidth="1.6" strokeDasharray="10 8" />

          {/* Four 45° diagonal triangular palmette corners */}
          {[
            { cx: 68, cy: 68, sx: 1, sy: 1 },
            { cx: 1052, cy: 68, sx: -1, sy: 1 },
            { cx: 68, cy: 582, sx: 1, sy: -1 },
            { cx: 1052, cy: 582, sx: -1, sy: -1 },
          ].map((c, idx) => (
            <g key={idx} transform={`translate(${c.cx},${c.cy}) scale(${c.sx},${c.sy})`}>
              <polygon points="0,0 158,0 0,158" fill="#F4ECD6" stroke="#8C6B24" strokeWidth="3.2" />
              <line x1="12" y1="135" x2="135" y2="12" stroke="#9B7A32" strokeWidth="2" />
              <path d="M 16,108 A 92,92 0 0,0 108,16" fill="none" stroke="#8E6E28" strokeWidth="3" />
              {[0, 1, 2, 3, 4, 5, 6].map((k) => {
                const ang = ((10 + k * 11.6) * Math.PI) / 180;
                const ro = k % 2 === 0 ? 106 : 86;
                return (
                  <path
                    key={k}
                    d={`M 20,20 Q ${(16 + ro * 0.58 * Math.cos(ang - 0.12)).toFixed(1)},${(16 + ro * 0.58 * Math.sin(ang - 0.12)).toFixed(1)} ${(16 + ro * Math.cos(ang)).toFixed(1)},${(16 + ro * Math.sin(ang)).toFixed(1)} Q ${(16 + ro * 0.58 * Math.cos(ang + 0.12)).toFixed(1)},${(16 + ro * 0.58 * Math.sin(ang + 0.12)).toFixed(1)} 20,20 Z`}
                    fill="#F6F0DF"
                    stroke="#8E6E28"
                    strokeWidth="2.2"
                  />
                );
              })}
              <circle cx="20" cy="20" r="14" fill="#9E7E36" />
              <circle cx="20" cy="20" r="6.5" fill="#F6F0DF" />
            </g>
          ))}

          {/* Left & Right baroque side vignettes */}
          {[
            { cx: 84, sx: 1 },
            { cx: 1036, sx: -1 },
          ].map((v, i) => (
            <g key={i} transform={`translate(${v.cx},325) scale(${v.sx},1)`} fill="none" stroke="#9B7A32" strokeLinecap="round" strokeLinejoin="round">
              <path d="M 0,-68 C 22,-68 32,-44 16,-32 C 5,-24 8,-10 26,-9 C 38,-8 40,0 40,0 C 40,0 38,8 26,9 C 8,10 5,24 16,32 C 32,44 22,68 0,68" strokeWidth="3.4" />
              <polygon points="0,-11 12,0 0,11 -12,0" fill="#A68232" stroke="none" />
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

          {/* Overlapping figure-8 banknote guilloché lathe */}
          <g fill="none" stroke="url(#bnHolo)" strokeWidth="1.05">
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

          {/* Primary dark letterpress heading */}
          <text x="560" y="164" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="53" letterSpacing="4.6" fill="#221912">
            LONDON <tspan fontSize="28" dy="-12" letterSpacing="2.4">TO</tspan><tspan dy="12"> </tspan>HOGWARTS
          </text>
          <text x="560" y="210" textAnchor="middle" fontFamily="Georgia, serif" fontSize="27" fill="#2A1E15" letterSpacing="1.4">
            <tspan fontStyle="italic">for</tspan>
            <tspan dx="10" fontWeight="bold" fontSize="23" letterSpacing="3">ONE WAY</tspan>
            <tspan dx="10" fontStyle="italic">travel</tspan>
          </text>

          {/* Upright metallic antique-gold foil "Platform 9¾" */}
          <text x="498" y="388" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="112" letterSpacing="1.5" fill="#5D4415" fillOpacity="0.28" transform="translate(2,2)">
            Platform
          </text>
          <text x="498" y="388" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="112" letterSpacing="1.5" fill="url(#bnGold)" stroke="#7F5F1E" strokeWidth="1.8">
            Platform
          </text>

          <text x="802" y="389" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="118" fill="#5D4415" fillOpacity="0.28" transform="translate(2,2)">
            9
          </text>
          <text x="802" y="389" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="118" fill="url(#bnGold)" stroke="#7F5F1E" strokeWidth="1.8">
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
      </div>
    </div>
  );
}
