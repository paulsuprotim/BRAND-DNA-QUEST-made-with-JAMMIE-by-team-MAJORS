import { ShieldCheck } from 'lucide-react';
import { playActionClickSound } from '../utils/soundEffects';

interface FooterProps {
  onOpenPrivacy: () => void;
  onOpenAdmin: () => void;
  onRestart?: () => void;
}

export function Footer({ onOpenPrivacy, onOpenAdmin, onRestart }: FooterProps) {
  return (
    <footer className="border-t border-[#1E1412]/12 bg-[#FFFCF7]/75 px-4 py-6 text-[#4E3B36] sm:px-6">
      <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono-label text-[11px] font-medium uppercase tracking-wide text-[#1E1412]">
            BRAND DNA QUEST · MADE WITH JAMMIE
          </p>
          <p className="mt-1 text-xs text-[#57403B]">
            Built by <strong className="font-semibold text-[#1E1412]">Team MAJORS</strong> for{' '}
            <strong className="font-semibold text-[#1E1412]">
              The Next Bet Hackathon 2026
            </strong>
            . Independent hackathon experience — not an official Jammie product.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          {onRestart && (
            <button
              type="button"
              onClick={() => {
                playActionClickSound();
                onRestart();
              }}
              className="rounded-full border border-[#1E1412]/15 bg-[#FFF4E2] px-3.5 py-1.5 text-[#1E1412] cursor-pointer hover:border-[#D7192F] hover:text-[#D7192F]"
            >
              Play Again
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              playActionClickSound();
              onOpenPrivacy();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#1E1412]/15 bg-[#FFF4E2] px-3.5 py-1.5 text-[#1E1412] cursor-pointer hover:border-[#3A1B4A] hover:text-[#3A1B4A]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#D7192F]" aria-hidden="true" />
            <span>Privacy</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playActionClickSound();
              onOpenAdmin();
            }}
            className="rounded-full px-2.5 py-1.5 font-mono-label text-[11px] uppercase text-[#57403B] cursor-pointer hover:text-[#1E1412]"
          >
            Admin
          </button>
        </div>
      </div>
    </footer>
  );
}
