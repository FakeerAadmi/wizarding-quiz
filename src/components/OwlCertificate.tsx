'use client';

import React, { useRef, useState } from 'react';
import { HOUSES } from '@/data/inUniverse';
import {
  OWL_GRADE_META,
  SUBJECT_META,
  type OwlGrade,
  type SubjectId,
} from '@/data/types';
import { useWizarding } from '@/context/WizardingContext';
import { downloadSvgAsPng } from '@/lib/exportSvg';
import { Download, Printer } from 'lucide-react';

const CERT_SUBJECTS: Exclude<SubjectId, 'mixed'>[] = [
  'potions',
  'dada',
  'charms',
  'transfiguration',
  'creatures',
  'history',
  'herbology',
];

export function OwlCertificate() {
  const { profile, pushToast } = useWizarding();
  const svgRef = useRef<SVGSVGElement>(null);
  const [downloading, setDownloading] = useState(false);

  const meta = HOUSES[profile.house];

  const handleDownload = async () => {
    if (!svgRef.current) return;
    setDownloading(true);
    try {
      await downloadSvgAsPng(
        svgRef.current,
        `OWL_Certificate_${profile.wizardName.replace(/[^a-z0-9]/gi, '_')}.png`,
        2000,
        1414
      );
      pushToast('Certificate downloaded', 'Saved as a crisp 2000×1414 PNG ready to print.', 'gold');
    } catch {
      pushToast('Download failed', 'Try using the Print button instead.', 'muted');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[var(--ink-primary)]">
            Official O.W.L. Parchment Certificate
          </h2>
          <p className="text-sm text-[var(--ink-muted)]">
            Updates automatically as you sit exams in the O.W.L. Exam Hall. Hover to catch the gold sheen.
          </p>
        </div>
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

      {/* Standalone exportable SVG certificate */}
      <div className="overflow-x-auto shadow-[0_26px_65px_-28px_rgba(0,0,0,0.55)]">
        <svg
          ref={svgRef}
          viewBox="0 0 1000 707"
          className="w-full h-auto block"
          aria-label="Official Ordinary Wizarding Level Certificate"
        >
          <defs>
            <radialGradient id="certBg" cx="50%" cy="46%" r="72%">
              <stop offset="0%" stopColor="#FAF1DC" />
              <stop offset="60%" stopColor="#F0E0BC" />
              <stop offset="100%" stopColor="#DEC28C" />
            </radialGradient>
            <linearGradient id="certGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8A6118" />
              <stop offset="35%" stopColor="#E6BE5E" />
              <stop offset="65%" stopColor="#B88625" />
              <stop offset="100%" stopColor="#7C5312" />
            </linearGradient>
          </defs>

          <rect x="0" y="0" width="1000" height="707" fill="url(#certBg)" />
          <rect x="26" y="26" width="948" height="655" fill="none" stroke={meta.primary} strokeWidth="6" />
          <rect x="38" y="38" width="924" height="631" fill="none" stroke="url(#certGold)" strokeWidth="2.5" />
          <rect x="46" y="46" width="908" height="615" fill="none" stroke={meta.primary} strokeWidth="1" strokeOpacity="0.6" />

          {/* Corner stars */}
          {[
            [56, 56],
            [944, 56],
            [56, 651],
            [944, 651],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="6" fill={meta.primary} stroke="#DFB859" strokeWidth="2" />
          ))}

          {/* Header */}
          <text
            x="500"
            y="108"
            textAnchor="middle"
            fontFamily="Georgia, serif"
            fontSize="16"
            letterSpacing="4"
            fill={meta.primary}
            fontWeight="bold"
          >
            MINISTRY OF MAGIC • WIZARDING EXAMINATIONS AUTHORITY
          </text>
          <text
            x="500"
            y="162"
            textAnchor="middle"
            fontFamily="Georgia, serif"
            fontSize="44"
            fill="#2B1611"
            fontWeight="bold"
          >
            Ordinary Wizarding Levels
          </text>
          <line x1="210" y1="184" x2="790" y2="184" stroke="url(#certGold)" strokeWidth="2" />

          <text
            x="500"
            y="224"
            textAnchor="middle"
            fontFamily="Georgia, serif"
            fontStyle="italic"
            fontSize="20"
            fill="#4A3224"
          >
            This is to certify that
          </text>
          <text
            x="500"
            y="272"
            textAnchor="middle"
            fontFamily="Georgia, serif"
            fontSize="40"
            fill={meta.primary}
            fontWeight="bold"
          >
            {profile.wizardName}
          </text>
          <text
            x="500"
            y="305"
            textAnchor="middle"
            fontFamily="Georgia, serif"
            fontSize="17"
            fill="#4B3527"
            letterSpacing="1.5"
          >
            {meta.name.toUpperCase()} HOUSE  •  {meta.colorsLabel.toUpperCase()}  •  {profile.housePoints} HOUSE POINTS
          </text>

          {/* Subject grade ledger */}
          <rect x="135" y="334" width="730" height="248" fill="#FAF3E2" fillOpacity="0.72" stroke="#C59D4B" strokeWidth="1.5" rx="4" />
          <line x1="135" y1="370" x2="865" y2="370" stroke="#C59D4B" strokeWidth="1" />
          <text x="165" y="358" fontFamily="Georgia, serif" fontSize="14" fontWeight="bold" fill={meta.primary} letterSpacing="1.5">
            EXAMINATION SUBJECT
          </text>
          <text x="835" y="358" textAnchor="end" fontFamily="Georgia, serif" fontSize="14" fontWeight="bold" fill={meta.primary} letterSpacing="1.5">
            MARK
          </text>

          {CERT_SUBJECTS.map((subj, idx) => {
            const y = 398 + idx * 27;
            const grade = profile.bestGrades[subj] as OwlGrade | undefined;
            const label = grade ? `${grade} — ${OWL_GRADE_META[grade].label}` : 'Not yet sat';
            return (
              <g key={subj}>
                <text x="165" y={y} fontFamily="Georgia, serif" fontSize="16" fill="#2B1611">
                  {SUBJECT_META[subj].label}
                </text>
                <text
                  x="835"
                  y={y}
                  textAnchor="end"
                  fontFamily="Georgia, serif"
                  fontSize="16"
                  fontWeight={grade ? 'bold' : 'normal'}
                  fontStyle={grade ? 'normal' : 'italic'}
                  fill={grade ? meta.primary : '#7C6957'}
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* Signature & wax seal */}
          <line x1="165" y1="628" x2="365" y2="628" stroke="#5A402E" strokeWidth="1" />
          <text x="265" y="648" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="14" fill="#4A3224">
            Griselda Marchbanks, Chief Examiner
          </text>

          <circle cx="500" cy="624" r="28" fill={meta.primary} stroke="#DFB859" strokeWidth="2.5" />
          <text x="500" y="631" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="22" fill="#F6E29C">
            H
          </text>

          <line x1="635" y1="628" x2="835" y2="628" stroke="#5A402E" strokeWidth="1" />
          <text x="735" y="648" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="14" fill="#4A3224">
            Wand: {profile.wand.slice(0, 34)}
          </text>
        </svg>
      </div>
    </div>
  );
}
