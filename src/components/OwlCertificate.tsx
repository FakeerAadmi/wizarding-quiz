'use client';

import React, { useMemo, useRef, useState } from 'react';
import { SUBJECT_META, type OwlGrade, type SubjectId } from '@/data/types';
import { useWizarding } from '@/context/WizardingContext';
import { downloadSvgAsPng } from '@/lib/exportSvg';
import { assetPath } from '@/lib/assetPath';
import { Download, Printer } from 'lucide-react';

const CERT_SUBJECTS: Exclude<SubjectId, 'mixed'>[] = [
  'creatures',
  'charms',
  'dada',
  'herbology',
  'history',
  'potions',
  'transfiguration',
];

/**
 * O.W.L. Results Parchment styled after Half-Blood Prince, Ch. 5,
 * elevated with banknote-grade engraved filigree corners, pearl dot borders,
 * cotton-parchment weave, official top Hogwarts Crest medallion, recessed
 * archival crest watermark, and deep royal-purple Ministry of Magic medallion seal.
 */
export function OwlCertificate() {
  const { profile, pushToast } = useWizarding();
  const svgRef = useRef<SVGSVGElement>(null);
  const [downloading, setDownloading] = useState(false);

  // Scalloped Victorian dome corner geometry in (0..92) local corner space
  const cornerArc = useMemo(() => {
    const r = 48;
    const pts: string[] = [];
    for (let k = 0; k < 5; k++) {
      const a = ((12 + k * 16.5) * Math.PI) / 180;
      const ox = 16 + r * Math.cos(a);
      const oy = 16 + r * Math.sin(a);
      pts.push(
        `M 16,16 Q ${(16 + r * 0.56 * Math.cos(a - 0.14)).toFixed(1)},${(16 + r * 0.56 * Math.sin(a - 0.14)).toFixed(1)} ${ox.toFixed(1)},${oy.toFixed(1)} Q ${(16 + r * 0.56 * Math.cos(a + 0.14)).toFixed(1)},${(16 + r * 0.56 * Math.sin(a + 0.14)).toFixed(1)} 16,16 Z`
      );
    }
    return pts;
  }, []);

  const handleDownload = async () => {
    if (!svgRef.current) return;
    setDownloading(true);
    try {
      await downloadSvgAsPng(
        svgRef.current,
        `OWL_Results_${profile.wizardName.replace(/[^a-z0-9]/gi, '_')}.png`,
        1600,
        2200
      );
      pushToast('Results parchment downloaded', 'Saved as a crisp PNG.', 'gold');
    } catch {
      pushToast('Download failed', 'Try using Print instead.', 'muted');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-3xl font-semibold text-[var(--ink-primary)]">
          O.W.L. Results Parchment
        </h2>
        <div className="no-print flex gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-outline rounded-full px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" /> Print
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="btn-crimson rounded-full px-4 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            {downloading ? 'Preparing…' : 'Download PNG'}
          </button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto shadow-[0_26px_65px_-28px_rgba(30,20,10,0.48)]">
        <svg
          ref={svgRef}
          viewBox="0 0 800 1100"
          className="w-full h-auto block"
          aria-label="Ordinary Wizarding Level Results Parchment"
        >
          <defs>
            <radialGradient id="owlParch" cx="50%" cy="38%" r="76%">
              <stop offset="0%" stopColor="#FCF8EC" />
              <stop offset="62%" stopColor="#F3E9CE" />
              <stop offset="100%" stopColor="#E1CEA0" />
            </radialGradient>
            <pattern id="owlPaper" width="44" height="44" patternUnits="userSpaceOnUse">
              <line x1="0" y1="8" x2="44" y2="8" stroke="#BFA878" strokeWidth="0.45" strokeOpacity="0.16" />
              <line x1="0" y1="24" x2="44" y2="24" stroke="#CEBC90" strokeWidth="0.40" strokeOpacity="0.13" />
              <line x1="0" y1="38" x2="44" y2="38" stroke="#B69F6E" strokeWidth="0.35" strokeOpacity="0.12" />
              <line x1="12" y1="0" x2="12" y2="44" stroke="#BFA878" strokeWidth="0.32" strokeOpacity="0.10" />
              <line x1="30" y1="0" x2="30" y2="44" stroke="#CEBC90" strokeWidth="0.30" strokeOpacity="0.09" />
              <circle cx="7" cy="18" r="0.55" fill="#927C52" fillOpacity="0.12" />
              <circle cx="36" cy="11" r="0.45" fill="#927C52" fillOpacity="0.10" />
            </pattern>
            <linearGradient id="owlGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#9A7527" />
              <stop offset="50%" stopColor="#C9A249" />
              <stop offset="100%" stopColor="#7E5D1A" />
            </linearGradient>
            <clipPath id="owlTopCrestClip">
              <circle cx="400" cy="96" r="32" />
            </clipPath>
            <clipPath id="owlWatermarkClip">
              <circle cx="400" cy="610" r="154" />
            </clipPath>
            <clipPath id="ministrySealClip">
              <circle cx="400" cy="918" r="58" />
            </clipPath>
          </defs>

          {/* Warm antique parchment ground + cotton-rag weave */}
          <rect x="0" y="0" width="800" height="1100" fill="url(#owlParch)" />
          <rect x="0" y="0" width="800" height="1100" fill="url(#owlPaper)" />

          {/* Engraved banknote-style perimeter: pearl dot line + double hairline frames */}
          <rect x="22" y="22" width="756" height="1056" fill="none" stroke="#9E7E36" strokeWidth="2.4" strokeDasharray="0.5 11.5" strokeLinecap="round" />
          <rect x="34" y="34" width="732" height="1032" fill="none" stroke="#8C6B24" strokeWidth="2.6" />
          <rect x="40" y="40" width="720" height="1020" fill="none" stroke="#B6954A" strokeWidth="1.0" />
          <rect x="47" y="47" width="706" height="1006" fill="none" stroke="#3B2919" strokeWidth="1.0" strokeOpacity="0.45" />

          {/* Four Victorian scalloped filigree corner cartouches */}
          {[
            { x: 47, y: 47, sx: 1, sy: 1 },
            { x: 753, y: 47, sx: -1, sy: 1 },
            { x: 47, y: 1053, sx: 1, sy: -1 },
            { x: 753, y: 1053, sx: -1, sy: -1 },
          ].map((c, idx) => (
            <g key={idx} transform={`translate(${c.x},${c.y}) scale(${c.sx},${c.sy})`}>
              <polygon points="0,0 82,0 0,82" fill="#F4ECD6" stroke="#8C6B24" strokeWidth="1.8" />
              <line x1="8" y1="68" x2="68" y2="8" stroke="#9B7A32" strokeWidth="1.0" />
              <path d="M 16,58 A 42,42 0 0,0 58,16" fill="none" stroke="#8E6E28" strokeWidth="1.6" />
              {cornerArc.map((d, i) => (
                <path key={i} d={d} fill="#FAF4E4" stroke="#8C6B24" strokeWidth="1.2" />
              ))}
              <circle cx="16" cy="16" r="7.5" fill="#9E7E36" />
              <circle cx="16" cy="16" r="3.2" fill="#F8F2E2" />
              {/* Tiny corner diamond clasp */}
              <polygon points="48,48 54,42 60,48 54,54" fill="#A68232" opacity="0.72" />
            </g>
          ))}

          {/* Top & bottom midpoint ornamental diamond clasps */}
          <polygon points="400,26 410,34 400,42 390,34" fill="#9E7E36" />
          <polygon points="400,1058 410,1066 400,1074 390,1066" fill="#9E7E36" />

          {/* Recessed archival Hogwarts Crest security watermark behind grade table */}
          <g opacity="0.075">
            <image
              href={assetPath('/emblems/hogwarts-crest.jpg')}
              x="186"
              y="396"
              width="428"
              height="428"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#owlWatermarkClip)"
            />
          </g>

          {/* Official Top Hogwarts Crest Medallion */}
          <g>
            <line x1="150" y1="96" x2="352" y2="96" stroke="url(#owlGold)" strokeWidth="1.4" />
            <line x1="448" y1="96" x2="650" y2="96" stroke="url(#owlGold)" strokeWidth="1.4" />
            <polygon points="348,96 355,91 362,96 355,101" fill="#9E7E36" />
            <polygon points="438,96 445,91 452,96 445,101" fill="#9E7E36" />
            <circle cx="401" cy="98" r="33" fill="#2A1710" fillOpacity="0.18" />
            <image
              href={assetPath('/emblems/hogwarts-crest.jpg')}
              x="355"
              y="51"
              width="90"
              height="90"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#owlTopCrestClip)"
            />
            <circle cx="400" cy="96" r="32" fill="none" stroke="#9B772A" strokeWidth="2.0" />
          </g>

          {/* Authority Heading & Registry Reference */}
          <text x="400" y="154" textAnchor="middle" fontFamily="Georgia, serif" fontSize="10.5" fontWeight="bold" letterSpacing="2.8" fill="#7D5E24">
            WIZARDING EXAMINATIONS AUTHORITY • REG. NO. {profile.ticketNumber}
          </text>

          <text x="400" y="198" textAnchor="middle" fontFamily="Georgia, serif" fontSize="30" fontWeight="bold" letterSpacing="3.8" fill="#2A1B12">
            ORDINARY WIZARDING
          </text>
          <text x="400" y="236" textAnchor="middle" fontFamily="Georgia, serif" fontSize="30" fontWeight="bold" letterSpacing="3.8" fill="#2A1B12">
            LEVEL RESULTS
          </text>

          {/* Ornamental divider rule with center diamond */}
          <line x1="150" y1="256" x2="386" y2="256" stroke="#B6954A" strokeWidth="1.4" />
          <polygon points="400,250 407,256 400,262 393,256" fill="#9E7E36" />
          <line x1="414" y1="256" x2="650" y2="256" stroke="#B6954A" strokeWidth="1.4" />

          {/* Pass / Fail legend with center vertical hairline */}
          <line x1="400" y1="280" x2="400" y2="364" stroke="#C5A65E" strokeWidth="0.9" strokeDasharray="3 4" />

          <text x="235" y="294" textAnchor="middle" fontFamily="Georgia, serif" fontSize="14.5" fontWeight="bold" fill="#2A1B12" textDecoration="underline">
            Pass Grades:
          </text>
          <text x="235" y="318" textAnchor="middle" fontFamily="Georgia, serif" fontSize="14.5" fill="#3B2919">
            Outstanding (O)
          </text>
          <text x="235" y="340" textAnchor="middle" fontFamily="Georgia, serif" fontSize="14.5" fill="#3B2919">
            Exceeds Expectations (E)
          </text>
          <text x="235" y="362" textAnchor="middle" fontFamily="Georgia, serif" fontSize="14.5" fill="#3B2919">
            Acceptable (A)
          </text>

          <text x="565" y="294" textAnchor="middle" fontFamily="Georgia, serif" fontSize="14.5" fontWeight="bold" fill="#2A1B12" textDecoration="underline">
            Fail Grades:
          </text>
          <text x="565" y="318" textAnchor="middle" fontFamily="Georgia, serif" fontSize="14.5" fill="#3B2919">
            Poor (P)
          </text>
          <text x="565" y="340" textAnchor="middle" fontFamily="Georgia, serif" fontSize="14.5" fill="#3B2919">
            Dreadful (D)
          </text>
          <text x="565" y="362" textAnchor="middle" fontFamily="Georgia, serif" fontSize="14.5" fill="#3B2919">
            Troll (T)
          </text>

          <line x1="112" y1="390" x2="688" y2="390" stroke="#C5A65E" strokeWidth="1.2" />

          <text x="400" y="436" textAnchor="middle" fontFamily="Georgia, serif" fontSize="21" fontWeight="bold" letterSpacing="2.4" fill="#2A1B12">
            {profile.wizardName.toUpperCase()} HAS ACHIEVED:
          </text>

          {CERT_SUBJECTS.map((subj, idx) => {
            const y = 496 + idx * 50;
            const grade = profile.bestGrades[subj] as OwlGrade | undefined;
            return (
              <g key={subj}>
                <polygon points={`122,${y - 6} 127,${y - 10} 132,${y - 6} 127,${y - 2}`} fill="#B6954A" />
                <text x="144" y={y} fontFamily="Georgia, serif" fontSize="20.5" fill="#2A1B12">
                  {SUBJECT_META[subj].label}
                </text>
                <line x1="144" y1={y + 13} x2="668" y2={y + 13} stroke="#C7AD70" strokeWidth="0.85" strokeDasharray="3 4" />
                <text
                  x="664"
                  y={y}
                  textAnchor="end"
                  fontFamily="Georgia, serif"
                  fontSize="24"
                  fontWeight="bold"
                  fontStyle={grade ? 'normal' : 'italic'}
                  fill={grade ? '#6B1220' : '#8A7865'}
                >
                  {grade ?? '—'}
                </text>
              </g>
            );
          })}

          {/* Deep royal-purple & antique-gold Ministry of Magic medallion seal */}
          <g>
            <line x1="160" y1="918" x2="322" y2="918" stroke="#C5A65E" strokeWidth="1.0" />
            <line x1="478" y1="918" x2="640" y2="918" stroke="#C5A65E" strokeWidth="1.0" />
            <circle cx="402" cy="922" r="59" fill="#2A1710" fillOpacity="0.28" />
            <image
              href={assetPath('/emblems/ministry-seal.jpg')}
              x="319"
              y="837"
              width="162"
              height="162"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#ministrySealClip)"
            />
            <circle cx="400" cy="918" r="58" fill="none" stroke="#9B772A" strokeWidth="1.8" />
          </g>

          {/* Engraved signature flourish */}
          <path
            d="M 290,998 Q 345,986 400,998 Q 455,1010 510,998"
            fill="none"
            stroke="#8C6B24"
            strokeWidth="0.9"
            strokeOpacity="0.65"
          />

          <text x="400" y="1018" textAnchor="middle" fontFamily="Georgia, serif" fontSize="10" fontWeight="bold" letterSpacing="2" fill="#5A4636">
            MINISTRY OF MAGIC • WIZARDING EXAMINATIONS AUTHORITY
          </text>
          <text x="400" y="1042" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="14" fill="#5A4636">
            Griselda Marchbanks, Chief Examiner
          </text>
        </svg>
      </div>
    </div>
  );
}
