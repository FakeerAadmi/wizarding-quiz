'use client';

import React, { useRef, useState } from 'react';
import { HOUSES } from '@/data/inUniverse';
import { useWizarding } from '@/context/WizardingContext';
import { downloadSvgAsPng } from '@/lib/exportSvg';
import { Download } from 'lucide-react';
import Link from 'next/link';

export function PersonalizedTicket() {
  const { profile, pushToast } = useWizarding();
  const svgRef = useRef<SVGSVGElement>(null);
  const [downloading, setDownloading] = useState(false);

  const hasPassedExam = Object.values(profile.bestGrades).some((g) => g === 'O' || g === 'E' || g === 'A');
  const unlocked = profile.sorted || hasPassedExam;
  const meta = HOUSES[profile.house];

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
      pushToast('Ticket downloaded', 'Saved at 2240×1300 px (exact MinaLima aspect ratio).', 'gold');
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
            Personalized Hogwarts Express Ticket
          </h2>
          <p className="text-sm text-[var(--ink-muted)]">
            {unlocked
              ? `Issued to ${profile.wizardName} • Ticket No. ${profile.ticketNumber} • Compartment ${profile.compartment} • Hover for gold foil tilt`
              : 'Get sorted into a House above (or pass one O.W.L. exam) to unlock your personalized boarding ticket.'}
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
            {downloading ? 'Preparing…' : 'Download High-Res PNG'}
          </button>
        ) : (
          <Link href="/exams" className="btn-outline rounded-full px-4 py-2 text-xs">
            Sit an O.W.L. Exam
          </Link>
        )}
      </div>

      <div className={`overflow-x-auto shadow-[0_26px_65px_-26px_rgba(40,6,12,0.6)] ${unlocked ? '' : 'opacity-85'}`}>
        <svg
          ref={svgRef}
          viewBox="0 0 1120 650"
          className="w-full h-auto block"
          aria-label="Personalized Hogwarts Express Ticket"
        >
          <defs>
            <linearGradient id="tGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8C6218" />
              <stop offset="30%" stopColor="#F4DC8D" />
              <stop offset="55%" stopColor="#BA8928" />
              <stop offset="80%" stopColor="#F2D883" />
              <stop offset="100%" stopColor="#7C5313" />
            </linearGradient>
            <radialGradient id="tParch" cx="50%" cy="46%" r="72%">
              <stop offset="0%" stopColor="#F8ECD0" />
              <stop offset="60%" stopColor="#EDD8AF" />
              <stop offset="100%" stopColor="#DEC08A" />
            </radialGradient>
            <linearGradient id="tBurg" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#701322" />
              <stop offset="55%" stopColor="#520B16" />
              <stop offset="100%" stopColor="#3B060E" />
            </linearGradient>
          </defs>

          <rect x="0" y="0" width="1120" height="650" fill="url(#tBurg)" />
          <rect x="18" y="18" width="1084" height="614" fill="none" stroke="url(#tGold)" strokeWidth="4.5" rx="6" />
          <rect x="34" y="34" width="1052" height="582" fill="url(#tParch)" stroke="url(#tGold)" strokeWidth="5" rx="5" />
          <rect x="44" y="44" width="1032" height="562" fill="none" stroke="#6B1220" strokeWidth="2" rx="3" />

          {/* Left Platform 9¾ Cartouche */}
          <rect x="64" y="64" width="140" height="522" fill="url(#tBurg)" stroke="url(#tGold)" strokeWidth="5" rx="5" />
          <rect x="74" y="74" width="120" height="502" fill="none" stroke="url(#tGold)" strokeWidth="1.8" rx="3" />
          <text x="134" y="142" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="16" letterSpacing="2" fill="#F4DC8D">
            PLATFORM
          </text>
          <text x="115" y="348" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="118" fill="url(#tGold)">
            9
          </text>
          <line x1="145" y1="336" x2="178" y2="274" stroke="url(#tGold)" strokeWidth="5" strokeLinecap="round" />
          <text x="150" y="294" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="46" fill="url(#tGold)">
            3
          </text>
          <text x="172" y="348" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="46" fill="url(#tGold)">
            4
          </text>
          <text x="134" y="510" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="16" letterSpacing="2" fill="#F4DC8D">
            KING&apos;S
          </text>
          <text x="134" y="532" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="16" letterSpacing="2" fill="#F4DC8D">
            CROSS
          </text>

          {/* Right Platform 9¾ Cartouche */}
          <rect x="916" y="64" width="140" height="522" fill="url(#tBurg)" stroke="url(#tGold)" strokeWidth="5" rx="5" />
          <rect x="926" y="74" width="120" height="502" fill="none" stroke="url(#tGold)" strokeWidth="1.8" rx="3" />
          <text x="986" y="142" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="16" letterSpacing="2" fill="#F4DC8D">
            PLATFORM
          </text>
          <text x="967" y="348" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="118" fill="url(#tGold)">
            9
          </text>
          <line x1="997" y1="336" x2="1030" y2="274" stroke="url(#tGold)" strokeWidth="5" strokeLinecap="round" />
          <text x="1002" y="294" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="46" fill="url(#tGold)">
            3
          </text>
          <text x="1024" y="348" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="46" fill="url(#tGold)">
            4
          </text>
          <text x="986" y="510" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="16" letterSpacing="2" fill="#F4DC8D">
            KING&apos;S
          </text>
          <text x="986" y="532" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="16" letterSpacing="2" fill="#F4DC8D">
            CROSS
          </text>

          {/* Top bar */}
          <rect x="226" y="72" width="148" height="42" rx="4" fill="#6B1220" fillOpacity="0.08" stroke="#6B1220" strokeWidth="2" />
          <text x="300" y="100" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="22" fill="#580D18">
            No. {profile.ticketNumber}
          </text>
          <rect x="746" y="72" width="148" height="42" rx="4" fill="#6B1220" fillOpacity="0.08" stroke="#6B1220" strokeWidth="2" />
          <text x="820" y="100" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="19" letterSpacing="2" fill="#580D18">
            {profile.compartment}
          </text>

          {/* Heading */}
          <text x="560" y="182" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="43" letterSpacing="3.5" fill="#4A0B14">
            HOGWARTS EXPRESS
          </text>
          <line x1="255" y1="205" x2="865" y2="205" stroke="url(#tGold)" strokeWidth="2.5" />

          <text x="560" y="250" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="28" fill="#2A1614">
            for ONE-WAY travel • Passenger:
          </text>
          <text x="560" y="294" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="34" fill={meta.primary}>
            {profile.wizardName} ({meta.name})
          </text>

          {/* Hero plaque */}
          <rect x="226" y="324" width="668" height="106" rx="9" fill="url(#tBurg)" stroke="url(#tGold)" strokeWidth="5" />
          <rect x="236" y="334" width="648" height="86" rx="5" fill="none" stroke="url(#tGold)" strokeWidth="2" />
          <text x="560" y="392" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="42" letterSpacing="4" fill="url(#tGold)">
            LONDON TO HOGWARTS
          </text>

          <text x="560" y="476" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="22" letterSpacing="3" fill="#4A0B14">
            KING&apos;S CROSS  ✦  1ST SEPTEMBER  ✦  11:00 A.M.
          </text>
          <line x1="260" y1="496" x2="860" y2="496" stroke="#9C6F20" strokeWidth="1.8" />
          <text x="560" y="536" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="27" fill="#2A1614">
            Ticket to be shown upon demand
          </text>
          <text x="560" y="562" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="13.5" letterSpacing="1.6" fill="#4A0B14">
            ISSUED SUBJECT TO THE RULES &amp; REGULATIONS OF
          </text>
          <text x="560" y="582" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="13.5" letterSpacing="1.6" fill="#4A0B14">
            THE HOGWARTS EXPRESS RAILWAY AUTHORITIES
          </text>
        </svg>
      </div>
    </div>
  );
}
