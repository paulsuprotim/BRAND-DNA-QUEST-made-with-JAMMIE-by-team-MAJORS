import { useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Compass, Play, ShieldCheck, Volume2, VolumeX } from 'lucide-react';
import { QUEST_CHECKPOINTS } from '../data/brandDna';
import { BrandSpark } from './BrandSpark';
import { Footer } from './Footer';
import { PlayerCharacter } from './PlayerCharacter';

interface HomeScreenProps {
  muted: boolean;
  hasSavedProgress: boolean;
  savedCheckpointNumber: number;
  onStartJourney: () => void;
  onResumeSavedJourney: () => void;
  onToggleMute: () => void;
  onOpenPrivacy: () => void;
  onOpenAdmin: () => void;
}

export function HomeScreen({
  muted,
  hasSavedProgress,
  savedCheckpointNumber,
  onStartJourney,
  onResumeSavedJourney,
  onToggleMute,
  onOpenPrivacy,
  onOpenAdmin,
}: HomeScreenProps) {
  // Keyboard start: Enter or Space launches the journey directly
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'BUTTON' || target.tagName === 'A' || target.tagName === 'INPUT')) {
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStartJourney();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onStartJourney]);

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-[#FFF4E2] text-[#1E1412]">
      {/* Subtle game-world utility corner controls (no marketing navbar) */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 pt-4 sm:px-6 sm:pt-5">
        <div className="inline-flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1E1412]/15 bg-[#D7192F] text-[#FFF4E2] shadow-sm">
            <Compass className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <span className="font-display text-2xl font-black tracking-tight text-[#1E1412] sm:text-3xl">
            BRAND DNA QUEST
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? 'Turn sound effects on' : 'Mute sound effects'}
            title={muted ? 'Sound Off (Click to enable)' : 'Sound On (Click to mute)'}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#1E1412]/15 bg-[#FFFCF7] px-3 py-1.5 text-xs font-bold text-[#1E1412] cursor-pointer transition-colors hover:border-[#D7192F] hover:text-[#D7192F]"
          >
            {muted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#D7192F]" aria-hidden="true" />
            )}
            <span className="hidden sm:inline font-mono-label text-[10px] uppercase">
              {muted ? 'Sound Off' : 'Sound On'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenPrivacy}
            aria-label="Privacy and analytics notice"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#1E1412]/15 bg-[#FFFCF7] text-[#1E1412] cursor-pointer transition-colors hover:border-[#3A1B4A] hover:text-[#3A1B4A]"
          >
            <ShieldCheck className="h-4 w-4 text-[#3A1B4A]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Title Stage */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 sm:py-8">
        <div className="relative overflow-hidden rounded-[2rem] border-2 border-[#1E1412]/15 bg-gradient-to-b from-[#FFE8C2] via-[#FFF4E2] to-[#DFF0D1] shadow-xl">
          {/* Illustrated 2D Adventure Sky & Distant Trail Preview */}
          <div className="grid items-center gap-6 px-5 pb-6 pt-7 sm:px-10 sm:pb-8 sm:pt-10 lg:grid-cols-12">
            {/* Left Copy & CTA */}
            <div className="relative z-10 lg:col-span-7">
              <p className="font-mono-label text-[11px] font-medium uppercase tracking-widest text-[#D7192F]">
                Discover the DNA Behind Your Brand · Made with Jammie
              </p>

              <h1 className="mt-2.5 font-display text-5xl font-black uppercase leading-[0.94] tracking-tight text-[#1E1412] sm:text-6xl lg:text-[4.25rem]">
                YOUR BRAND HAS A STORY. LET&apos;S DISCOVER IT.
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#4E3B36] sm:text-lg">
                Travel through 10 checkpoints, make your choices and discover the DNA behind your
                brand.
              </p>

              {/* Key Journey Highlights */}
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-[#1E1412]/12 py-3 font-mono-label text-xs font-medium uppercase text-[#3A1B4A]">
                <span>10 CHECKPOINTS</span>
                <span aria-hidden="true" className="text-[#1E1412]/30">
                  ·
                </span>
                <span>1 BRAND IDENTITY</span>
                <span aria-hidden="true" className="text-[#1E1412]/30">
                  ·
                </span>
                <span>IN UNDER 60 SECONDS</span>
              </div>

              {/* Primary CTA */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  data-start="true"
                  onClick={onStartJourney}
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-full bg-[#D7192F] px-7 py-3.5 text-base font-bold text-[#FFF4E2] shadow-[0_6px_0_#940F1F] cursor-pointer transition-colors hover:bg-[#BC1427] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A]"
                >
                  <span>START YOUR JOURNEY</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </motion.button>

                {hasSavedProgress && (
                  <button
                    type="button"
                    onClick={onResumeSavedJourney}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-[#1E1412]/20 bg-[#FFFCF7] px-5 py-2.5 text-sm font-bold text-[#1E1412] cursor-pointer transition-colors hover:border-[#3A1B4A] hover:text-[#3A1B4A]"
                  >
                    <Play className="h-4 w-4 text-[#F28C1B]" aria-hidden="true" />
                    <span>Resume Checkpoint {String(savedCheckpointNumber).padStart(2, '0')}</span>
                  </button>
                )}
              </div>

              <p className="mt-3 text-xs text-[#57403B]">
                No signup required · Free interactive adventure · Works on mobile &amp; desktop
              </p>
            </div>

            {/* Right Interactive Preview Scene: Adventurer + Winding Road + Distant Checkpoints */}
            <div className="relative h-[240px] sm:h-[290px] lg:col-span-5">
              <div className="relative h-full w-full overflow-hidden rounded-3xl border-2 border-[#1E1412]/12 bg-gradient-to-b from-[#FFE6BC] via-[#FFF4E2] to-[#C8E4B2]">
                {/* Sun & Clouds */}
                <div className="absolute right-4 top-4 h-16 w-16 rounded-full bg-[#F28C1B]/30" />
                <div className="absolute right-6 top-6 h-10 w-10 rounded-full bg-[#F28C1B]/45" />

                {/* Distant winding road SVG with numbered checkpoint silhouettes */}
                <svg
                  viewBox="0 0 420 280"
                  fill="none"
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full"
                >
                  {/* Distant summit silhouette */}
                  <polygon points="315,120 365,45 415,120" fill="#3A1B4A" opacity="0.24" />
                  <polygon points="260,125 305,62 350,125" fill="#3A1B4A" opacity="0.16" />

                  {/* Rolling hills */}
                  <path
                    d="M0 135 Q100 95 210 125 T420 110 L420 280 L0 280 Z"
                    fill="#BFE0AA"
                  />
                  <path
                    d="M0 175 Q140 150 260 175 T420 155 L420 280 L0 280 Z"
                    fill="#A8D38E"
                  />

                  {/* Winding virtual road stretching toward the summit */}
                  <path
                    d="M52 248 C135 232, 110 185, 195 178 C275 172, 240 132, 315 124 C352 120, 365 92, 372 78"
                    stroke="#1E1412"
                    strokeOpacity="0.18"
                    strokeWidth="36"
                    strokeLinecap="round"
                  />
                  <path
                    d="M52 248 C135 232, 110 185, 195 178 C275 172, 240 132, 315 124 C352 120, 365 92, 372 78"
                    stroke="#F3D9B1"
                    strokeWidth="28"
                    strokeLinecap="round"
                  />
                  <path
                    d="M52 248 C135 232, 110 185, 195 178 C275 172, 240 132, 315 124 C352 120, 365 92, 372 78"
                    stroke="#D7192F"
                    strokeOpacity="0.45"
                    strokeWidth="3"
                    strokeDasharray="10 12"
                    strokeLinecap="round"
                  />

                  {/* Distant checkpoint marker dots */}
                  <circle cx="155" cy="196" r="10" fill="#FFFCF7" stroke="#1E1412" strokeWidth="2.5" />
                  <circle cx="248" cy="160" r="9" fill="#FFFCF7" stroke="#1E1412" strokeWidth="2" />
                  <circle cx="318" cy="124" r="8" fill="#FFFCF7" stroke="#1E1412" strokeWidth="2" />
                  <circle cx="372" cy="78" r="11" fill="#F28C1B" stroke="#1E1412" strokeWidth="2.5" />
                </svg>

                {/* Distant checkpoint labels */}
                <span className="absolute left-[34%] top-[61%] rounded-full border border-[#1E1412]/15 bg-[#FFFCF7] px-2 py-0.5 font-mono-label text-[9px] font-bold text-[#3A1B4A]">
                  03
                </span>
                <span className="absolute left-[56%] top-[48%] rounded-full border border-[#1E1412]/15 bg-[#FFFCF7] px-2 py-0.5 font-mono-label text-[9px] font-bold text-[#3A1B4A]">
                  06
                </span>
                <span className="absolute right-4 top-8 rounded-full border border-[#1E1412]/20 bg-[#3A1B4A] px-2.5 py-0.5 font-mono-label text-[9px] font-bold text-[#FFF4E2]">
                  10 SUMMIT
                </span>

                {/* Floating Brand Spark along the road */}
                <div className="absolute left-[46%] top-[53%]">
                  <BrandSpark state="available" size="md" />
                </div>

                {/* Adventurer standing at Checkpoint 01 */}
                <div className="absolute bottom-3 left-5">
                  <PlayerCharacter motionState="idle" size="lg" />
                </div>

                {/* First checkpoint callout */}
                <div className="absolute bottom-3 right-3 rounded-2xl border border-[#1E1412]/15 bg-[#FFFCF7]/95 px-3 py-1.5 text-right shadow-sm">
                  <p className="font-mono-label text-[9px] uppercase text-[#D7192F]">
                    First Stop
                  </p>
                  <p className="text-xs font-bold text-[#1E1412]">
                    01 · {QUEST_CHECKPOINTS[0].title}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer onOpenPrivacy={onOpenPrivacy} onOpenAdmin={onOpenAdmin} />
    </div>
  );
}
