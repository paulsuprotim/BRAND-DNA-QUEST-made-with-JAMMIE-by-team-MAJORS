import { QuestCheckpoint, QuestOptionLetter } from '../types/quiz';
import { BrandSpark } from './BrandSpark';

interface QuestionCardProps {
  checkpoint: QuestCheckpoint;
  selectedLetter?: QuestOptionLetter;
  disabled?: boolean;
  onSelectOption: (letter: QuestOptionLetter) => void;
}

export function QuestionCard({
  checkpoint,
  selectedLetter,
  disabled = false,
  onSelectOption,
}: QuestionCardProps) {
  return (
    <section
      aria-label={`Checkpoint ${checkpoint.numberLabel}: ${checkpoint.title}`}
      data-testid="question-card"
      className="mx-auto w-full max-w-3xl rounded-3xl border-2 border-[#1E1412]/12 bg-[#FFFCF7] p-5 shadow-xl sm:p-8"
    >
      {/* Checkpoint header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E1412]/10 pb-3.5">
        <div className="flex items-center gap-2 font-mono-label text-[11px] font-medium uppercase text-[#D7192F]">
          <span>CHECKPOINT {checkpoint.numberLabel}/10</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#3A1B4A]">{checkpoint.title}</span>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57403B]">
          <BrandSpark state="available" size="sm" />
          <span>+1 Brand Spark</span>
        </span>
      </div>

      <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#57403B]">
        {checkpoint.subtitle}
      </p>

      <h1 className="mt-1.5 font-display text-3xl font-black leading-[0.98] tracking-tight text-[#1E1412] sm:text-4xl">
        {checkpoint.question}
      </h1>

      {/* 4 Answer Choices */}
      <div
        role="radiogroup"
        aria-label={checkpoint.question}
        className="mt-5 grid gap-2.5 sm:grid-cols-2 sm:gap-3"
      >
        {checkpoint.options.map((option) => {
          const isSelected = selectedLetter === option.letter;
          return (
            <button
              key={option.letter}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={disabled}
              onClick={() => onSelectOption(option.letter)}
              className={`group flex min-h-[56px] w-full items-start gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A] ${
                isSelected
                  ? 'border-[#D7192F] bg-[#D7192F] text-[#FFF4E2] shadow-md scale-[0.99]'
                  : 'border-[#1E1412]/12 bg-[#FFF4E2]/45 text-[#1E1412] hover:border-[#D7192F] hover:bg-[#FFF4E2]'
              } ${disabled ? 'pointer-events-none opacity-80' : ''}`}
            >
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono-label text-xs font-bold transition-colors ${
                  isSelected
                    ? 'bg-[#FFF4E2] text-[#D7192F]'
                    : 'bg-[#1E1412]/10 text-[#1E1412] group-hover:bg-[#D7192F] group-hover:text-[#FFF4E2]'
                }`}
              >
                {option.letter}
              </span>
              <span className="text-sm font-semibold leading-snug sm:text-[15px]">
                {option.text}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-center font-mono-label text-[11px] text-[#57403B]">
        Choose A–D or press keys 1–4 · No timer — take your time
      </p>
    </section>
  );
}
