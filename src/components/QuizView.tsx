import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/brandDna';
import { QuizAnswers } from '../types/quiz';

interface QuizViewProps {
  currentIndex: number;
  direction: 1 | -1;
  answers: QuizAnswers;
  onSelectAnswer: (questionId: string, optionId: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function QuizView({
  currentIndex,
  direction,
  answers,
  onSelectAnswer,
  onNext,
  onBack,
}: QuizViewProps) {
  const question = QUIZ_QUESTIONS[currentIndex];
  const totalQuestions = QUIZ_QUESTIONS.length;
  const selectedOptionId = answers[question.id];
  const progressPercent = ((currentIndex + 1) / totalQuestions) * 100;
  const isLastQuestion = currentIndex === totalQuestions - 1;

  return (
    <main
      className="relative z-10 mx-auto flex min-h-[calc(100vh-56px)] max-w-3xl flex-col justify-center px-4 py-8 sm:px-6 sm:py-12"
      style={{ perspective: '1300px' }}
    >
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={question.id}
          custom={direction}
          initial={{
            opacity: 0,
            rotateY: direction > 0 ? 18 : -18,
            translateZ: -40,
            scale: 0.96,
          }}
          animate={{
            opacity: 1,
            rotateY: 0,
            translateZ: 0,
            scale: 1,
          }}
          exit={{
            opacity: 0,
            rotateY: direction > 0 ? -18 : 18,
            translateZ: -40,
            scale: 0.96,
          }}
          transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformPerspective: 1300, transformStyle: 'preserve-3d' }}
          className="rounded-3xl border border-[#1E1412]/12 bg-[#FFFCF7] p-6 shadow-xl sm:p-10"
        >
          {/* Progress header */}
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono-label text-xs font-medium uppercase text-[#D7192F]">
              0{currentIndex + 1} · {question.topic}
            </span>
            <span
              data-testid="quiz-progress-label"
              className="font-mono-label text-xs font-medium tabular-nums text-[#1E1412]"
            >
              Question {currentIndex + 1} of {totalQuestions}
            </span>
          </div>

          {/* Progress track */}
          <div
            role="progressbar"
            aria-valuenow={currentIndex + 1}
            aria-valuemin={1}
            aria-valuemax={totalQuestions}
            aria-label={`Quiz progress: question ${currentIndex + 1} of ${totalQuestions}`}
            className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#FFF4E2] border border-[#1E1412]/10"
          >
            <div
              style={{ width: `${progressPercent}%` }}
              className="h-full rounded-full bg-[#D7192F] transition-[width] duration-200 ease-out"
            />
          </div>

          {/* Question prompt */}
          <h1 className="mt-7 font-display text-4xl font-black leading-[0.95] tracking-tight text-[#1E1412] sm:text-5xl">
            {question.prompt}
          </h1>

          {/* Options list with tactile 3D hover & press */}
          <div
            className="mt-7 grid gap-3.5"
            role="radiogroup"
            aria-label={question.prompt}
            style={{ perspective: '900px' }}
          >
            {question.options.map((option, idx) => {
              const isSelected = selectedOptionId === option.id;
              const letter = String.fromCharCode(65 + idx);
              return (
                <motion.button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onSelectAnswer(question.id, option.id)}
                  whileHover={{ y: -2, rotateX: 2, scale: 1.01 }}
                  whileTap={{ scale: 0.985, y: 1 }}
                  transition={{ duration: 0.14 }}
                  className={`group flex min-h-[68px] w-full items-center justify-between gap-4 rounded-2xl border p-4 sm:p-5 text-left cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A] ${
                    isSelected
                      ? 'border-[#D7192F] bg-[#FFF4E2] shadow-md ring-1 ring-[#D7192F]'
                      : 'border-[#1E1412]/12 bg-[#FFF4E2]/45 hover:border-[#1E1412]/35 hover:bg-[#FFF4E2]'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono-label text-xs font-medium transition-colors duration-150 ${
                        isSelected
                          ? 'bg-[#D7192F] text-[#FFF4E2]'
                          : 'bg-[#1E1412]/10 text-[#1E1412] group-hover:bg-[#1E1412]/15'
                      }`}
                    >
                      {letter}
                    </span>
                    <div>
                      <p className="text-base font-bold leading-snug text-[#1E1412]">
                        {option.label}
                      </p>
                      <p className="mt-1 text-sm leading-snug text-[#57403B]">
                        {option.detail}
                      </p>
                    </div>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-150 ${
                      isSelected
                        ? 'border-[#D7192F] bg-[#D7192F] text-[#FFF4E2]'
                        : 'border-[#1E1412]/25'
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* Navigation footer */}
          <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#1E1412]/10 pt-6">
            <motion.button
              type="button"
              onClick={onBack}
              whileHover={{ x: -2 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#1E1412]/20 bg-[#FFF4E2] px-5 py-2 text-sm font-bold text-[#1E1412] cursor-pointer transition-colors duration-150 hover:bg-[#1E1412]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{currentIndex === 0 ? 'Home' : 'Back'}</span>
            </motion.button>

            <motion.button
              type="button"
              onClick={onNext}
              disabled={!selectedOptionId}
              whileHover={selectedOptionId ? { scale: 1.03, y: -1 } : undefined}
              whileTap={selectedOptionId ? { scale: 0.97 } : undefined}
              className={`inline-flex min-h-[48px] items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A] ${
                selectedOptionId
                  ? 'bg-[#D7192F] text-[#FFF4E2] cursor-pointer hover:bg-[#BC1427]'
                  : 'bg-[#1E1412]/10 text-[#1E1412]/40 cursor-not-allowed'
              }`}
            >
              <span>{isLastQuestion ? 'Reveal My Brand DNA' : 'Next Question'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </motion.button>
          </div>
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
