import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  RotateCcw,
  Share2,
} from 'lucide-react';
import {
  JAMMIE_WAITLIST_URL,
  isJammieWaitlistConfigured,
  trackWaitlistOutboundClick,
} from '../config/jammie';
import { PersonalityArchetype } from '../types/quiz';
import { downloadResultCardPng } from '../utils/cardExport';
import { buildShareUrl } from '../utils/scoring';
import { playActionClickSound } from '../utils/soundEffects';
import { ResultCard9x16 } from './ResultCard9x16';
import { TiltCard3D } from './TiltCard3D';

interface ResultViewProps {
  archetype: PersonalityArchetype;
  isSharedEntry: boolean;
  onRetakeQuiz: () => void;
  onStartOwnQuiz: () => void;
}

export function ResultView({
  archetype,
  isSharedEntry,
  onRetakeQuiz,
  onStartOwnQuiz,
}: ResultViewProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied'>('idle');
  const [downloadState, setDownloadState] = useState<'idle' | 'downloading' | 'done'>('idle');
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [waitlistOpen, setWaitlistOpen] = useState(false);

  const shareUrl = buildShareUrl(archetype.id);
  const hasConfiguredWaitlistUrl = isJammieWaitlistConfigured();

  async function copyTextSafe(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }

  async function handleCopyLink() {
    playActionClickSound();
    const ok = await copyTextSafe(shareUrl);
    if (ok) {
      setCopyState('copied');
      setShareFeedback('Result link copied to clipboard.');
      window.setTimeout(() => setCopyState('idle'), 2500);
    } else {
      setShareFeedback(`Share URL: ${shareUrl}`);
    }
  }

  async function handleWebShare() {
    playActionClickSound();
    const shareData = {
      title: `My Brand DNA is ${archetype.name}`,
      text: `My Brand DNA is ${archetype.name} (${archetype.keywords.join(' · ')}). What's Your Brand DNA? Discover yours in 60 seconds.`,
      url: shareUrl,
    };

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share(shareData);
        setShareFeedback('Shared successfully.');
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
      }
    }

    // Fallback when native Web Share API is unavailable
    const ok = await copyTextSafe(shareUrl);
    if (ok) {
      setCopyState('copied');
      setShareFeedback(
        'Web Share is unavailable in this browser — link copied so you can paste it anywhere.'
      );
      window.setTimeout(() => setCopyState('idle'), 3000);
    } else {
      setShareFeedback(`Share link: ${shareUrl}`);
    }
  }

  async function handleDownloadCard() {
    playActionClickSound();
    setDownloadState('downloading');
    try {
      await downloadResultCardPng(archetype);
      setDownloadState('done');
      setShareFeedback('9:16 Story card downloaded as PNG.');
      window.setTimeout(() => setDownloadState('idle'), 2500);
    } catch {
      setDownloadState('idle');
      setShareFeedback('Could not export card image in this browser.');
    }
  }

  function handleWaitlistClick() {
    playActionClickSound();
    trackWaitlistOutboundClick(archetype.id);
    if (!hasConfiguredWaitlistUrl) {
      setWaitlistOpen((prev) => !prev);
    }
  }

  return (
    <main className="relative z-10 mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
      {/* Viral Sharing Loop Invitation Banner */}
      {isSharedEntry && (
        <motion.section
          initial={{ opacity: 0, y: -12, rotateX: 8 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          aria-label="Shared result invitation"
          className="mb-6 flex flex-col items-start justify-between gap-3 rounded-3xl border border-[#3A1B4A]/20 bg-[#3A1B4A] p-4 text-[#FFF4E2] shadow-lg sm:mb-8 sm:flex-row sm:items-center sm:gap-4 sm:p-6"
        >
          <div>
            <p className="font-mono-label text-xs font-medium uppercase text-[#F28C1B]">
              Shared Brand DNA Result
            </p>
            <h1 className="mt-1 font-display text-3xl font-black leading-none text-[#FFF4E2] sm:text-4xl">
              What&apos;s Your Brand DNA?
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-[#EADDF2]">
              A friend shared their {archetype.name} result. Discover yours in under 60 seconds.
            </p>
          </div>
          <motion.button
            type="button"
            onClick={onStartOwnQuiz}
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#FFF4E2] px-5 py-2.5 text-sm font-bold text-[#1E1412] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:bg-[#FFB3C4]"
          >
            <span>Discover My Brand DNA</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </motion.button>
        </motion.section>
      )}

      <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left column: 3D Tiltable 9:16 Shareable Story Card */}
        <motion.div
          initial={{ opacity: 0, rotateY: -20, scale: 0.94 }}
          animate={{ opacity: 1, rotateY: 0, scale: 1 }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformPerspective: 1200 }}
          className="lg:col-span-5 flex flex-col items-center"
        >
          <TiltCard3D maxTilt={11}>
            <ResultCard9x16 archetype={archetype} onWaitlistClick={handleWaitlistClick} />
          </TiltCard3D>
        </motion.div>

        {/* Right column: Personality Breakdown, Sharing Controls, Try Again, & Jammie Waitlist */}
        <motion.div
          initial={{ opacity: 0, y: 18, rotateX: 5 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.38, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformPerspective: 1000 }}
          className="lg:col-span-7 flex flex-col gap-6"
        >
          <section className="rounded-3xl border border-[#1E1412]/12 bg-[#FFFCF7] p-6 shadow-md sm:p-8">
            <p className="font-mono-label text-xs font-medium uppercase text-[#D7192F]">
              {isSharedEntry ? 'Shared Brand Personality' : 'Your Brand DNA Result'}
            </p>
            <h2 className="mt-2 font-display text-5xl font-black leading-[0.92] text-[#1E1412] sm:text-6xl">
              {archetype.name}
            </h2>
            <p className="mt-2 text-lg font-bold text-[#3A1B4A]">{archetype.tagline}</p>
            <p className="mt-3 text-[15px] leading-relaxed text-[#4E3B36]">
              {archetype.description}
            </p>

            <div className="mt-5 border-t border-[#1E1412]/10 pt-5">
              <p className="font-mono-label text-xs font-medium uppercase text-[#57403B]">
                Three Personality Keywords
              </p>
              <p className="mt-1.5 text-lg font-bold text-[#1E1412]">
                {archetype.keywords.join(' · ')}
              </p>
            </div>

            {/* Sharing & Download Controls */}
            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              <motion.button
                type="button"
                onClick={handleWebShare}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#D7192F] px-5 py-3 text-sm font-bold text-[#FFF4E2] whitespace-nowrap cursor-pointer transition-colors duration-150 hover:bg-[#BC1427] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A]"
              >
                <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Share Result</span>
              </motion.button>

              <motion.button
                type="button"
                onClick={handleCopyLink}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#1E1412]/20 bg-[#FFF4E2] px-5 py-3 text-sm font-bold text-[#1E1412] whitespace-nowrap cursor-pointer transition-colors duration-150 hover:bg-[#1E1412]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A]"
              >
                {copyState === 'copied' ? (
                  <>
                    <Check className="h-4 w-4 shrink-0 text-[#D7192F]" aria-hidden="true" />
                    <span>Link Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Copy Link</span>
                  </>
                )}
              </motion.button>

              <motion.button
                type="button"
                onClick={handleDownloadCard}
                disabled={downloadState === 'downloading'}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#1E1412]/20 bg-[#FFF4E2] px-5 py-3 text-sm font-bold text-[#1E1412] whitespace-nowrap cursor-pointer transition-colors duration-150 hover:bg-[#1E1412]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A1B4A]"
              >
                {downloadState === 'done' ? (
                  <>
                    <Check className="h-4 w-4 shrink-0 text-[#D7192F]" aria-hidden="true" />
                    <span>Card Saved!</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Download Card</span>
                  </>
                )}
              </motion.button>
            </div>

            {shareFeedback && (
              <p
                role="status"
                aria-live="polite"
                className="mt-3 text-sm font-semibold text-[#D7192F]"
              >
                {shareFeedback}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#1E1412]/10 pt-5 text-sm">
              <span className="truncate text-[#57403B]" title={shareUrl}>
                Share URL:{' '}
                <span className="font-mono-label text-xs font-medium text-[#1E1412]">
                  ?result={archetype.id}
                </span>
              </span>

              <button
                type="button"
                onClick={onRetakeQuiz}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full px-3 py-1.5 text-sm font-bold text-[#D7192F] cursor-pointer transition-colors duration-150 hover:bg-[#D7192F]/10"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Try Again</span>
              </button>
            </div>
          </section>

          {/* Made with Jammie + Official Waitlist CTA */}
          <section className="rounded-3xl bg-[#1E1412] p-6 text-[#FFF4E2] shadow-md sm:p-8">
            <p className="font-mono-label text-xs font-medium uppercase text-[#F28C1B]">
              Made with Jammie
            </p>
            <h3 className="mt-2 font-display text-4xl font-black leading-[0.95] text-[#FFF4E2]">
              Turn your {archetype.name} DNA into daily brand ideas
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#E2D4C0]">
              Fresh ideas for your brand, spread daily. Visit the Jammie waitlist to learn more
              about Jammie. Independent hackathon marketing experience—not an official Jammie
              product.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              {hasConfiguredWaitlistUrl ? (
                <motion.a
                  href={JAMMIE_WAITLIST_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleWaitlistClick}
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#F28C1B] px-6 py-3 text-sm font-bold text-[#1E1412] whitespace-nowrap transition-colors duration-150 hover:bg-[#FFB3C4]"
                >
                  <span>Visit Jammie Waitlist</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </motion.a>
              ) : (
                <motion.button
                  type="button"
                  onClick={handleWaitlistClick}
                  aria-expanded={waitlistOpen}
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#F28C1B] px-6 py-3 text-sm font-bold text-[#1E1412] whitespace-nowrap cursor-pointer transition-colors duration-150 hover:bg-[#FFB3C4]"
                >
                  <span>Visit Jammie Waitlist</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </motion.button>
              )}
            </div>

            {!hasConfiguredWaitlistUrl && waitlistOpen && (
              <div
                role="region"
                aria-label="Jammie waitlist configuration status"
                className="mt-4 rounded-2xl border border-[#FFF4E2]/15 bg-[#3A1B4A] p-4 text-sm text-[#FFF4E2]"
              >
                <p className="font-bold">Jammie Waitlist Link Configurable</p>
                <p className="mt-1 leading-relaxed text-[#EADDF2]">
                  The waitlist link constant (<code className="font-mono-label text-xs">JAMMIE_WAITLIST_URL</code>) is
                  currently empty so no unverified URL is invented. Set it to the official Jammie
                  waitlist URL before deployment to route outbound visits directly.
                </p>
              </div>
            )}
          </section>
        </motion.div>
      </div>
    </main>
  );
}
