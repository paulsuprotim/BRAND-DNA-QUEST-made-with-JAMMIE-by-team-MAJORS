import { ArchetypeId, ArchetypePalette } from '../types/quiz';

interface ArchetypeEmblemProps {
  motif: ArchetypeId;
  palette: ArchetypePalette;
  className?: string;
}

export function ArchetypeEmblem({ motif, palette, className = 'w-24 h-24' }: ArchetypeEmblemProps) {
  const { cardAccent, cardSecondary, cardText } = palette;

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {motif === 'disruptor' && (
        <>
          <circle cx="60" cy="60" r="46" stroke={cardAccent} strokeWidth="3" strokeDasharray="8 6" />
          <polygon points="68,14 34,64 58,64 50,106 88,54 62,54" fill={cardAccent} />
          <circle cx="92" cy="28" r="7" fill={cardSecondary} />
        </>
      )}

      {motif === 'visionary' && (
        <>
          <circle cx="60" cy="60" r="44" fill={cardAccent} fillOpacity="0.16" />
          <path
            d="M14 60C28 34 45 24 60 24C75 24 92 34 106 60C92 86 75 96 60 96C45 96 28 86 14 60Z"
            stroke={cardAccent}
            strokeWidth="4"
          />
          <circle cx="60" cy="60" r="18" fill={cardSecondary} />
          <circle cx="60" cy="60" r="7" fill={cardText} />
        </>
      )}

      {motif === 'connector' && (
        <>
          <circle cx="44" cy="54" r="24" fill={cardAccent} fillOpacity="0.88" />
          <circle cx="76" cy="54" r="24" fill={cardSecondary} fillOpacity="0.86" />
          <circle cx="60" cy="78" r="22" stroke={cardText} strokeWidth="3.5" />
        </>
      )}

      {motif === 'innovator' && (
        <>
          <rect x="22" y="22" width="76" height="76" rx="18" stroke={cardAccent} strokeWidth="3.5" />
          <path d="M60 14V36M60 84V106M14 60H36M84 60H106" stroke={cardSecondary} strokeWidth="4" strokeLinecap="round" />
          <polygon points="60,34 86,60 60,86 34,60" fill={cardAccent} />
          <circle cx="60" cy="60" r="8" fill={cardText} />
        </>
      )}

      {motif === 'guardian' && (
        <>
          <path
            d="M60 14L96 28V56C96 81 79 98 60 106C41 98 24 81 24 56V28L60 14Z"
            stroke={cardAccent}
            strokeWidth="4"
            fill={cardSecondary}
            fillOpacity="0.18"
          />
          <path d="M44 60L55 71L78 46" stroke={cardSecondary} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {motif === 'creator' && (
        <>
          <circle cx="38" cy="40" r="18" fill={cardAccent} />
          <rect x="58" y="22" width="38" height="38" rx="10" fill={cardSecondary} />
          <path d="M24 94C24 72 44 62 64 62C84 62 96 74 96 94H24Z" stroke={cardText} strokeWidth="4" />
        </>
      )}

      {motif === 'strategist' && (
        <>
          <rect x="20" y="20" width="34" height="34" rx="6" fill={cardAccent} />
          <rect x="66" y="20" width="34" height="34" rx="6" stroke={cardText} strokeWidth="3.5" />
          <rect x="20" y="66" width="34" height="34" rx="6" stroke={cardSecondary} strokeWidth="3.5" />
          <circle cx="83" cy="83" r="17" fill={cardSecondary} />
        </>
      )}

      {motif === 'explorer' && (
        <>
          <circle cx="60" cy="60" r="44" stroke={cardText} strokeWidth="3" />
          <polygon points="60,22 72,54 102,60 72,68 60,98 48,68 18,60 48,54" fill={cardAccent} />
          <circle cx="60" cy="60" r="9" fill={cardSecondary} />
        </>
      )}
    </svg>
  );
}
