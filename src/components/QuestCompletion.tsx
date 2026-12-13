import { useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { BrandDnaQuestResult } from '../types/quiz';
import { ArchetypeEmblem } from './ArchetypeEmblem';
import { BrandSpark } from './BrandSpark';
import { PlayerCharacter } from './PlayerCharacter';

interface QuestCompletionProps {
  result: BrandDnaQuestResult;
  onContinueToResult: () => void;
}

export function QuestCompletion({ result, onContinueToResult }: QuestCompletionProps) {
  // Smooth automatic unlock progression after celebratory reveal (user can also click immediately)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onContinueToResult();
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [onContinueToResult]);

  const { primary, secondary } = result;

  return (
    <main
      data-testid="quest-completion"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#3A1B4A] px-4 py-10 text-[#FFF4E2]"
    >
      {/* Celebratory radiant accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#F28C1B]/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-[#D7192F]/20"
      />

      <motion.section
        initial={{ opacity: 0, scale: 0.92, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-2xl rounded-[2.25rem] border-2 border-[#FFF4E2]/20 bg-[#1E1412]/80 p-7 text-center shadow-2xl sm:p-10"
      >
        <div className="flex items-center justify-center gap-3">
          <BrandSpark state="available" size="md" />
          <span className="font-mono-label text-xs font-medium uppercase tracking-widest text-[#F28C1B]">
            10 CHECKPOINTS COMPLETED! · ALL 10 BRAND SPARKS COLLECTED!
          </span>
          <BrandSpark state="available" size="md" />
        </div>

        <h1 className="mt-4 font-display text-5xl font-black uppercase leading-[0.94] text-[#FFF4E2] sm:text-6xl">
          YOUR BRAND DNA HAS BEEN UNLOCKED.
        </h1>

        {/* Summit Celebration Stage */}
        <div className="mt-6 flex flex-col items-center justify-center gap-5 rounded-3xl border border-[#FFF4E2]/12 bg-[#FFF4E2]/8 p-6 sm:flex-row sm:gap-8">
          <PlayerCharacter motionState="celebrating" size="lg" />

          <div className="text-center sm:text-left">
            <div className="flex items-center justify-center gap-3 sm:justify-start">
              <div
                style={{ backgroundColor: primary.palette.cardBg }}
                className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#FFF4E2]/25 shadow-md"
              >
                <ArchetypeEmblem
                  motif={primary.motif}
                  palette={primary.palette}
                  className="h-10 w-10"
                />
              </div>
              <div>
                <p className="font-mono-label text-[10px] uppercase text-[#FFB3C4]">
                  Primary Brand Archetype
                </p>
                <p className="font-display text-4xl font-black uppercase leading-none text-[#FFF4E2]">
                  {primary.name}
                </p>
              </div>
            </div>

            <p className="mt-3 text-sm text-[#EADDF2]">
              Secondary Influence:{' '}
              <strong className="font-bold text-[#F28C1B]">{secondary.name}</strong>
            </p>
          </div>
        </div>

        <div className="mt-7 flex justify-center">
          <button
            type="button"
            onClick={onContinueToResult}
            className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#F28C1B] px-7 py-3 text-sm font-bold text-[#1E1412] cursor-pointer transition-colors hover:bg-[#FFF4E2]"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Reveal Full Brand DNA</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </motion.section>
    </main>
  );
}
