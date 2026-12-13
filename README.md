<div align="center">

# 🧬 BRAND DNA QUEST

### Walk the road. Collect Brand Sparks. Discover your brand's DNA.

<p>
  <a href="https://brand-dna-quest-made-with-jammie-by-team-majors.netlify.app/"><strong>🌐 Live Demo</strong></a>
  &nbsp;·&nbsp;
  <a href="https://brand-dna-made-with-jammie.ai.studio"><strong>✨ Open in AI Studio</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/paulsuprotim/BRAND-DNA-QUEST-made-with-JAMMIE-by-team-MAJORS"><strong>💻 GitHub Repository</strong></a>
</p>

An interactive brand-personality quiz told as a 10-checkpoint adventure. Choose your path, reach the summit, and reveal the archetypes behind your brand.

<img src="assets/readme/brand-dna-quest-3d.gif" alt="Textured 3D Brand DNA Quest map with an adventurer traveling through ten checkpoints" width="100%" />

**Made for The Next Bet Hackathon 2026 · Team MAJORS · Made with [Jammie](https://jammie.ai/)**

</div>

---

## The quest

Brand DNA Quest turns a personality quiz into a virtual road trip. An adventurer moves from landmark to landmark as you answer ten multiple-choice questions. Collect all ten Brand Sparks to reach the summit and unlock your brand's leading personality.

The trail is entirely in the app: no real-world walking or location tracking is needed.

## What you can do

- **Travel ten checkpoints** — Answer a brand scenario at each stop, from The Gateway to The Legacy Summit.
- **Meet your archetypes** — See your primary and secondary match among eight distinct brand personalities.
- **Collect Brand Sparks** — Watch your progress build along the animated adventure road.
- **Keep your place** — Pause, resume, or restart your quest. Progress is saved in your browser.
- **Share your result** — Create a result card for Story, Feed, or LinkedIn and share a quest link with friends.
- **Explore the 3D world** — Three.js ambience, a custom adventurer, illustrated landmarks, motion, and optional sound effects bring the map to life.
- **View campaign insights** — A protected admin dashboard can display analytics, referrals, and leaderboard activity when Firebase is configured.
- **Control analytics** — Use the in-app privacy controls to opt out of analytics collection.

## The ten checkpoints

| # | Landmark | Brand question theme |
|---:|---|---|
| 01 | The Gateway | Entering a crowded market |
| 02 | The Customer Village | Responding to a customer problem |
| 03 | The Creative Market | Launching a product |
| 04 | The Future Bridge | The future your brand wants to build |
| 05 | The Promise Garden | The feeling your brand leaves behind |
| 06 | The Strategy Station | Meeting an unexpected opportunity |
| 07 | The Challenge Tower | Responding to critical feedback |
| 08 | The Discovery Forest | Reaching a new audience |
| 09 | The Innovation Workshop | Helping a creative team move forward |
| 10 | The Legacy Summit | What your brand should be remembered for |

## The eight archetypes

**Disruptor · Visionary · Connector · Innovator · Guardian · Creator · Strategist · Explorer**

Each answer awards one point to its mapped archetype. The highest score becomes your primary archetype, and the runner-up becomes your secondary. Ties favor the archetype selected most recently; any remaining tie follows the app's fixed archetype order.

## Run it locally

### Requirements

- Node.js and npm

### Setup

```bash
git clone https://github.com/paulsuprotim/BRAND-DNA-QUEST-made-with-JAMMIE-by-team-MAJORS.git
cd BRAND-DNA-QUEST-made-with-JAMMIE-by-team-MAJORS
npm install
npm run dev
```

Open the local address shown in the terminal. Vite uses port `3000` by default.

### Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production app into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run the TypeScript type check |

## Firebase and Jammie setup

The Firebase web configuration is read from `firebase-applet-config.json`. To use your own Firebase project, replace that configuration, enable the Firebase services used by the app, and deploy the rules in `firestore.rules`. Admin access is protected by Firebase Authentication and Firestore rules; review those rules before deploying changes.

The official Jammie website is configured in `src/config/jammie.ts`. The waitlist URL is intentionally left blank until the official tracked URL is supplied; set `JAMMIE_WAITLIST_URL` there to enable the waitlist destination.

## Built with

- React 19 and TypeScript
- Vite 8 and Tailwind CSS 4
- Three.js and Motion
- Firebase Authentication and Cloud Firestore
- Lucide icons

## Project layout

```text
src/
├── components/       # Adventure, quiz, result, sharing, and admin UI
├── config/           # Jammie links and campaign settings
├── data/             # Checkpoints and archetype definitions
├── services/         # Analytics, referral, and leaderboard services
└── utils/            # Scoring, achievements, export, and sound helpers
```

## Privacy and attribution

Quest progress is stored in browser local storage so a player can resume later. Analytics and leaderboard features use Firebase; the privacy controls include an analytics opt-out. See `src/components/PrivacyModal.tsx`, `src/services/analytics.ts`, and `firestore.rules` for implementation details.

Brand DNA Quest is an independent hackathon project created by Team MAJORS to explore a shareable brand-discovery experience and introduce people to Jammie. It is not an official Jammie product or feature.

<div align="center">

**Make your choices · Collect the sparks · Reveal your Brand DNA**

</div>

