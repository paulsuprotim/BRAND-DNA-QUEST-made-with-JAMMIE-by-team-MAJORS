import { ArchetypeId, ArchetypePalette } from '../types/quiz';

interface ArchetypeEmblemProps {
  motif: ArchetypeId | 'idea';
  palette: ArchetypePalette;
  className?: string;
}

export function ArchetypeEmblem({
  motif,
  palette,
  className = 'h-16 w-16',
}: ArchetypeEmblemProps) {
  const { cardAccent, cardSecondary, cardText } = palette;

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {motif === 'idea' && (
        <g>
          <path
            d="M60 24C45.6 24 34 35.6 34 50C34 59.5 39.2 67.8 46.8 72.2V78H73.2V72.2C80.8 67.8 86 59.5 86 50C86 35.6 74.4 24 60 24Z"
            stroke={cardAccent}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <rect x="46" y="84" width="28" height="14" rx="6" fill={cardSecondary} />
          <path
            d="M60 10V18M20 50H12M108 50H100M30 22L24 16M90 22L96 16"
            stroke={cardText}
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      )}

      {motif === 'disruptor' && (
        <g>
          <circle
            cx="60"
            cy="60"
            r="46"
            stroke={cardAccent}
            strokeWidth="3"
            strokeDasharray="8 6"
          />
          <path
            d="M68 14L34 64H58L50 106L88 54H62L68 14Z"
            fill={cardAccent}
          />
          <circle cx="92" cy="28" r="7" fill={cardSecondary} />
        </g>
      )}

      {motif === 'visionary' && (
        <g>
          <circle cx="60" cy="60" r="44" fill={cardAccent} fillOpacity="0.18" />
          <path
            d="M14 60C28 34 45 24 60 24C75 24 92 34 106 60C92 86 75 96 60 96C45 96 28 86 14 60Z"
            stroke={cardAccent}
            strokeWidth="4"
          />
          <circle cx="60" cy="60" r="18" fill={cardSecondary} />
          <circle cx="60" cy="60" r="7" fill={cardText} />
        </g>
      )}

      {motif === 'connector' && (
        <g>
          <circle cx="44" cy="54" r="24" fill={cardAccent} fillOpacity="0.9" />
          <circle cx="76" cy="54" r="24" fill={cardSecondary} fillOpacity="0.9" />
          <circle
            cx="60"
            cy="78"
            r="22"
            stroke={cardText}
            strokeWidth="4"
            fill="none"
          />
        </g>
      )}

      {motif === 'innovator' && (
        <g>
          <rect
            x="22"
            y="22"
            width="76"
            height="76"
            rx="18"
            stroke={cardAccent}
            strokeWidth="3.5"
          />
          <path
            d="M60 14V36M60 84V106M14 60H36M84 60H106"
            stroke={cardSecondary}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path d="M60 34L86 60L60 86L34 60L60 34Z" fill={cardAccent} />
          <circle cx="60" cy="60" r="8" fill={cardText} />
        </g>
      )}

      {motif === 'guardian' && (
        <g>
          <path
            d="M60 14L96 28V56C96 81 79 98 60 106C41 98 24 81 24 56V28L60 14Z"
            fill={cardSecondary}
            fillOpacity="0.2"
            stroke={cardAccent}
            strokeWidth="4"
          />
          <path
            d="M44 60L55 71L78 46"
            stroke={cardSecondary}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {motif === 'creator' && (
        <g>
          <circle cx="38" cy="40" r="18" fill={cardAccent} />
          <rect x="58" y="22" width="38" height="38" rx="10" fill={cardSecondary} />
          <path
            d="M24 94C24 72 44 62 64 62C84 62 96 74 96 94H24Z"
            stroke={cardText}
            strokeWidth="4"
            fill="none"
          />
        </g>
      )}

      {motif === 'strategist' && (
        <g>
          <rect x="20" y="20" width="34" height="34" rx="6" fill={cardAccent} />
          <rect
            x="66"
            y="20"
            width="34"
            height="34"
            rx="6"
            stroke={cardText}
            strokeWidth="3.5"
          />
          <rect
            x="20"
            y="66"
            width="34"
            height="34"
            rx="6"
            stroke={cardSecondary}
            strokeWidth="3.5"
          />
          <circle cx="83" cy="83" r="17" fill={cardSecondary} />
        </g>
      )}

      {motif === 'explorer' && (
        <g>
          <circle cx="60" cy="60" r="44" stroke={cardText} strokeWidth="3" />
          <path
            d="M60 22L72 54L102 60L72 68L60 98L48 68L18 60L48 54L60 22Z"
            fill={cardAccent}
          />
          <circle cx="60" cy="60" r="9" fill={cardSecondary} />
        </g>
      )}
    </svg>
  );
}
