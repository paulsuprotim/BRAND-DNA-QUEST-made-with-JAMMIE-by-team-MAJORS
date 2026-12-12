import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Download, Share2, Sparkles } from 'lucide-react';
import { ARCHETYPE_ORDER, ARCHETYPES } from '../data/brandDna';
import { ArchetypeId } from '../types/quiz';
import { playActionClickSound } from '../utils/soundEffects';
import { ArchetypeEmblem } from './ArchetypeEmblem';
import { ResultCard9x16 } from './ResultCard9x16';
import { TiltCard3D } from './TiltCard3D';

interface LandingViewProps {
  onStartQuiz: () => void;
  onPreviewArchetype: (id: ArchetypeId) => void;
}

const FEATURED_PREVIEW_IDS: ArchetypeId[] = ['disruptor', 'visionary', 'connector', 'innovator'];

export function LandingView({ onStartQuiz, onPreviewArchetype }: LandingViewProps) {
  const [previewId, setPreviewId] = useState<ArchetypeId>('disruptor');
  const previewArchetype = ARCHETYPES[previewId];

  function handleSelectPreview(id: ArchetypeId) {
    if (id !== previewId) {
      playActionClickSound();
      setPreviewId(id);
    }
  }

  return (
    <main className="relative z-10 mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12 lg:pt-14">
      {/* Hero Split */}
      <section className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <motion.div
          initial={{ opacity: 0, y: 18, rotateX: 6 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformPerspective: 1000 }}
          className="lg:col-span-7 flex flex-col items-start"
        >
          <p className="font-mono-label text-xs font-medium uppercase text-[#D7192F]">
            BRAND DNA · Made with Jammie
          </p>

          <h1 className="mt-3 font-display text-5xl font-black leading-[0.9] tracking-tight text-[#1E1412] sm:text-6xl lg:text-[72px]">
            Discover the personality behind your brand.
          </h1>

          <p className="mt-5 max-w-xl text-lg font-semibold leading-snug text-[#3A1B4A] sm:text-xl">
            Five quick questions. One unique identity. Discover your Brand DNA in under 60
            seconds.
          </p>

          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-[#4E3B36]">
            No signup, no forms. Answer five sharp prompts about your ambition, voice, and
            strengths to reveal one of eight brand personalities—complete with a shareable 9:16
            Story card made to send to friends.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <motion.button
              type="button"
              onClick={onStartQuiz}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97, y: 1 }}
              className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-[#D7192F] px-7 py-3.5 text-base font-bold text-[#FFF4E2] shadow-lg shadow-[#1E1412]/15 cursor-pointer transition-colors duration-150 hover:bg-[#BC1427] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A]"
            >
              <span>Discover My Brand DNA</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </motion.button>

            <motion.a
              href="#archetypes"
              onClick={() => playActionClickSound()}
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#1E1412]/20 bg-[#FFFCF7] px-6 py-3 text-sm font-semibold text-[#1E1412] transition-colors duration-150 hover:bg-[#1E1412]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A]"
            >
              Explore 8 Personalities
            </motion.a>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#1E1412]/12 pt-6 text-sm font-medium text-[#4E3B36]">
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#D7192F]" aria-hidden="true" />
              8 distinct personalities
            </span>
            <span className="inline-flex items-center gap-2">
              <Share2 className="h-4 w-4 text-[#F28C1B]" aria-hidden="true" />
              Shareable link &amp; 9:16 card
            </span>
            <span className="inline-flex items-center gap-2">
              <Download className="h-4 w-4 text-[#3A1B4A]" aria-hidden="true" />
              Instant PNG download
            </span>
          </div>
        </motion.div>

        {/* Interactive 3D 9:16 Card Deck Preview */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="mb-4 flex flex-wrap justify-center gap-1 rounded-full border border-[#1E1412]/12 bg-[#FFFCF7] p-1 shadow-sm">
            {FEATURED_PREVIEW_IDS.map((id) => {
              const item = ARCHETYPES[id];
              const isSelected = id === previewId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectPreview(id)}
                  className={`min-h-[36px] rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                    isSelected
                      ? 'bg-[#D7192F] text-[#FFF4E2]'
                      : 'text-[#1E1412]/75 hover:text-[#1E1412]'
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>

          <div className="w-full float-3d-subtle" style={{ perspective: '1200px' }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={previewArchetype.id}
                initial={{ opacity: 0, rotateY: -20, scale: 0.95 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={{ opacity: 0, rotateY: 20, scale: 0.95 }}
                transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformPerspective: 1200, transformStyle: 'preserve-3d' }}
                className="w-full flex justify-center"
              >
                <TiltCard3D>
                  <ResultCard9x16
                    archetype={previewArchetype}
                    compact
                    onWaitlistClick={() => onPreviewArchetype(previewArchetype.id)}
                  />
                </TiltCard3D>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mt-20 border-t border-[#1E1412]/12 pt-14">
        <div className="max-w-xl">
          <p className="font-mono-label text-xs font-medium uppercase text-[#D7192F]">
            How It Works
          </p>
          <h2 className="mt-2 font-display text-4xl font-black leading-[0.95] tracking-tight text-[#1E1412] sm:text-5xl">
            From gut instinct to shareable brand identity
          </h2>
          <p className="mt-3 text-[15px] text-[#4E3B36]">
            Zero signups, zero fluff. Five quick decisions reveal how your brand shows up and
            give you a story-ready card to pass along.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3" style={{ perspective: '1000px' }}>
          <motion.div
            whileHover={{ y: -6, rotateX: 3, rotateY: -2 }}
            transition={{ duration: 0.2 }}
            className="rounded-3xl border border-[#1E1412]/10 bg-[#FFFCF7] p-7 shadow-sm"
          >
            <p className="font-mono-label text-xs font-medium uppercase text-[#D7192F]">
              01 · Five Questions
            </p>
            <h3 className="mt-2 font-display text-3xl font-black leading-none text-[#1E1412]">
              Pick what feels truest
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4E3B36]">
              Cover your brand ambition, personality, communication style, biggest strength, and
              what sets you apart—one focused question at a time.
            </p>
          </motion.div>

          <motion.div
            whileHover={{ y: -6, rotateX: 3, rotateY: 0 }}
            transition={{ duration: 0.2 }}
            className="rounded-3xl border border-[#1E1412]/10 bg-[#FFFCF7] p-7 shadow-sm"
          >
            <p className="font-mono-label text-xs font-medium uppercase text-[#F28C1B]">
              02 · Deterministic Scoring
            </p>
            <h3 className="mt-2 font-display text-3xl font-black leading-none text-[#1E1412]">
              Reveal your archetype
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4E3B36]">
              Every choice adds transparent weight across eight personalities with predictable
              tie-breaking—no randomness or guesswork.
            </p>
          </motion.div>

          <motion.div
            whileHover={{ y: -6, rotateX: 3, rotateY: 2 }}
            transition={{ duration: 0.2 }}
            className="rounded-3xl border border-[#1E1412]/10 bg-[#FFFCF7] p-7 shadow-sm"
          >
            <p className="font-mono-label text-xs font-medium uppercase text-[#3A1B4A]">
              03 · Viral Loop
            </p>
            <h3 className="mt-2 font-display text-3xl font-black leading-none text-[#1E1412]">
              Share &amp; challenge friends
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4E3B36]">
              Download your 9:16 card or share your custom result URL so friends see your Brand
              DNA and take the 60-second quiz themselves.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 8 Brand Personalities Directory */}
      <section id="archetypes" className="mt-20 border-t border-[#1E1412]/12 pt-14">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono-label text-xs font-medium uppercase text-[#D7192F]">
              Eight Personalities
            </p>
            <h2 className="mt-2 font-display text-4xl font-black leading-[0.95] tracking-tight text-[#1E1412] sm:text-5xl">
              Every brand has a signature DNA
            </h2>
            <p className="mt-2 max-w-xl text-[15px] text-[#4E3B36]">
              Preview any of the eight personalities below, or jump straight into the five
              questions to discover yours.
            </p>
          </div>

          <motion.button
            type="button"
            onClick={onStartQuiz}
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#D7192F] px-5 py-2.5 text-sm font-bold text-[#FFF4E2] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:bg-[#BC1427]"
          >
            <span>Discover My Brand DNA</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </motion.button>
        </div>

        <div
          className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          style={{ perspective: '1100px' }}
        >
          {ARCHETYPE_ORDER.map((id, idx) => {
            const item = ARCHETYPES[id];
            return (
              <motion.button
                key={id}
                type="button"
                onClick={() => onPreviewArchetype(id)}
                whileHover={{
                  y: -6,
                  rotateX: 4,
                  rotateY: idx % 2 === 0 ? -4 : 4,
                  scale: 1.02,
                }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  backgroundColor: item.palette.cardBg,
                  color: item.palette.cardText,
                  transformStyle: 'preserve-3d',
                }}
                className="group flex flex-col items-start justify-between rounded-3xl border border-[#1E1412]/12 p-6 text-left shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A]"
              >
                <div className="flex w-full items-center justify-between">
                  <ArchetypeEmblem
                    motif={item.motif}
                    palette={item.palette}
                    className="h-12 w-12"
                  />
                  <span
                    style={{ color: item.palette.cardAccent }}
                    className="font-mono-label text-[11px] font-medium uppercase opacity-85 group-hover:opacity-100"
                  >
                    Preview
                  </span>
                </div>

                <div className="mt-5">
                  <h3 className="font-display text-3xl font-black leading-none">
                    {item.name}
                  </h3>
                  <p
                    style={{ color: item.palette.cardMutedText }}
                    className="mt-2 text-sm leading-snug"
                  >
                    {item.tagline}
                  </p>
                  <p
                    style={{ color: item.palette.cardSecondary }}
                    className="mt-3 text-xs font-bold"
                  >
                    {item.keywords.join(' · ')}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Made with Jammie footer callout */}
      <footer
        id="jammie"
        className="mt-20 rounded-3xl bg-[#D7192F] p-8 text-[#FFF4E2] shadow-xl sm:p-10"
      >
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="font-mono-label text-xs font-medium uppercase text-[#FFE2E6]">
              Made with Jammie
            </p>
            <h2 className="mt-2 font-display text-4xl font-black leading-[0.95] text-[#FFF4E2] sm:text-5xl">
              Ready to discover your Brand DNA?
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#FFE2E6]">
              Take the 60-second quiz, share your 9:16 personality card, and explore the Jammie
              waitlist. Independent hackathon project made with Jammie—not an official Jammie
              product.
            </p>
          </div>

          <motion.button
            type="button"
            onClick={onStartQuiz}
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#FFF4E2] px-7 py-3.5 text-sm font-bold text-[#1E1412] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:bg-[#FFB3C4]"
          >
            <span>Discover My Brand DNA</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </motion.button>
        </div>
      </footer>
    </main>
  );
}
