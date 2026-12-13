import { Check } from 'lucide-react';
import { CheckpointLandmarkId, QuestCheckpoint } from '../types/quiz';
import { BrandSpark } from './BrandSpark';

interface CheckpointProps {
  checkpoint: QuestCheckpoint;
  status: 'locked' | 'active' | 'completed';
  xPercent: number;
  yPercent: number;
}

function LandmarkIllustration({
  landmark,
  active,
  completed,
}: {
  landmark: CheckpointLandmarkId;
  active: boolean;
  completed: boolean;
}) {
  const tint = completed ? '#D7192F' : active ? '#F28C1B' : '#9B857D';

  switch (landmark) {
    case 'gateway':
      return (
        <svg viewBox="0 0 80 68" fill="none" className="h-14 w-16 sm:h-16 sm:w-20" aria-hidden="true">
          <path d="M12 62V26C12 13 24 6 40 6C56 6 68 13 68 26V62H54V32C54 24 48 19 40 19C32 19 26 24 26 32V62H12Z" fill="#FFF4E2" stroke="#1E1412" strokeWidth="3" />
          <path d="M28 11H52L48 18H32L28 11Z" fill={tint} stroke="#1E1412" strokeWidth="2.2" />
          <circle cx="40" cy="31" r="4" fill="#F28C1B" />
        </svg>
      );
    case 'village':
      return (
        <svg viewBox="0 0 80 68" fill="none" className="h-14 w-16 sm:h-16 sm:w-20" aria-hidden="true">
          <rect x="10" y="34" width="28" height="28" rx="3" fill="#FFF4E2" stroke="#1E1412" strokeWidth="2.8" />
          <path d="M6 36L24 18L42 36H6Z" fill={tint} stroke="#1E1412" strokeWidth="2.8" strokeLinejoin="round" />
          <rect x="40" y="30" width="30" height="32" rx="3" fill="#FFB3C4" stroke="#1E1412" strokeWidth="2.8" />
          <path d="M36 32L55 12L74 32H36Z" fill="#3A1B4A" stroke="#1E1412" strokeWidth="2.8" strokeLinejoin="round" />
          <rect x="50" y="45" width="9" height="17" rx="2" fill="#FFF4E2" stroke="#1E1412" strokeWidth="2.2" />
        </svg>
      );
    case 'market':
      return (
        <svg viewBox="0 0 80 68" fill="none" className="h-14 w-16 sm:h-16 sm:w-20" aria-hidden="true">
          <rect x="14" y="32" width="52" height="30" rx="3" fill="#FFF4E2" stroke="#1E1412" strokeWidth="2.8" />
          <path d="M8 32L14 14H66L72 32H8Z" fill={tint} stroke="#1E1412" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M24 14V32M40 14V32M56 14V32" stroke="#FFF4E2" strokeWidth="4" />
          <rect x="24" y="41" width="32" height="12" rx="2" fill="#F28C1B" stroke="#1E1412" strokeWidth="2.2" />
        </svg>
      );
    case 'bridge':
      return (
        <svg viewBox="0 0 80 68" fill="none" className="h-14 w-16 sm:h-16 sm:w-20" aria-hidden="true">
          <path d="M4 54C20 48 60 48 76 54" stroke="#5E8FA8" strokeWidth="8" strokeLinecap="round" opacity="0.45" />
          <path d="M10 46C22 30 58 30 70 46" stroke="#1E1412" strokeWidth="4" strokeLinecap="round" />
          <path d="M18 42V22M62 42V22M18 24C28 34 52 34 62 24" stroke={tint} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="18" cy="20" r="4" fill="#F28C1B" stroke="#1E1412" strokeWidth="2" />
          <circle cx="62" cy="20" r="4" fill="#F28C1B" stroke="#1E1412" strokeWidth="2" />
        </svg>
      );
    case 'garden':
      return (
        <svg viewBox="0 0 80 68" fill="none" className="h-14 w-16 sm:h-16 sm:w-20" aria-hidden="true">
          <path d="M16 60C16 40 24 22 40 22C56 22 64 40 64 60" stroke="#2D6A4F" strokeWidth="9" strokeLinecap="round" />
          <circle cx="24" cy="36" r="7" fill="#FFB3C4" stroke="#1E1412" strokeWidth="2.2" />
          <circle cx="40" cy="20" r="8" fill={tint} stroke="#1E1412" strokeWidth="2.4" />
          <circle cx="56" cy="36" r="7" fill="#F28C1B" stroke="#1E1412" strokeWidth="2.2" />
          <circle cx="40" cy="20" r="3" fill="#FFF4E2" />
        </svg>
      );
    case 'station':
      return (
        <svg viewBox="0 0 80 68" fill="none" className="h-14 w-16 sm:h-16 sm:w-20" aria-hidden="true">
          <rect x="16" y="26" width="48" height="36" rx="4" fill="#FFF4E2" stroke="#1E1412" strokeWidth="2.8" />
          <path d="M10 26H70L62 14H18L10 26Z" fill="#3A1B4A" stroke="#1E1412" strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="40" cy="40" r="9" fill={tint} stroke="#1E1412" strokeWidth="2.5" />
          <path d="M40 35V40L44 43" stroke="#FFF4E2" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'tower':
      return (
        <svg viewBox="0 0 80 68" fill="none" className="h-14 w-16 sm:h-16 sm:w-20" aria-hidden="true">
          <path d="M26 62L30 22H50L54 62H26Z" fill="#FFF4E2" stroke="#1E1412" strokeWidth="2.8" />
          <path d="M24 22L40 7L56 22H24Z" fill={tint} stroke="#1E1412" strokeWidth="2.8" strokeLinejoin="round" />
          <rect x="35" y="34" width="10" height="14" rx="5" fill="#3A1B4A" stroke="#1E1412" strokeWidth="2.2" />
        </svg>
      );
    case 'forest':
      return (
        <svg viewBox="0 0 80 68" fill="none" className="h-14 w-16 sm:h-16 sm:w-20" aria-hidden="true">
          <path d="M24 54L12 36H36L24 54Z" fill="#2D6A4F" stroke="#1E1412" strokeWidth="2.5" />
          <path d="M56 54L44 36H68L56 54Z" fill="#2D6A4F" stroke="#1E1412" strokeWidth="2.5" />
          <path d="M40 12L23 44H57L40 12Z" fill="#40916C" stroke="#1E1412" strokeWidth="2.8" strokeLinejoin="round" />
          <rect x="36" y="44" width="8" height="16" fill="#6D4C41" stroke="#1E1412" strokeWidth="2.4" />
          <circle cx="40" cy="27" r="4" fill={tint} />
        </svg>
      );
    case 'workshop':
      return (
        <svg viewBox="0 0 80 68" fill="none" className="h-14 w-16 sm:h-16 sm:w-20" aria-hidden="true">
          <rect x="14" y="28" width="52" height="34" rx="4" fill="#FFF4E2" stroke="#1E1412" strokeWidth="2.8" />
          <path d="M14 28L28 14V28L42 14V28L56 14V28H66" fill={tint} stroke="#1E1412" strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="40" cy="45" r="8" fill="#F28C1B" stroke="#1E1412" strokeWidth="2.5" />
          <circle cx="40" cy="45" r="3" fill="#FFF4E2" />
        </svg>
      );
    case 'summit':
      return (
        <svg viewBox="0 0 80 68" fill="none" className="h-14 w-16 sm:h-16 sm:w-20" aria-hidden="true">
          <path d="M8 62L36 16L64 62H8Z" fill="#3A1B4A" stroke="#1E1412" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M36 62L52 28L72 62H36Z" fill="#D7192F" stroke="#1E1412" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M36 16V6M36 6L50 10L36 14" fill="#F28C1B" stroke="#1E1412" strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );
  }
}

export function Checkpoint({
  checkpoint,
  status,
  xPercent,
  yPercent,
}: CheckpointProps) {
  const isActive = status === 'active';
  const isCompleted = status === 'completed';

  return (
    <div
      data-testid={`checkpoint-${checkpoint.numberLabel}`}
      data-status={status}
      style={{
        left: `${xPercent}%`,
        top: `${yPercent}%`,
      }}
      className="absolute -translate-x-1/2 -translate-y-1/2 select-none"
    >
      {/* Active pulsing aura */}
      {isActive && (
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F28C1B]/25 blur-[1px] animate-pulse"
        />
      )}

      <div className="relative flex flex-col items-center">
        {/* Floating Brand Spark or completed checkmark above landmark */}
        <div className="-mb-1.5 flex h-8 items-center justify-center">
          {isActive ? (
            <BrandSpark state="available" size="md" />
          ) : isCompleted ? (
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#1E1412] bg-[#D7192F] text-[#FFF4E2] shadow-sm">
              <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
            </span>
          ) : (
            <BrandSpark state="locked" size="sm" />
          )}
        </div>

        {/* Landmark artwork */}
        <div
          className={`transition-transform duration-300 ${
            isActive ? 'scale-110' : isCompleted ? 'scale-100' : 'opacity-70 scale-95'
          }`}
        >
          <LandmarkIllustration
            landmark={checkpoint.landmark}
            active={isActive}
            completed={isCompleted}
          />
        </div>

        {/* Road milestone plaque */}
        <div
          className={`-mt-1 inline-flex items-center gap-1.5 rounded-full border-2 px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap shadow-sm ${
            isActive
              ? 'border-[#1E1412] bg-[#F28C1B] text-[#1E1412]'
              : isCompleted
                ? 'border-[#1E1412] bg-[#3A1B4A] text-[#FFF4E2]'
                : 'border-[#1E1412]/30 bg-[#FFF4E2]/90 text-[#57403B]'
          }`}
        >
          <span className="font-mono-label">{checkpoint.numberLabel}</span>
          <span className="hidden sm:inline">{checkpoint.title}</span>
        </div>
      </div>
    </div>
  );
}
