interface PlayerCharacterProps {
  motionState?: 'idle' | 'walking' | 'celebrating';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function PlayerCharacter({
  motionState = 'idle',
  size = 'md',
  className = '',
}: PlayerCharacterProps) {
  const dims =
    size === 'sm'
      ? 'h-14 w-12'
      : size === 'lg'
        ? 'h-32 w-28 sm:h-40 sm:w-36'
        : 'h-20 w-16 sm:h-24 sm:w-20';

  const isWalking = motionState === 'walking';
  const isCelebrating = motionState === 'celebrating';

  return (
    <div
      data-testid="player-character"
      data-motion={motionState}
      className={`relative inline-flex select-none items-end justify-center ${dims} ${className}`}
    >
      <svg
        viewBox="0 0 96 116"
        fill="none"
        aria-label="Brand DNA Quest Adventurer"
        className={`h-full w-full drop-shadow-[0_6px_8px_rgba(30,20,18,0.2)] ${
          isWalking
            ? 'animate-[adventurer-bob_0.34s_ease-in-out_infinite]'
            : isCelebrating
              ? 'animate-[adventurer-cheer_0.55s_ease-in-out_infinite]'
              : 'animate-[adventurer-idle_2.8s_ease-in-out_infinite]'
        }`}
      >
        {/* Ground shadow */}
        <ellipse cx="48" cy="109" rx="22" ry="5" fill="#1E1412" opacity="0.18" />

        {/* Explorer backpack */}
        <rect
          x="16"
          y="48"
          width="24"
          height="32"
          rx="8"
          fill="#D7192F"
          stroke="#1E1412"
          strokeWidth="3"
        />
        <rect x="20" y="55" width="14" height="8" rx="3" fill="#FFF4E2" opacity="0.85" />

        {/* Back leg */}
        <g
          className={isWalking ? 'origin-[42px_78px] animate-[leg-swing-b_0.34s_ease-in-out_infinite]' : ''}
        >
          <rect
            x="34"
            y="77"
            width="11"
            height="22"
            rx="5"
            fill="#3A1B4A"
            stroke="#1E1412"
            strokeWidth="3"
          />
          <rect
            x="32"
            y="94"
            width="16"
            height="10"
            rx="5"
            fill="#1E1412"
          />
        </g>

        {/* Front leg */}
        <g
          className={isWalking ? 'origin-[56px_78px] animate-[leg-swing-a_0.34s_ease-in-out_infinite]' : ''}
        >
          <rect
            x="49"
            y="77"
            width="11"
            height="22"
            rx="5"
            fill="#4B2560"
            stroke="#1E1412"
            strokeWidth="3"
          />
          <rect
            x="48"
            y="94"
            width="17"
            height="10"
            rx="5"
            fill="#1E1412"
          />
        </g>

        {/* Explorer coat / torso */}
        <path
          d="M30 48C30 42.5 34.5 38 40 38H56C61.5 38 66 42.5 66 48V75C66 78.3 63.3 81 60 81H36C32.7 81 30 78.3 30 75V48Z"
          fill="#3A1B4A"
          stroke="#1E1412"
          strokeWidth="3"
        />
        {/* Jacket lapel & compass satchel strap */}
        <path d="M40 39L57 79" stroke="#F28C1B" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="58" cy="76" r="5.5" fill="#F28C1B" stroke="#1E1412" strokeWidth="2.5" />

        {/* Flowing Marmalade scarf tail */}
        <path
          d="M32 43C20 42 13 47 10 53C16 55 24 53 33 49Z"
          fill="#F28C1B"
          stroke="#1E1412"
          strokeWidth="2.5"
          strokeLinejoin="round"
          className={isWalking ? 'origin-[32px_45px] animate-[scarf-flutter_0.32s_ease-in-out_infinite]' : ''}
        />

        {/* Scarf collar */}
        <rect
          x="32"
          y="37"
          width="32"
          height="10"
          rx="5"
          fill="#F28C1B"
          stroke="#1E1412"
          strokeWidth="2.8"
        />

        {/* Front waving / swinging arm */}
        <g
          className={
            isCelebrating
              ? 'origin-[60px_48px] -rotate-110'
              : isWalking
                ? 'origin-[60px_48px] animate-[leg-swing-b_0.34s_ease-in-out_infinite]'
                : ''
          }
        >
          <rect
            x="58"
            y="45"
            width="10"
            height="22"
            rx="5"
            fill="#FFB3C4"
            stroke="#1E1412"
            strokeWidth="2.8"
          />
          <circle cx="63" cy="67" r="4.5" fill="#FFE0C2" stroke="#1E1412" strokeWidth="2.5" />
        </g>

        {/* Head */}
        <circle
          cx="49"
          cy="25"
          r="16.5"
          fill="#FFE0C2"
          stroke="#1E1412"
          strokeWidth="3"
        />
        {/* Warm rosy cheek */}
        <circle cx="57" cy="28" r="2.8" fill="#FFB3C4" opacity="0.9" />
        {/* Curious bright eyes */}
        <circle cx="46" cy="24" r="2.2" fill="#1E1412" />
        <circle cx="56" cy="24" r="2.2" fill="#1E1412" />
        {/* Friendly smile */}
        <path
          d="M47 30C49 32.5 53 32.5 55 30"
          stroke="#1E1412"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Explorer cap */}
        <path
          d="M32 20C32 10.5 40 5 50 5C59 5 66 10.5 66 20H32Z"
          fill="#FFF4E2"
          stroke="#1E1412"
          strokeWidth="3"
        />
        {/* Cap brim */}
        <path
          d="M31 20H71C73 20 74 22.5 71 23.5H31C29.5 23.5 29.5 20 31 20Z"
          fill="#D7192F"
          stroke="#1E1412"
          strokeWidth="2.5"
        />
        {/* Tiny spark emblem on cap */}
        <path
          d="M49 9L51 13L55 15L51 17L49 21L47 17L43 15L47 13L49 9Z"
          fill="#F28C1B"
        />
      </svg>
    </div>
  );
}
