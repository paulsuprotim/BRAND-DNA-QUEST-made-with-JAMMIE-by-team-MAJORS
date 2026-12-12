import { Volume2, VolumeX } from 'lucide-react';

interface TopNavProps {
  mode: 'landing' | 'quiz' | 'result';
  muted: boolean;
  onToggleMute: () => void;
  onGoHome: () => void;
  onStartQuiz: () => void;
}

export function TopNav({
  mode,
  muted,
  onToggleMute,
  onGoHome,
  onStartQuiz,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-[#1E1412]/10 bg-[#FFF4E2]/95">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          className="font-masthead text-xl font-black tracking-tight text-[#D7192F] whitespace-nowrap shrink-0 cursor-pointer rounded-lg px-1 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A]"
        >
          BRAND DNA
        </button>

        {mode === 'landing' && (
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#1E1412]"
          >
            <a
              href="#how-it-works"
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#D7192F] hover:underline underline-offset-4"
            >
              How it works
            </a>
            <a
              href="#archetypes"
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#D7192F] hover:underline underline-offset-4"
            >
              8 Personalities
            </a>
            <a
              href="#jammie"
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#D7192F] hover:underline underline-offset-4"
            >
              Waitlist
            </a>
          </nav>
        )}

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={muted}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            title={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#1E1412]/15 bg-[#FFFCF7] text-[#1E1412] cursor-pointer transition-colors duration-150 hover:border-[#D7192F] hover:text-[#D7192F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A]"
          >
            {muted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {mode === 'quiz' ? (
            <button
              type="button"
              onClick={onGoHome}
              className="min-h-[40px] rounded-full border border-[#1E1412]/20 bg-[#FFFCF7] px-4 py-2 text-xs font-bold text-[#1E1412] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:bg-[#1E1412]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A]"
            >
              Exit Quiz
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartQuiz}
              className="min-h-[40px] rounded-full bg-[#D7192F] px-4 py-2 text-xs sm:text-sm font-bold text-[#FFF4E2] whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 hover:bg-[#BC1427] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A]"
            >
              Discover My Brand DNA
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
