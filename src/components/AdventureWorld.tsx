import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Home, Play, RotateCcw } from 'lucide-react';
import { QUEST_CHECKPOINTS } from '../data/brandDna';
import { QuestAnswers, QuestOptionLetter } from '../types/quiz';
import { BrandSparkBurst } from './BrandSpark';
import { ProgressIndicator } from './ProgressIndicator';
import { QuestionCard } from './QuestionCard';
import { RoadMap } from './RoadMap';

interface AdventureWorldProps {
  currentIndex: number; // 0..9
  answers: QuestAnswers;
  sparksCollected: number;
  isWalking: boolean;
  sparkBurstActive: boolean;
  questionOpen: boolean;
  isPaused: boolean;
  muted: boolean;
  onSelectAnswer: (letter: QuestOptionLetter) => void;
  onToggleMute: () => void;
  onPause: () => void;
  onResume: () => void;
  onRestart: () => void;
  onExitToStart: () => void;
}

export function AdventureWorld({
  currentIndex,
  answers,
  sparksCollected,
  isWalking,
  sparkBurstActive,
  questionOpen,
  isPaused,
  muted,
  onSelectAnswer,
  onToggleMute,
  onPause,
  onResume,
  onRestart,
  onExitToStart,
}: AdventureWorldProps) {
  const safeIndex = Math.max(0, Math.min(QUEST_CHECKPOINTS.length - 1, currentIndex));
  const checkpoint = QUEST_CHECKPOINTS[safeIndex];

  // Keyboard support: A/B/C/D or 1/2/3/4 for answering, Escape/P to pause/resume, R to restart
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toUpperCase();

      if (key === 'ESCAPE' || key === 'P') {
        e.preventDefault();
        if (isPaused) {
          onResume();
        } else {
          onPause();
        }
        return;
      }

      if (key === 'R') {
        e.preventDefault();
        onRestart();
        return;
      }

      if (isPaused || !questionOpen || isWalking) return;

      const keyMap: Record<string, QuestOptionLetter> = {
        A: 'A',
        '1': 'A',
        B: 'B',
        '2': 'B',
        C: 'C',
        '3': 'C',
        D: 'D',
        '4': 'D',
      };
      const letter = keyMap[key];
      if (letter) {
        e.preventDefault();
        onSelectAnswer(letter);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPaused, questionOpen, isWalking, onPause, onResume, onRestart, onSelectAnswer]);

  return (
    <div className="relative min-h-screen bg-[#FFF4E2] text-[#1E1412]">
      <ProgressIndicator
        currentCheckpointIndex={safeIndex}
        sparksCollected={sparksCollected}
        muted={muted}
        onToggleMute={onToggleMute}
        onPause={onPause}
        onRestart={onRestart}
      />

      <BrandSparkBurst active={sparkBurstActive} />

      <main className="mx-auto flex max-w-5xl flex-col gap-4 px-3 py-4 sm:gap-6 sm:px-6 sm:py-6">
        <RoadMap
          activeCheckpointIndex={safeIndex}
          completedCount={sparksCollected}
          isWalking={isWalking}
        />

        {/* Mobile live checkpoint label directly visible */}
        <div className="flex items-center justify-between px-1 sm:hidden font-mono-label text-[11px] uppercase text-[#57403B]">
          <span>
            Checkpoint {checkpoint.numberLabel}/10 · {checkpoint.title}
          </span>
          <span>{sparksCollected}/10 Sparks</span>
        </div>

        <AnimatePresence mode="wait">
          {questionOpen ? (
            <motion.div
              key={`q-${checkpoint.id}`}
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <QuestionCard
                checkpoint={checkpoint}
                selectedLetter={answers[checkpoint.id]}
                disabled={isWalking}
                onSelectOption={onSelectAnswer}
              />
            </motion.div>
          ) : (
            <motion.div
              key={`walking-${safeIndex}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mx-auto flex min-h-[160px] w-full max-w-3xl flex-col items-center justify-center rounded-3xl border border-[#1E1412]/10 bg-[#FFFCF7]/75 p-6 text-center"
            >
              <p className="font-mono-label text-xs font-medium uppercase text-[#D7192F]">
                Brand Spark Collected!
              </p>
              <p className="mt-1.5 font-display text-3xl font-black text-[#1E1412]">
                Advancing along the road to Checkpoint {QUEST_CHECKPOINTS[safeIndex].numberLabel}…
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Pause Modal */}
      {isPaused && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1412]/65 px-4"
        >
          <div className="w-full max-w-md rounded-3xl border-2 border-[#1E1412]/15 bg-[#FFFCF7] p-6 shadow-2xl sm:p-8">
            <p className="font-mono-label text-xs font-medium uppercase text-[#D7192F]">
              Quest Paused · Checkpoint {checkpoint.numberLabel}/10
            </p>
            <h2
              id="pause-modal-title"
              className="mt-1.5 font-display text-4xl font-black leading-none text-[#1E1412]"
            >
              Take a Breather
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4E3B36]">
              Your {sparksCollected} collected Brand Sparks are saved locally. Resume whenever you
              are ready.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onResume}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#D7192F] px-6 py-3 text-sm font-bold text-[#FFF4E2] cursor-pointer hover:bg-[#BC1427]"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Resume Quest</span>
              </button>

              <button
                type="button"
                onClick={onRestart}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#1E1412]/20 bg-[#FFF4E2] px-5 py-2.5 text-sm font-bold text-[#1E1412] cursor-pointer hover:bg-[#1E1412]/5"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Restart from Checkpoint 01</span>
              </button>

              <button
                type="button"
                onClick={onExitToStart}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-[#57403B] cursor-pointer hover:bg-[#1E1412]/5 hover:text-[#1E1412]"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                <span>Exit to Start Screen</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
