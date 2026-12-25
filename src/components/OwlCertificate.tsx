'use client';

import React, { useMemo, useRef, useState } from 'react';
import { SUBJECT_META, type OwlGrade, type SubjectId } from '@/data/types';
import { useWizarding } from '@/context/WizardingContext';
import { downloadSvgAsPng } from '@/lib/exportSvg';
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
 * finished with a bespoke scalloped crimson & embossed-gold Ministry of Magic wax seal.
 */
export function OwlCertificate() {
  const { profile, pushToast } = useWizarding();
  const svgRef = useRef<SVGSVGElement>(null);
  const [downloading, setDownloading] = useState(false);

  // Hand-pressed organic 20-lobe scalloped wax perimeter
  const waxEdgePath = useMemo(() => {
    const cx = 400;
    const cy = 900;
    const pts: string[] = [];
    const total = 120;
    for (let i = 0; i <= total; i++) {
      const a = (i / total) * Math.PI * 2;
      const r = 64 + 3.2 * Math.sin(18 * a) + 1.4 * Math.cos(7 * a + 0.6);
      pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
    }
    return `M ${pts.join(' L ')} Z`;
  }, []);

  const handleDownload = async () => {
    if (!svgRef.current) return;
    setDownloading(true);
    try {
      await downloadSvgAsPng(
        svgRef.current,
        `OWL_Results_${profile.wizardName.replace(/[^a-z0-9]/gi, '_')}.png`,
        1600,
        2120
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
          viewBox="0 0 800 1060"
          className="w-full h-auto block"
          aria-label="Ordinary Wizarding Level Results Parchment"
        >
          <defs>
            <radialGradient id="owlParch" cx="50%" cy="40%" r="76%">
              <stop offset="0%" stopColor="#FCF8EC" />
              <stop offset="65%" stopColor="#F3E9CE" />
              <stop offset="100%" stopColor="#E4D2A7" />
            </radialGradient>
            <radialGradient id="waxBody" cx="38%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#AD2538" />
              <stop offset="48%" stopColor="#771220" />
              <stop offset="86%" stopColor="#4A0912" />
              <stop offset="100%" stopColor="#35050B" />
            </radialGradient>
            <linearGradient id="sealGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F6E5A6" />
              <stop offset="45%" stopColor="#CFA142" />
              <stop offset="100%" stopColor="#8E671A" />
            </linearGradient>
            {/* Circular textPaths for the engraved Ministry seal ring */}
            <path id="sealTopArc" d="M 353,900 A 47,47 0 1,1 447,900" fill="none" />
            <path id="sealBotArc" d="M 353,900 A 47,47 0 1,0 447,900" fill="none" />
          </defs>

          <rect x="0" y="0" width="800" height="1060" fill="url(#owlParch)" />
          <rect x="30" y="30" width="740" height="1000" fill="none" stroke="#B6954A" strokeWidth="2.5" />
          <rect x="40" y="40" width="720" height="980" fill="none" stroke="#3B2919" strokeWidth="1" strokeOpacity="0.4" />

          <text x="400" y="114" textAnchor="middle" fontFamily="Georgia, serif" fontSize="29" fontWeight="bold" letterSpacing="3.5" fill="#2A1B12">
            ORDINARY WIZARDING
          </text>
          <text x="400" y="152" textAnchor="middle" fontFamily="Georgia, serif" fontSize="29" fontWeight="bold" letterSpacing="3.5" fill="#2A1B12">
            LEVEL RESULTS
          </text>
          <line x1="170" y1="176" x2="630" y2="176" stroke="#B6954A" strokeWidth="1.8" />

          <text x="240" y="218" textAnchor="middle" fontFamily="Georgia, serif" fontSize="15" fontWeight="bold" fill="#2A1B12" textDecoration="underline">
            Pass Grades:
          </text>
          <text x="240" y="246" textAnchor="middle" fontFamily="Georgia, serif" fontSize="15" fill="#3B2919">
            Outstanding (O)
          </text>
          <text x="240" y="270" textAnchor="middle" fontFamily="Georgia, serif" fontSize="15" fill="#3B2919">
            Exceeds Expectations (E)
          </text>
          <text x="240" y="294" textAnchor="middle" fontFamily="Georgia, serif" fontSize="15" fill="#3B2919">
            Acceptable (A)
          </text>

          <text x="560" y="218" textAnchor="middle" fontFamily="Georgia, serif" fontSize="15" fontWeight="bold" fill="#2A1B12" textDecoration="underline">
            Fail Grades:
          </text>
          <text x="560" y="246" textAnchor="middle" fontFamily="Georgia, serif" fontSize="15" fill="#3B2919">
            Poor (P)
          </text>
          <text x="560" y="270" textAnchor="middle" fontFamily="Georgia, serif" fontSize="15" fill="#3B2919">
            Dreadful (D)
          </text>
          <text x="560" y="294" textAnchor="middle" fontFamily="Georgia, serif" fontSize="15" fill="#3B2919">
            Troll (T)
          </text>

          <line x1="110" y1="328" x2="690" y2="328" stroke="#C5A65E" strokeWidth="1.2" />

          <text x="400" y="384" textAnchor="middle" fontFamily="Georgia, serif" fontSize="22" fontWeight="bold" letterSpacing="2.2" fill="#2A1B12">
            {profile.wizardName.toUpperCase()} HAS ACHIEVED:
          </text>

          {CERT_SUBJECTS.map((subj, idx) => {
            const y = 452 + idx * 52;
            const grade = profile.bestGrades[subj] as OwlGrade | undefined;
            return (
              <g key={subj}>
                <text x="140" y={y} fontFamily="Georgia, serif" fontSize="21" fill="#2A1B12">
                  {SUBJECT_META[subj].label}
                </text>
                <line x1="140" y1={y + 14} x2="660" y2={y + 14} stroke="#C7AD70" strokeWidth="0.8" strokeDasharray="3 4" />
                <text
                  x="656"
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

          {/* Bespoke Scalloped Ministry of Magic Official Wax Seal */}
          <g>
            {/* Subtle soft contact shadow under wax */}
            <circle cx="402" cy="905" r="64" fill="#3B2214" fillOpacity="0.22" />
            {/* Organic scalloped hand-pressed crimson wax */}
            <path d={waxEdgePath} fill="url(#waxBody)" stroke="#3D060D" strokeWidth="1.6" />
            {/* Embossed recessed outer ring */}
            <circle cx="400" cy="900" r="56" fill="none" stroke="url(#sealGold)" strokeWidth="2.2" />
            <circle cx="400" cy="900" r="39" fill="none" stroke="url(#sealGold)" strokeWidth="1.4" />
            <circle cx="400" cy="900" r="35" fill="none" stroke="#EBC96E" strokeWidth="0.8" strokeDasharray="2 3" />

            {/* Circular ring inscription */}
            <text fontFamily="Georgia, serif" fontSize="7.4" fontWeight="bold" letterSpacing="1.8" fill="#F2DC9B">
              <textPath href="#sealTopArc" startOffset="50%" textAnchor="middle">
                MINISTRY OF MAGIC
              </textPath>
            </text>
            <text fontFamily="Georgia, serif" fontSize="6.4" fontWeight="bold" letterSpacing="1.2" fill="#E8CE82">
              <textPath href="#sealBotArc" startOffset="50%" textAnchor="middle">
                EXAMINATIONS AUTHORITY
              </textPath>
            </text>

            {/* Twin crossed engraved wands behind M crest */}
            <line x1="378" y1="922" x2="422" y2="878" stroke="url(#sealGold)" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="422" y1="922" x2="378" y2="878" stroke="url(#sealGold)" strokeWidth="2.2" strokeLinecap="round" />

            {/* Central ornate stylized M monogram */}
            <text
              x="400"
              y="913"
              textAnchor="middle"
              fontFamily="Georgia, serif"
              fontSize="38"
              fontWeight="bold"
              fill="url(#sealGold)"
              stroke="#480912"
              strokeWidth="0.8"
            >
              M
            </text>

            {/* Side four-point stars */}
            <polygon points="354,900 356,897 359,900 356,903" fill="#F2DC9B" />
            <polygon points="441,900 444,897 446,900 444,903" fill="#F2DC9B" />
          </g>

          <text x="400" y="998" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="14" fill="#5A4636">
            Griselda Marchbanks, Chief Examiner
          </text>
        </svg>
      </div>
    </div>
  );
}
