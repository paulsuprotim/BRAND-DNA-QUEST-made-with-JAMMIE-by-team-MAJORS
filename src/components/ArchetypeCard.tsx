import { Compass, Megaphone, Sparkles, Target, Zap } from 'lucide-react';
import { ARCHETYPE_ORDER, ARCHETYPES } from '../data/brandDna';
import { BrandDnaQuestResult } from '../types/quiz';
import { ArchetypeEmblem } from './ArchetypeEmblem';

interface ArchetypeCardProps {
  result: BrandDnaQuestResult;
}

export function ArchetypeCard({ result }: ArchetypeCardProps) {
  const { primary, secondary, scores } = result;
  const maxScore = Math.max(1, ...Object.values(scores));

  return (
    <article
      data-testid="archetype-card"
      className="rounded-3xl border-2 border-[#1E1412]/12 bg-[#FFFCF7] p-6 text-[#1E1412] shadow-sm sm:p-8"
    >
      {/* Unlock Eyebrow */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E1412]/10 pb-4">
        <span className="font-mono-label text-[11px] font-medium uppercase text-[#D7192F]">
          10 Checkpoints Completed · 10 Brand Sparks Collected
        </span>
        <span className="rounded-full bg-[#FFF4E2] px-3 py-1 font-mono-label text-[10px] font-bold uppercase text-[#3A1B4A]">
          Deterministic DNA Profile
        </span>
      </div>

      {/* Primary & Secondary Archetypes Header */}
      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div
            style={{ backgroundColor: primary.palette.cardBg }}
            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border-2 border-[#1E1412]/15 shadow-md"
          >
            <ArchetypeEmblem
              motif={primary.motif}
              palette={primary.palette}
              className="h-14 w-14"
            />
          </div>
          <div>
            <p className="font-mono-label text-[10px] font-medium uppercase text-[#57403B]">
              Primary Brand Archetype
            </p>
            <h1 className="font-display text-5xl font-black uppercase leading-[0.9] text-[#1E1412] sm:text-6xl">
              {primary.name}
            </h1>
            <p className="mt-1 text-sm font-semibold text-[#D7192F]">{primary.tagline}</p>
          </div>
        </div>

        {/* Secondary Archetype Badge */}
        <div className="flex items-center gap-3 rounded-2xl border border-[#1E1412]/12 bg-[#FFF4E2] px-4 py-3">
          <div
            style={{ backgroundColor: secondary.palette.cardBg }}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#1E1412]/15"
          >
            <ArchetypeEmblem
              motif={secondary.motif}
              palette={secondary.palette}
              className="h-8 w-8"
            />
          </div>
          <div>
            <p className="font-mono-label text-[10px] uppercase text-[#57403B]">
              Secondary Archetype
            </p>
            <p className="font-display text-2xl font-black uppercase leading-none text-[#3A1B4A]">
              {secondary.name}
            </p>
          </div>
        </div>
      </div>

      {/* Personalized Story Summary */}
      <p className="mt-5 text-base leading-relaxed text-[#4E3B36]">
        {result.personalizedSummary}
      </p>

      {/* Three Personality Characteristics */}
      <div className="mt-5">
        <p className="font-mono-label text-[11px] font-medium uppercase text-[#57403B]">
          Three Personality Characteristics
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {result.definingCharacteristics.map((trait) => (
            <span
              key={trait}
              className="rounded-full border border-[#1E1412]/15 bg-[#FFF4E2] px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-[#1E1412]"
            >
              {trait}
            </span>
          ))}
        </div>
      </div>

      {/* DNA Pillars Grid: Voice, Attitude, Core Strength, Creative Direction */}
      <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#1E1412]/10 bg-[#FFF4E2]/55 p-4">
          <div className="flex items-center gap-2 font-mono-label text-[10px] font-bold uppercase text-[#D7192F]">
            <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Brand Voice</span>
          </div>
          <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#1E1412]">
            {result.brandVoice}
          </p>
        </div>

        <div className="rounded-2xl border border-[#1E1412]/10 bg-[#FFF4E2]/55 p-4">
          <div className="flex items-center gap-2 font-mono-label text-[10px] font-bold uppercase text-[#3A1B4A]">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Brand Attitude</span>
          </div>
          <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#1E1412]">
            {result.brandAttitude}
          </p>
        </div>

        <div className="rounded-2xl border border-[#1E1412]/10 bg-[#FFF4E2]/55 p-4">
          <div className="flex items-center gap-2 font-mono-label text-[10px] font-bold uppercase text-[#F28C1B]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Core Strength</span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-[#4E3B36]">{result.coreStrength}</p>
        </div>

        <div className="rounded-2xl border border-[#1E1412]/10 bg-[#FFF4E2]/55 p-4">
          <div className="flex items-center gap-2 font-mono-label text-[10px] font-bold uppercase text-[#1E1412]">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Suggested Creative Direction</span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-[#4E3B36]">
            {result.suggestedCreativeDirection}
          </p>
        </div>
      </div>

      {/* Practical Next Step */}
      <div className="mt-5 rounded-2xl border-2 border-[#3A1B4A]/20 bg-[#3A1B4A] p-5 text-[#FFF4E2]">
        <div className="flex items-center gap-2 font-mono-label text-[11px] font-bold uppercase text-[#F28C1B]">
          <Target className="h-4 w-4" aria-hidden="true" />
          <span>Practical Next Step</span>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-[#FFF4E2]">
          {result.practicalNextStep}
        </p>
      </div>

      {/* Archetype Signal Breakdown across the 8 archetypes */}
      <div className="mt-6 border-t border-[#1E1412]/10 pt-5">
        <p className="font-mono-label text-[11px] font-medium uppercase text-[#57403B]">
          8-Archetype Quest Score Breakdown
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {ARCHETYPE_ORDER.map((id) => {
            const item = ARCHETYPES[id];
            const score = scores[id] || 0;
            const widthPct = Math.round((score / maxScore) * 100);
            const isPrimary = id === primary.id;
            const isSecondary = id === secondary.id;
            return (
              <div key={id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#1E1412]">
                    {item.name}
                    {isPrimary ? ' ★' : isSecondary ? ' · 2nd' : ''}
                  </span>
                  <span className="font-mono-label tabular-nums text-[#57403B]">{score} pts</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#1E1412]/10">
                  <div
                    style={{ width: `${Math.max(4, widthPct)}%` }}
                    className={`h-full rounded-full transition-all ${
                      isPrimary
                        ? 'bg-[#D7192F]'
                        : isSecondary
                          ? 'bg-[#F28C1B]'
                          : 'bg-[#3A1B4A]/40'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Honest Disclaimer */}
      <p className="mt-5 text-[11px] leading-relaxed text-[#57403B]">
        Note: Brand DNA Quest uses deterministic answer mapping for creative positioning inspiration
        and entertainment—it is not scientific research, psychological assessment, or proof of
        commercial performance.
      </p>
    </article>
  );
}
