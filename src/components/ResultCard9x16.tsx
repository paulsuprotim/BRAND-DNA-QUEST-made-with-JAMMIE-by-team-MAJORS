import { ArrowRight } from 'lucide-react';
import { JAMMIE_WAITLIST_URL, isJammieWaitlistConfigured } from '../config/jammie';
import { PersonalityArchetype } from '../types/quiz';
import { ArchetypeEmblem } from './ArchetypeEmblem';

interface ResultCard9x16Props {
  archetype: PersonalityArchetype;
  compact?: boolean;
  onWaitlistClick?: () => void;
}

export function ResultCard9x16({
  archetype,
  compact = false,
  onWaitlistClick,
}: ResultCard9x16Props) {
  const { palette } = archetype;
  const hasWaitlistUrl = isJammieWaitlistConfigured();

  return (
    <article
      data-testid={`result-card-${archetype.id}`}
      style={{
        backgroundColor: palette.cardBg,
        color: palette.cardText,
        transformStyle: 'preserve-3d',
      }}
      className={`relative flex aspect-[9/16] w-full flex-col justify-between overflow-hidden rounded-[28px] border border-[#1E1412]/15 shadow-2xl ${
        compact ? 'max-w-[320px] p-5 sm:p-6' : 'max-w-[365px] sm:max-w-[390px] p-6 sm:p-7'
      }`}
    >
      {/* Subtle geometric accent shapes */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: palette.cardAccent }}
        className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full opacity-15"
      />
      <div
        aria-hidden="true"
        style={{ backgroundColor: palette.cardSecondary }}
        className="pointer-events-none absolute -bottom-20 -left-16 h-48 w-48 rounded-full opacity-15"
      />

      {/* Top metadata in JetBrains Mono */}
      <div
        style={{ transform: 'translateZ(10px)' }}
        className="relative z-10 flex items-center justify-between font-mono-label text-[11px] font-medium uppercase"
      >
        <span style={{ color: palette.cardMutedText }}>BRAND DNA</span>
        <span style={{ color: palette.cardAccent }}>BRAND ARCHETYPE</span>
      </div>

      {/* Centerpiece identity with layered 3D Z-elevation */}
      <div
        style={{ transformStyle: 'preserve-3d' }}
        className="relative z-10 my-auto flex flex-col items-start gap-3 py-2"
      >
        <div
          style={{
            backgroundColor: palette.surfaceTint,
            transform: 'translateZ(28px)',
          }}
          className={`flex items-center justify-center rounded-2xl border border-current/15 shadow-md ${
            compact ? 'h-16 w-16' : 'h-20 w-20'
          }`}
        >
          <ArchetypeEmblem
            motif={archetype.motif}
            palette={palette}
            className={compact ? 'h-12 w-12' : 'h-16 w-16'}
          />
        </div>

        <div
          style={{
            backgroundColor: palette.cardAccent,
            transform: 'translateZ(18px)',
          }}
          className="h-1.5 w-11 rounded-full"
          aria-hidden="true"
        />

        <div style={{ transform: 'translateZ(22px)' }}>
          <h2
            className={`font-display font-black leading-[0.9] tracking-tight ${
              compact ? 'text-[44px]' : 'text-[52px] sm:text-[56px]'
            }`}
          >
            {archetype.name}
          </h2>
          <p
            style={{ color: palette.cardSecondary }}
            className={`mt-1.5 font-bold leading-snug ${
              compact ? 'text-xs' : 'text-sm'
            }`}
          >
            {archetype.tagline}
          </p>
        </div>

        <p
          style={{
            color: palette.cardMutedText,
            transform: 'translateZ(14px)',
          }}
          className={`leading-relaxed ${compact ? 'text-[11px]' : 'text-[13px]'}`}
        >
          {archetype.description}
        </p>

        {/* Three keywords */}
        <div
          style={{ transform: 'translateZ(18px)' }}
          className="w-full border-t border-current/15 pt-3"
        >
          <p
            style={{ color: palette.cardMutedText }}
            className="font-mono-label text-[10px] font-medium uppercase"
          >
            Three Keywords
          </p>
          <p className={`mt-1 font-bold tracking-tight ${compact ? 'text-xs' : 'text-sm'}`}>
            {archetype.keywords[0]}
            <span style={{ color: palette.cardAccent }} className="mx-1.5" aria-hidden="true">
              ·
            </span>
            {archetype.keywords[1]}
            <span style={{ color: palette.cardAccent }} className="mx-1.5" aria-hidden="true">
              ·
            </span>
            {archetype.keywords[2]}
          </p>
        </div>
      </div>

      {/* Bottom viral loop, Jammie waitlist CTA & Made with Jammie */}
      <div
        style={{ transform: 'translateZ(16px)' }}
        className="relative z-10 border-t border-current/15 pt-3"
      >
        <p
          style={{ color: palette.cardAccent }}
          className={`font-masthead font-black leading-tight ${
            compact ? 'text-base' : 'text-lg'
          }`}
        >
          What&apos;s Your Brand DNA?
        </p>
        <p
          style={{ color: palette.cardText }}
          className={`mt-0.5 font-medium ${compact ? 'text-[11px]' : 'text-xs'}`}
        >
          Discover yours in 60 seconds.
        </p>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          {hasWaitlistUrl ? (
            <a
              href={JAMMIE_WAITLIST_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onWaitlistClick}
              style={{
                backgroundColor: palette.badgeBg,
                color: palette.badgeText,
              }}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-bold whitespace-nowrap transition-transform duration-150 hover:scale-[1.03]"
            >
              <span>Join Jammie Waitlist</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : (
            <button
              type="button"
              onClick={onWaitlistClick}
              style={{
                backgroundColor: palette.badgeBg,
                color: palette.badgeText,
              }}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-bold whitespace-nowrap cursor-pointer transition-transform duration-150 hover:scale-[1.03]"
            >
              <span>Join Jammie Waitlist</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          <span
            style={{ color: palette.cardMutedText }}
            className="font-mono-label text-[10px] font-medium whitespace-nowrap"
          >
            Made with Jammie
          </span>
        </div>
      </div>
    </article>
  );
}
