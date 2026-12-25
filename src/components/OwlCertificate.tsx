'use client';

import React, { useRef, useState } from 'react';
import { SUBJECT_META, type OwlGrade, type SubjectId } from '@/data/types';
import { useWizarding } from '@/context/WizardingContext';
import { downloadSvgAsPng } from '@/lib/exportSvg';
import { Download, Printer } from 'lucide-react';

// Alphabetical order matching Harry's official parchment in Half-Blood Prince, Ch. 5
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
 * Strict Book-Canon O.W.L. Results Parchment
 * Styled faithfully after Half-Blood Prince, Ch. 5 ("An Excess of Phlegm"):
 *   - ORDINARY WIZARDING LEVEL RESULTS
 *   - Pass Grades / Fail Grades key
 *   - <WIZARD NAME> HAS ACHIEVED:
 *   - Subject list with clean letter grades + crimson Ministry wax seal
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
            <radialGradient id="waxSeal" cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#A62436" />
              <stop offset="55%" stopColor="#721220" />
              <stop offset="100%" stopColor="#460912" />
            </radialGradient>
          </defs>

          <rect x="0" y="0" width="800" height="1060" fill="url(#owlParch)" />
          <rect x="30" y="30" width="740" height="1000" fill="none" stroke="#B6954A" strokeWidth="2.5" />
          <rect x="40" y="40" width="720" height="980" fill="none" stroke="#3B2919" strokeWidth="1" strokeOpacity="0.4" />

          {/* Title (Half-Blood Prince, Ch. 5 exact text) */}
          <text x="400" y="114" textAnchor="middle" fontFamily="Georgia, serif" fontSize="29" fontWeight="bold" letterSpacing="3.5" fill="#2A1B12">
            ORDINARY WIZARDING
          </text>
          <text x="400" y="152" textAnchor="middle" fontFamily="Georgia, serif" fontSize="29" fontWeight="bold" letterSpacing="3.5" fill="#2A1B12">
            LEVEL RESULTS
          </text>
          <line x1="170" y1="176" x2="630" y2="176" stroke="#B6954A" strokeWidth="1.8" />

          {/* Pass / Fail Grades Key (exact canon) */}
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

          {/* Exact canonical declaration */}
          <text x="400" y="384" textAnchor="middle" fontFamily="Georgia, serif" fontSize="22" fontWeight="bold" letterSpacing="2.2" fill="#2A1B12">
            {profile.wizardName.toUpperCase()} HAS ACHIEVED:
          </text>

          {/* Subject rows */}
          {CERT_SUBJECTS.map((subj, idx) => {
            const y = 456 + idx * 54;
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

          {/* Crimson Ministry Wax Seal */}
          <circle cx="400" cy="918" r="46" fill="url(#waxSeal)" stroke="#520B15" strokeWidth="3" />
          <circle cx="400" cy="918" r="37" fill="none" stroke="#DFB859" strokeWidth="1.4" strokeOpacity="0.6" />
          <text x="400" y="929" textAnchor="middle" fontFamily="Georgia, serif" fontSize="34" fontWeight="bold" fill="#F2DC9B">
            H
          </text>
          <text x="400" y="998" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="14" fill="#5A4636">
            Wizarding Examinations Authority • Ministry of Magic
          </text>
        </svg>
      </div>
    </div>
  );
}
