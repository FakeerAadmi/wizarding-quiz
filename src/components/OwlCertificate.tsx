'use client';

import React, { useRef, useState } from 'react';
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
 * finished with the embossed antique-gold & deep royal-purple Ministry of Magic medallion seal.
 */
export function OwlCertificate() {
  const { profile, pushToast } = useWizarding();
  const svgRef = useRef<SVGSVGElement>(null);
  const [downloading, setDownloading] = useState(false);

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
            <clipPath id="ministrySealClip">
              <circle cx="400" cy="892" r="58" />
            </clipPath>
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

          {/* Book-inspired deep royal-purple & antique-gold Ministry of Magic medallion seal */}
          <g>
            <circle cx="402" cy="896" r="59" fill="#2A1710" fillOpacity="0.28" />
            <image
              href={assetPath('/emblems/ministry-seal.jpg')}
              x="319"
              y="811"
              width="162"
              height="162"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#ministrySealClip)"
            />
            <circle cx="400" cy="892" r="58" fill="none" stroke="#9B772A" strokeWidth="1.8" />
          </g>

          <text x="400" y="976" textAnchor="middle" fontFamily="Georgia, serif" fontSize="10.5" fontWeight="bold" letterSpacing="2" fill="#5A4636">
            MINISTRY OF MAGIC • WIZARDING EXAMINATIONS AUTHORITY
          </text>
          <text x="400" y="1004" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="14" fill="#5A4636">
            Griselda Marchbanks, Chief Examiner
          </text>
        </svg>
      </div>
    </div>
  );
}
