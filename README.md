# The Wizarding Examinations Authority

A full-stack **Next.js (App Router) + Supabase** Harry Potter quiz platform built for hardcore fans who care about canon accuracy—featuring strict UK book canon citations alongside clearly tagged Film, Pottermore / Wizarding World, Hogwarts Legacy (1890), and Fantastic Beasts lore.

## Features
- **O.W.L.s Exam Hall (`/exams`)**: 45 verified questions across all 7 subjects, 4 difficulty tiers, live **Strict UK Book Canon** toggle, real **O / E / A / P / D / T** grading, exact book/chapter citations, and House Point scoring.
- **Canon Fact vs. Rita Skeeter's Quick-Quotes Quill (`/skeeter`)**: Fact-check 16 famous book-vs-film traps and fan misconceptions.
- **Who Said It? (`/quotes`)**: 14 memorable & deep-cut quotes spanning the novels and expanded wizarding world.
- **Live House Cup Hall (`/house-cup`)**: 4 sculpted SVG jeweled hourglasses (with **book-accurate blue & bronze eagle for Ravenclaw**), top wizards leaderboard, and live House Points ledger.
- **My Trunk (`/trunk`)**: Interactive 6-question Sorting Ceremony, Wand & Patronus registry, downloadable **O.W.L. Parchment Certificate (PNG)**, and unlocked **Personalized Hogwarts Express Ticket (PNG)**.
- **In-Universe Quirks**: Marauder's Map unfurl cover (*"I solemnly swear that I am up to no good"* / *"Mischief managed"*), **Lumos / Nox** theme toggle with subtle wand-tip glow, darting **Golden Snitch (+150 pts)**, **Ravenclaw Bronze Eagle Knocker riddles (+25 pts)**, and opt-in synthesized Web Audio chimes.

## Quick Start (Zero-Config Local Mode)
The app works immediately out of the box—saving your profile, House, O.W.L. grades, and House Cup updates in `localStorage`.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Upgrading to Free Cloud Accounts & Live Global House Cup (5 Minutes)
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste [`supabase/schema.sql`](./supabase/schema.sql), and click **Run**.
3. Copy `.env.example` to `.env.local` and fill in your Supabase **Project URL** and **Anon Key**:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
4. Restart `npm run dev`—you now have real Supabase Auth, Postgres persistence, a server-capped `award_house_points` RPC, and live Supabase Realtime House Cup updates!

## Free Hosting on Vercel
1. Push this `wizarding-quiz` folder to GitHub.
2. Import into [vercel.com](https://vercel.com) (Hobby free tier).
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Environment Variables (optional).
4. Click **Deploy**.
