import { Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { QUEST_CHECKPOINTS } from '../data/brandDna';
import { BrandSpark } from './BrandSpark';

interface ProgressIndicatorProps {
  currentCheckpointIndex: number; // 0..9
  sparksCollected: number; // 0..10
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
}

export function ProgressIndicator({
  currentCheckpointIndex,
  sparksCollected,
  muted,
  onToggleMute,
  onPause,
  onRestart,
}: ProgressIndicatorProps) {
  const safeIndex = Math.max(0, Math.min(QUEST_CHECKPOINTS.length - 1, currentCheckpointIndex));
  const checkpoint = QUEST_CHECKPOINTS[safeIndex];

  return (
    <header className="sticky top-0 z-30 border-b border-[#1E1412]/10 bg-[#FFF4E2]/95">
      <div className="mx-auto flex max-w-5xl flex-col gap-1.5 px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-6 sm:py-2.5">
        {/* Top Row (Mobile): Brand Mark + Controls */}
        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:contents">
          {/* Zone 1: Brand Mark */}
          <span className="font-display text-xl sm:text-2xl font-black tracking-tight text-[#D7192F] whitespace-nowrap shrink-0">
            BRAND DNA QUEST
          </span>

          {/* Zone 2 (Desktop inline / Mobile moved to row 2 via order) */}
          <div className="hidden sm:flex items-center gap-5 font-mono-label text-xs font-medium tabular-nums">
            <div className="inline-flex items-center gap-1.5 text-[#1E1412] whitespace-nowrap">
              <BrandSpark state="available" size="sm" />
              <span>
                BRAND SPARKS:{' '}
                <strong className="text-[#D7192F]" data-testid="spark-count">
                  {sparksCollected}/10
                </strong>
              </span>
            </div>

            <span className="text-[#1E1412]/25" aria-hidden="true">
              ·
            </span>

            <div className="inline-flex items-center gap-1.5 text-[#1E1412] whitespace-nowrap">
              <span>
                CHECKPOINT:{' '}
                <strong className="text-[#3A1B4A]" data-testid="checkpoint-count">
                  {checkpoint.numberLabel}/10
                </strong>
              </span>
            </div>
          </div>

          {/* Zone 3: Sound (Off by default), Restart, Pause */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={muted ? 'Turn sound effects on' : 'Mute sound effects'}
              title={muted ? 'Sound Off — Click to turn on' : 'Sound On — Click to mute'}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#1E1412]/15 bg-[#FFFCF7] text-[#1E1412] cursor-pointer transition-colors hover:border-[#D7192F] hover:text-[#D7192F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A]"
            >
              {muted ? (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#D7192F]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              aria-label="Restart quest"
              title="Restart quest (R)"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#1E1412]/15 bg-[#FFFCF7] text-[#1E1412] cursor-pointer transition-colors hover:border-[#3A1B4A] hover:text-[#3A1B4A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              aria-label="Pause quest"
              title="Pause quest (P or Esc)"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-full border border-[#1E1412]/15 bg-[#FFFCF7] px-2.5 py-1.5 text-xs font-bold text-[#1E1412] cursor-pointer transition-colors hover:bg-[#1E1412] hover:text-[#FFF4E2] sm:px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A]"
            >
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Pause</span>
            </button>
          </div>
        </div>

        {/* Mobile Row 2: Live Counters cleanly fitted inside 390px */}
        <div className="flex sm:hidden items-center justify-between border-t border-[#1E1412]/8 pt-1.5 font-mono-label text-[11px] font-medium tabular-nums">
          <div className="inline-flex items-center gap-1.5 text-[#1E1412]">
            <BrandSpark state="available" size="sm" />
            <span>
              BRAND SPARKS: <strong className="text-[#D7192F]">{sparksCollected}/10</strong>
            </span>
          </div>
          <div className="inline-flex items-center gap-1 text-[#1E1412]">
            <span>
              CHECKPOINT: <strong className="text-[#3A1B4A]">{checkpoint.numberLabel}/10</strong>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
