import { ShareFormat } from '../types/quiz';
import { SHARE_FORMAT_SPECS, ShareCardExportData } from '../utils/cardExport';
import { ArchetypeEmblem } from './ArchetypeEmblem';

interface ShareCardProps {
  format: ShareFormat;
  data: Omit<ShareCardExportData, 'format'>;
}

export function ShareCard({ format, data }: ShareCardProps) {
  const spec = SHARE_FORMAT_SPECS[format];
  const { cardBg, cardAccent, cardSecondary, cardText, cardMutedText, badgeBg, badgeText, surfaceTint } =
    data.palette;
  const isSquare = format === 'linkedin';
  const isCompact = format !== 'story';

  let shortRef = data.referralUrl;
  try {
    const u = new URL(data.referralUrl);
    shortRef = `${u.host}${u.search}`.slice(0, 44);
  } catch {
    shortRef = data.referralUrl.slice(0, 44);
  }

  return (
    <div className="flex flex-col items-center">
      <div
        data-testid="share-card-preview"
        style={{
          backgroundColor: cardBg,
          color: cardText,
        }}
        className={`relative w-full max-w-[360px] overflow-hidden rounded-[1.75rem] border-2 border-[#1E1412]/15 shadow-xl ${spec.aspectClass} flex flex-col justify-between ${
          isSquare ? 'p-4' : 'p-5 sm:p-6'
        }`}
      >
        {/* Subtle decorative circles matching PNG exporter */}
        <div
          aria-hidden="true"
          style={{ backgroundColor: cardAccent }}
          className="pointer-events-none absolute -right-14 -top-14 h-36 w-36 rounded-full opacity-15"
        />
        <div
          aria-hidden="true"
          style={{ backgroundColor: cardSecondary }}
          className="pointer-events-none absolute -bottom-16 -left-16 h-40 w-40 rounded-full opacity-15"
        />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between gap-2 font-mono-label text-[9px] uppercase">
          <span style={{ color: cardMutedText }}>BRAND DNA QUEST</span>
          <span style={{ color: cardAccent }}>10 SPARKS</span>
        </div>

        {/* Center Identity */}
        <div className={`relative z-10 my-auto ${isSquare ? 'space-y-1.5 py-1' : 'space-y-2.5 py-2'}`}>
          <div className="flex items-center gap-2.5">
            <div
              style={{ backgroundColor: surfaceTint }}
              className={`flex shrink-0 items-center justify-center rounded-xl border border-current/15 ${
                isSquare ? 'h-11 w-11' : 'h-14 w-14'
              }`}
            >
              <ArchetypeEmblem
                motif={data.motif}
                palette={data.palette}
                className={isSquare ? 'h-8 w-8' : 'h-10 w-10'}
              />
            </div>
            <div>
              <p
                style={{ color: cardMutedText }}
                className="font-mono-label text-[8px] uppercase"
              >
                PRIMARY ARCHETYPE
              </p>
              <p
                style={{ color: cardAccent }}
                className="text-[11px] font-bold"
              >
                Secondary: {data.secondaryName}
              </p>
            </div>
          </div>

          <div
            style={{ backgroundColor: cardAccent }}
            className="h-1 w-12 rounded-full"
          />

          <h2
            className={`font-display font-black uppercase leading-[0.88] ${
              isSquare ? 'text-4xl' : isCompact ? 'text-5xl' : 'text-6xl'
            }`}
          >
            {data.primaryName}
          </h2>

          <p
            style={{ color: cardSecondary }}
            className={`font-bold leading-snug ${isSquare ? 'text-xs' : 'text-sm'}`}
          >
            {data.headline}
          </p>

          <p
            style={{ color: cardMutedText }}
            className={`leading-snug ${
              isSquare
                ? 'line-clamp-2 text-[11px]'
                : isCompact
                  ? 'line-clamp-3 text-xs'
                  : 'line-clamp-4 text-sm'
            }`}
          >
            {data.description}
          </p>

          <div className={`border-t border-current/20 ${isSquare ? 'pt-1.5' : 'pt-2'}`}>
            <p
              style={{ color: cardMutedText }}
              className="font-mono-label text-[8px] uppercase"
            >
              Three Personality Keywords
            </p>
            <p className={`mt-0.5 font-bold tracking-wide ${isSquare ? 'text-[11px]' : 'text-xs'}`}>
              {data.keywords.join(' · ')}
            </p>
          </div>
        </div>

        {/* Bottom Invite & Made with Jammie */}
        <div className={`relative z-10 border-t border-current/20 ${isSquare ? 'space-y-1.5 pt-2' : 'space-y-2 pt-3'}`}>
          <div>
            <p
              style={{ color: cardAccent }}
              className={`font-masthead font-black leading-tight ${isSquare ? 'text-sm' : 'text-base'}`}
            >
              Discover Your Brand DNA
            </p>
            {!isSquare && (
              <p style={{ color: cardMutedText }} className="text-[10px]">
                10 Checkpoints · Team MAJORS · Next Bet 2026
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <span
              style={{ backgroundColor: badgeBg, color: badgeText }}
              className={`rounded-full font-bold uppercase tracking-wide ${
                isSquare ? 'px-2.5 py-1 text-[9px]' : 'px-3 py-1.5 text-[10px]'
              }`}
            >
              START YOUR JOURNEY →
            </span>
            <span
              style={{ color: cardMutedText }}
              className="font-mono-label text-[8px] uppercase"
            >
              MADE WITH JAMMIE
            </span>
          </div>

          <p
            style={{ color: cardMutedText }}
            className="truncate font-mono-label text-[8px] opacity-80"
          >
            REF: {shortRef}
          </p>
        </div>
      </div>
    </div>
  );
}
