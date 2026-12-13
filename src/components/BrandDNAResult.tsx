import { useMemo, useState } from 'react';
import { ArrowRight, Compass, Home, RotateCcw, ShieldCheck, Volume2, VolumeX } from 'lucide-react';
import { BrandDnaQuestResult, ShareFormat } from '../types/quiz';
import { buildQuestShareUrl } from '../utils/scoring';
import { ArchetypeCard } from './ArchetypeCard';
import { Footer } from './Footer';
import { JammieDiscovery } from './JammieDiscovery';
import { ShareCard } from './ShareCard';
import { ShareTools } from './ShareTools';

interface BrandDNAResultProps {
  result: BrandDnaQuestResult;
  participantId: string;
  isSharedEntry: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onStartOwnJourney: () => void;
  onPlayAgain: () => void;
  onOpenPrivacy: () => void;
  onOpenAdmin: () => void;
  onTrackShare: (channel: string) => void;
  onTrackDownload: () => void;
  onTrackJammieViewed: () => void;
  onTrackJammieWebsiteClick: () => void;
  onTrackWaitlistClick: () => void;
}

export function BrandDNAResult({
  result,
  participantId,
  isSharedEntry,
  muted,
  onToggleMute,
  onStartOwnJourney,
  onPlayAgain,
  onOpenPrivacy,
  onOpenAdmin,
  onTrackShare,
  onTrackDownload,
  onTrackJammieViewed,
  onTrackJammieWebsiteClick,
  onTrackWaitlistClick,
}: BrandDNAResultProps) {
  const [format, setFormat] = useState<ShareFormat>('story');

  const shareUrl = useMemo(
    () =>
      buildQuestShareUrl({
        primaryId: result.primary.id,
        secondaryId: result.secondary.id,
        encodedAnswers: result.encodedAnswers,
        referralId: participantId,
      }),
    [result.primary.id, result.secondary.id, result.encodedAnswers, participantId]
  );

  const exportData = useMemo(
    () => ({
      primaryName: result.primary.name,
      secondaryName: result.secondary.name,
      headline: result.personalizedHeadline,
      description: result.primary.description,
      keywords: result.definingCharacteristics,
      palette: result.primary.palette,
      motif: result.primary.motif,
      filenameSlug: result.primary.id,
      referralUrl: shareUrl,
    }),
    [result, shareUrl]
  );

  const shareTitle = `My Brand DNA Quest Result: ${result.primary.name}`;
  const shareText = `I completed all 10 checkpoints on Brand DNA Quest! Primary Archetype: ${result.primary.name} (Secondary: ${result.secondary.name}) — ${result.definingCharacteristics.join(', ')}. Discover yours!`;

  return (
    <div
      data-testid="brand-dna-result"
      className="min-h-screen overflow-x-hidden bg-[#FFF4E2] text-[#1E1412]"
    >
      {/* Clean Result Header Bar */}
      <header className="sticky top-0 z-30 border-b border-[#1E1412]/10 bg-[#FFF4E2]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={onStartOwnJourney}
            className="inline-flex items-center gap-2 font-display text-2xl font-black tracking-tight text-[#D7192F] cursor-pointer"
          >
            <Compass className="h-5 w-5" aria-hidden="true" />
            <span>BRAND DNA QUEST</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={muted ? 'Turn sound effects on' : 'Mute sound effects'}
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full border border-[#1E1412]/15 bg-[#FFFCF7] text-[#1E1412] cursor-pointer hover:border-[#D7192F] hover:text-[#D7192F]"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-[#D7192F]" />}
            </button>

            <button
              type="button"
              onClick={onOpenPrivacy}
              aria-label="Privacy settings"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full border border-[#1E1412]/15 bg-[#FFFCF7] text-[#3A1B4A] cursor-pointer hover:border-[#3A1B4A]"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#1E1412] px-4 py-1.5 text-xs font-bold text-[#FFF4E2] cursor-pointer hover:bg-[#3A1B4A]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Play Again</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
        {/* Shared URL Visitor Banner */}
        {isSharedEntry && (
          <section
            data-testid="shared-result-banner"
            className="flex flex-col items-start justify-between gap-4 rounded-3xl border-2 border-[#D7192F]/30 bg-[#FFFCF7] p-5 shadow-sm sm:flex-row sm:items-center sm:p-6"
          >
            <div>
              <p className="font-mono-label text-[11px] font-medium uppercase text-[#D7192F]">
                Shared Brand DNA Quest Result
              </p>
              <h2 className="mt-1 font-display text-3xl font-black uppercase leading-none text-[#1E1412]">
                Curious What Your Brand Archetype Is?
              </h2>
              <p className="mt-1.5 text-sm text-[#4E3B36]">
                Take the 10-checkpoint virtual road adventure yourself in under 60 seconds.
              </p>
            </div>

            <button
              type="button"
              data-testid="shared-start-own"
              onClick={onStartOwnJourney}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#D7192F] px-6 py-3 text-sm font-bold text-[#FFF4E2] cursor-pointer hover:bg-[#BC1427]"
            >
              <span>START YOUR OWN JOURNEY</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </section>
        )}

        {/* Two-column Result Layout */}
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Left Column: Share Card & Social Export Tools */}
          <section className="rounded-3xl border-2 border-[#1E1412]/12 bg-[#FFFCF7] p-5 shadow-sm sm:p-6 lg:sticky lg:top-20 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-mono-label text-[11px] font-medium uppercase text-[#57403B]">
                Shareable Quest Card
              </span>
              <span className="font-mono-label text-[10px] uppercase text-[#D7192F]">
                PNG Export Ready
              </span>
            </div>

            <ShareCard format={format} data={exportData} />

            <ShareTools
              format={format}
              onChangeFormat={setFormat}
              exportData={exportData}
              shareTitle={shareTitle}
              shareText={shareText}
              shareUrl={shareUrl}
              onTrackShare={onTrackShare}
              onTrackDownload={onTrackDownload}
            />
          </section>

          {/* Right Column: Detailed Archetype DNA + Jammie Discovery */}
          <div className="space-y-8 lg:col-span-7">
            <ArchetypeCard result={result} />

            <JammieDiscovery
              archetypeId={result.primary.id}
              archetypeName={result.primary.name}
              referralId={participantId}
              onViewed={onTrackJammieViewed}
              onWebsiteClicked={onTrackJammieWebsiteClick}
              onWaitlistClicked={onTrackWaitlistClick}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#1E1412]/12 bg-[#FFFCF7] p-5">
              <div>
                <p className="font-bold text-[#1E1412]">Want to test another brand direction?</p>
                <p className="text-xs text-[#57403B]">
                  Restart from Checkpoint 01 and explore a different path along the road.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onStartOwnJourney}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#1E1412]/20 bg-[#FFF4E2] px-4 py-2 text-xs font-bold text-[#1E1412] cursor-pointer hover:bg-[#1E1412]/5"
                >
                  <Home className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Start Screen</span>
                </button>
                <button
                  type="button"
                  onClick={onPlayAgain}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#D7192F] px-5 py-2 text-xs font-bold text-[#FFF4E2] cursor-pointer hover:bg-[#BC1427]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Play Quest Again</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer
        onOpenPrivacy={onOpenPrivacy}
        onOpenAdmin={onOpenAdmin}
        onRestart={onPlayAgain}
      />
    </div>
  );
}
