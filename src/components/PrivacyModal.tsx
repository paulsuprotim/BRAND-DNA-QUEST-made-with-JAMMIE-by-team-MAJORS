import { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { isAnalyticsOptedOut, setAnalyticsOptOut } from '../services/analytics';
import { playActionClickSound } from '../utils/soundEffects';

interface PrivacyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyModal({ open, onClose }: PrivacyModalProps) {
  const [optedOut, setOptedOut] = useState<boolean>(() => isAnalyticsOptedOut());

  if (!open) return null;

  function handleToggleOptOut() {
    playActionClickSound();
    const next = !optedOut;
    setAnalyticsOptOut(next);
    setOptedOut(next);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1412]/60 p-4"
    >
      <div className="w-full max-w-lg rounded-3xl border border-[#1E1412]/15 bg-[#FFFCF7] p-6 text-[#1E1412] shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#D7192F]" aria-hidden="true" />
            <h2
              id="privacy-modal-title"
              className="font-display text-3xl font-black leading-none"
            >
              Privacy &amp; Analytics Notice
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close privacy dialog"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#1E1412]/15 text-[#1E1412] cursor-pointer hover:bg-[#1E1412]/5"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#4E3B36]">
          <p>
            Brand DNA requires zero login and never asks for your email address, phone number, or
            personal details to take a quiz or view your results.
          </p>
          <p>
            To measure hackathon performance and prevent duplicate referral counts, we store an
            anonymous random session and visitor ID alongside funnel events (genre choice,
            completion, share clicks, and anonymous result categories). Raw quiz answer prose is
            never sent to analytics.
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-[#1E1412]/12 bg-[#FFF4E2] p-4">
          <div>
            <p className="text-sm font-bold text-[#1E1412]">Non-Essential Analytics Opt-Out</p>
            <p className="text-xs text-[#57403B]">
              {optedOut
                ? 'Opted out: funnel events are paused in this browser.'
                : 'Currently active: anonymous funnel events are recorded.'}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={optedOut}
            onClick={handleToggleOptOut}
            className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
              optedOut
                ? 'bg-[#D7192F] text-[#FFF4E2]'
                : 'border border-[#1E1412]/25 bg-[#FFFCF7] text-[#1E1412]'
            }`}
          >
            {optedOut ? 'Opted Out' : 'Opt Out'}
          </button>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-full bg-[#1E1412] px-6 py-2 text-sm font-bold text-[#FFF4E2] cursor-pointer hover:bg-[#3A1B4A]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
