import type { Metadata } from 'next';
import {
  Cormorant_Garamond,
  Cinzel_Decorative,
  EB_Garamond,
  Instrument_Sans,
} from 'next/font/google';
import './globals.css';
import { WizardingProvider } from '@/context/WizardingContext';
import { AppShell } from '@/components/AppShell';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
});

const cinzelDec = Cinzel_Decorative({
  subsets: ['latin'],
  weight: ['700'],
  variable: '--font-cinzel-dec',
});

const ebGaramond = EB_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-eb-garamond',
});

const instrument = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-instrument',
});

export const metadata: Metadata = {
  title: 'Wizarding Examinations Authority — Harry Potter Quiz & House Cup',
  description:
    'A canon-verified Harry Potter quiz hall, O.W.L. examination archive, Rita Skeeter myth-buster, live House Cup hourglasses, and personalized Hogwarts Express keepsakes.',
};

const FOUC_SCRIPT = `(function(){try{var s=localStorage.getItem("color-scheme");var m=document.querySelector('meta[name="color-scheme"]');if(m){m.content=(s==="light"||s==="dark")?s:"light dark";}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${cinzelDec.variable} ${ebGaramond.variable} ${instrument.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: FOUC_SCRIPT }} />
      </head>
      <body>
        <WizardingProvider>
          <AppShell>{children}</AppShell>
        </WizardingProvider>
      </body>
    </html>
  );
}
