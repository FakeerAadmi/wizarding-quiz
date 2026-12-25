'use client';

import React, { useRef, useState } from 'react';
import { useWizarding } from '@/context/WizardingContext';
import { downloadSvgAsPng } from '@/lib/exportSvg';
import { Download } from 'lucide-react';
import Link from 'next/link';

/**
 * Pale ivory-cream & embossed antique-gold Hogwarts Express ticket
 * matching the classic MinaLima ivory-foil edition.
 */
export function PersonalizedTicket() {
  const { profile, pushToast } = useWizarding();
  const svgRef = useRef<SVGSVGElement>(null);
  const [downloading, setDownloading] = useState(false);

  const hasPassedExam = Object.values(profile.bestGrades).some((g) => g === 'O' || g === 'E' || g === 'A');
  const unlocked = profile.sorted || hasPassedExam;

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

      <div className={`overflow-x-auto shadow-[0_26px_65px_-28px_rgba(30,20,10,0.48)] ${unlocked ? '' : 'opacity-80'}`}>
        <svg
          ref={svgRef}
          viewBox="0 0 1120 650"
          className="w-full h-auto block"
          aria-label="Ivory and embossed gold Hogwarts Express Ticket"
        >
          <defs>
            <radialGradient id="ivPaper" cx="50%" cy="46%" r="72%">
              <stop offset="0%" stopColor="#FCF9EE" />
              <stop offset="56%" stopColor="#F5EED8" />
              <stop offset="88%" stopColor="#ECE0C1" />
              <stop offset="100%" stopColor="#E3D3AC" />
            </radialGradient>
            <linearGradient id="ivGoldH" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9E7E36" />
              <stop offset="20%" stopColor="#D7BE7A" />
              <stop offset="40%" stopColor="#F2E4B5" />
              <stop offset="60%" stopColor="#B9974A" />
              <stop offset="80%" stopColor="#EEDCAE" />
              <stop offset="100%" stopColor="#8C6D2B" />
            </linearGradient>
            <linearGradient id="ivGoldV" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F2E5B7" />
              <stop offset="30%" stopColor="#D1B56E" />
              <stop offset="58%" stopColor="#A8863C" />
              <stop offset="82%" stopColor="#E6D297" />
              <stop offset="100%" stopColor="#8D6E2B" />
            </linearGradient>
            <radialGradient id="ivSun" cx="50%" cy="56%" r="44%">
              <stop offset="0%" stopColor="#DFC989" stopOpacity="0.34" />
              <stop offset="60%" stopColor="#E7D6A2" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#F5EED8" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x="0" y="0" width="1120" height="650" fill="url(#ivPaper)" />
          <rect x="16" y="16" width="1088" height="618" fill="none" stroke="url(#ivGoldH)" strokeWidth="4.5" rx="5" />
          <rect x="28" y="28" width="1064" height="594" fill="none" stroke="#B6954A" strokeWidth="1.8" rx="4" />
          <rect x="52" y="52" width="1016" height="546" fill="none" stroke="url(#ivGoldH)" strokeWidth="2.8" strokeDasharray="10 7" strokeOpacity="0.7" rx="4" />
          <rect x="74" y="74" width="972" height="502" fill="none" stroke="url(#ivGoldH)" strokeWidth="3.5" rx="4" />
          <rect x="84" y="84" width="952" height="482" fill="none" stroke="#B8984C" strokeWidth="1.4" strokeOpacity="0.75" rx="3" />

          {/* Corner rosettes */}
          {[
            [52, 52],
            [1068, 52],
            [52, 598],
            [1068, 598],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r="26" fill="#F6F0DC" stroke="#C7A960" strokeWidth="3" />
              <circle cx={cx} cy={cy} r="15" fill="#E8D8A7" stroke="#A6853A" strokeWidth="1.8" />
              <polygon
                points={`${cx},${cy - 11} ${cx + 3},${cy - 3} ${cx + 11},${cy} ${cx + 3},${cy + 3} ${cx},${cy + 11} ${cx - 3},${cy + 3} ${cx - 11},${cy} ${cx - 3},${cy - 3}`}
                fill="#9E7E36"
              />
            </g>
          ))}

          {/* Sunburst watermark */}
          <circle cx="560" cy="360" r="220" fill="url(#ivSun)" />
          {Array.from({ length: 36 }).map((_, i) => {
            const ang = (i * Math.PI * 2) / 36;
            const r1 = 80;
            const r2 = i % 2 === 0 ? 340 : 280;
            return (
              <line
                key={i}
                x1={560 + r1 * Math.cos(ang)}
                y1={360 + r1 * 0.45 * Math.sin(ang)}
                x2={560 + r2 * Math.cos(ang)}
                y2={360 + r2 * 0.45 * Math.sin(ang)}
                stroke="#BFA056"
                strokeWidth={i % 2 === 0 ? 1.3 : 0.8}
                strokeOpacity="0.28"
              />
            );
          })}

          {/* Subtle corner ticket metadata */}
          <text x="128" y="122" fontFamily="Georgia, serif" fontSize="15" letterSpacing="2.5" fill="#8C6E2E">
            NO. {profile.ticketNumber}
          </text>
          <text x="992" y="122" textAnchor="end" fontFamily="Georgia, serif" fontSize="15" letterSpacing="2.5" fill="#8C6E2E">
            1ST SEPT • 11 A.M.
          </text>

          {/* Primary dark sepia route heading */}
          <text x="560" y="178" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="54" letterSpacing="5" fill="#2D1F14">
            LONDON <tspan fontSize="30" dy="-12" letterSpacing="3">TO</tspan><tspan dy="12"> </tspan>HOGWARTS
          </text>
          <line x1="210" y1="198" x2="910" y2="198" stroke="url(#ivGoldH)" strokeWidth="2.2" />

          <text x="560" y="236" textAnchor="middle" fontFamily="Georgia, serif" fontSize="27" fill="#3C2A1A" letterSpacing="1.6">
            <tspan fontStyle="italic">for</tspan>
            <tspan dx="10" fontWeight="bold" fontSize="23" letterSpacing="3.5" fill="#2D1F14">ONE-WAY</tspan>
            <tspan dx="10" fontStyle="italic">travel</tspan>
          </text>

          {/* Compact engraved Hogwarts Crest sitting cleanly above Platform 9¾ */}
          <g transform="translate(560, 312) scale(0.95)">
            <path d="M -56,-52 Q 0,-66 56,-52 L 62,-36 Q 0,-49 -62,-36 Z" fill="#F6F0DC" stroke="#4D3721" strokeWidth="2" />
            <text x="0" y="-44" textAnchor="middle" fontFamily="Georgia, serif" fontSize="11" fontWeight="bold" letterSpacing="2" fill="#3C2A1A">
              HOGWARTS
            </text>
            <path d="M -38,-32 L 38,-32 L 38,8 C 38,31 20,46 0,55 C -20,46 -38,31 -38,8 Z" fill="#F7F1DE" stroke="#3B2919" strokeWidth="3.5" />
            <path d="M -32,-26 L 32,-26 L 32,7 C 32,26 16,39 0,47 C -16,39 -32,26 -32,7 Z" fill="#EDE0BA" stroke="#9B7C35" strokeWidth="1.5" />
            <line x1="0" y1="-26" x2="0" y2="46" stroke="#4A3521" strokeWidth="1.6" />
            <line x1="-32" y1="6" x2="32" y2="6" stroke="#4A3521" strokeWidth="1.6" />
            <text x="-16" y="-6" textAnchor="middle" fontFamily="Georgia, serif" fontSize="16" fontWeight="bold" fill="#4A3521">G</text>
            <text x="16" y="-6" textAnchor="middle" fontFamily="Georgia, serif" fontSize="16" fontWeight="bold" fill="#4A3521">S</text>
            <text x="-16" y="28" textAnchor="middle" fontFamily="Georgia, serif" fontSize="16" fontWeight="bold" fill="#4A3521">R</text>
            <text x="16" y="28" textAnchor="middle" fontFamily="Georgia, serif" fontSize="16" fontWeight="bold" fill="#4A3521">H</text>
            <polygon points="0,-10 15,6 0,22 -15,6" fill="#3B2919" stroke="#E5CE8F" strokeWidth="2" />
            <text x="0" y="13" textAnchor="middle" fontFamily="Georgia, serif" fontSize="20" fontWeight="bold" fill="#F5E9C2">H</text>
          </g>

          {/* Grand embossed champagne-gold Platform 9¾ */}
          <path d="M 160,446 Q 560,392 960,446" fill="none" stroke="#C5A65E" strokeWidth="2" strokeOpacity="0.6" />
          <text
            x="485"
            y="448"
            textAnchor="middle"
            fontFamily="Georgia, serif"
            fontStyle="italic"
            fontWeight="bold"
            fontSize="106"
            letterSpacing="2"
            fill="url(#ivGoldV)"
            stroke="#8F702B"
            strokeWidth="2"
          >
            Platform
          </text>
          <text
            x="788"
            y="449"
            textAnchor="middle"
            fontFamily="Georgia, serif"
            fontWeight="bold"
            fontSize="112"
            fill="url(#ivGoldV)"
            stroke="#8F702B"
            strokeWidth="2"
          >
            9
          </text>
          <line x1="832" y1="438" x2="864" y2="378" stroke="#9B7B34" strokeWidth="5" strokeLinecap="round" />
          <text x="834" y="400" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="46" fill="#9E7E36">
            3
          </text>
          <text x="862" y="446" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="46" fill="#9E7E36">
            4
          </text>

          <line x1="210" y1="478" x2="910" y2="478" stroke="url(#ivGoldH)" strokeWidth="2" />
          <text x="560" y="512" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="22" fill="#2D1F14">
            Issued to {profile.wizardName} — subject to the Rules &amp; Regulations of the
          </text>
          <text x="560" y="540" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="22" fill="#2D1F14">
            Hogwarts Express Railway Authorities
          </text>
        </svg>
      </div>
    </div>
  );
}
