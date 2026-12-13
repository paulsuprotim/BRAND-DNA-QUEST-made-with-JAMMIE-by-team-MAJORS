import { useMemo } from 'react';
import { QUEST_CHECKPOINTS } from '../data/brandDna';
import { Checkpoint } from './Checkpoint';
import { PlayerCharacter } from './PlayerCharacter';

interface RoadMapProps {
  activeCheckpointIndex: number; // 0..9
  completedCount: number; // 0..10
  isWalking: boolean;
  isCelebrating?: boolean;
}

// 10 scenic coordinates along a wide panoramic virtual road (width 2400 x height 360)
const ROAD_NODES: Array<{ xPercent: number; yPercent: number }> = [
  { xPercent: 6, yPercent: 62 },
  { xPercent: 16, yPercent: 46 },
  { xPercent: 26, yPercent: 64 },
  { xPercent: 36, yPercent: 48 },
  { xPercent: 46, yPercent: 63 },
  { xPercent: 56, yPercent: 45 },
  { xPercent: 66, yPercent: 62 },
  { xPercent: 76, yPercent: 47 },
  { xPercent: 86, yPercent: 60 },
  { xPercent: 94.5, yPercent: 41 },
];

export function RoadMap({
  activeCheckpointIndex,
  completedCount,
  isWalking,
  isCelebrating = false,
}: RoadMapProps) {
  const safeIndex = Math.max(0, Math.min(QUEST_CHECKPOINTS.length - 1, activeCheckpointIndex));
  const playerNode = ROAD_NODES[safeIndex];

  // Camera pan smoothly shifts the panoramic 2400px-wide road world
  // so the active checkpoint and upcoming road remain framed cleanly.
  const panPercent = useMemo(() => {
    // At index 0 -> 0%, at index 9 -> -58% (on mobile ~ -72%, handled cleanly with clamp)
    const progress = safeIndex / (ROAD_NODES.length - 1);
    return -(progress * 56);
  }, [safeIndex]);

  const svgPathD = useMemo(() => {
    const pts = ROAD_NODES.map((n) => ({
      x: (n.xPercent / 100) * 2400,
      y: (n.yPercent / 100) * 320 + 28,
    }));
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const curr = pts[i];
      const next = pts[i + 1];
      const midX = (curr.x + next.x) / 2;
      d += ` C ${midX} ${curr.y}, ${midX} ${next.y}, ${next.x} ${next.y}`;
    }
    return d;
  }, []);

  return (
    <section
      aria-label="Brand DNA Quest virtual adventure road"
      data-testid="adventure-roadmap"
      className="relative w-full overflow-hidden rounded-3xl border-2 border-[#1E1412]/15 bg-gradient-to-b from-[#FFEBC9] via-[#FFF4E2] to-[#E6F1D8] shadow-lg"
    >
      {/* Fixed sunlit sky & drifting clouds */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Warm sun glow top-right */}
        <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-[#F28C1B]/25" />
        <div className="absolute -right-2 -top-4 h-24 w-24 rounded-full bg-[#F28C1B]/35" />

        {/* Soft drifting clouds */}
        <svg
          viewBox="0 0 120 44"
          className="absolute left-[8%] top-3 h-8 w-24 text-[#FFFCF7] opacity-85 animate-[cloud-drift_22s_linear_infinite]"
        >
          <path
            d="M24 36H98C105 36 110 31 110 25C110 19 105 14 98 14C96 7 88 3 80 5C74 1 62 1 56 8C47 6 38 11 36 19C28 19 22 25 22 32C22 34 23 36 24 36Z"
            fill="currentColor"
          />
        </svg>
        <svg
          viewBox="0 0 120 44"
          className="absolute left-[58%] top-5 h-7 w-20 text-[#FFFCF7] opacity-75 animate-[cloud-drift_28s_linear_infinite]"
        >
          <path
            d="M24 36H98C105 36 110 31 110 25C110 19 105 14 98 14C96 7 88 3 80 5C74 1 62 1 56 8C47 6 38 11 36 19C28 19 22 25 22 32C22 34 23 36 24 36Z"
            fill="currentColor"
          />
        </svg>
      </div>

      {/* Scenic panning road container */}
      <div className="relative h-[220px] sm:h-[270px] w-full overflow-hidden">
        <div
          style={{
            transform: `translate3d(${panPercent}%, 0, 0)`,
          }}
          className="relative h-full w-[240%] sm:w-[195%] lg:w-[175%] transition-transform duration-700 ease-out"
        >
          {/* Varying environmental zones along the 10-checkpoint journey */}
          <svg
            viewBox="0 0 2400 320"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full"
          >
            {/* Rolling distant hills */}
            <path
              d="M0 155 Q240 95 480 140 T960 135 T1440 125 T1920 138 T2400 110 L2400 320 L0 320 Z"
              fill="#D5E8C3"
            />
            {/* Midground meadow / valley */}
            <path
              d="M0 195 Q320 165 640 190 T1280 178 T1920 192 T2400 155 L2400 320 L0 320 Z"
              fill="#BFE0AA"
            />
            {/* River crossing beneath Future Bridge (x ~ 860) */}
            <path
              d="M780 175 C840 215 900 245 840 320 L940 320 C990 240 930 210 865 170 Z"
              fill="#7FC4D8"
              opacity="0.72"
            />
            {/* Scenic roadside trees, flower beds & mountain peaks */}
            <g opacity="0.85">
              {/* Trees near Gateway & Village */}
              <circle cx="90" cy="145" r="22" fill="#40916C" />
              <circle cx="290" cy="135" r="20" fill="#52B788" />
              {/* Promise Garden blooms */}
              <circle cx="1050" cy="255" r="8" fill="#FFB3C4" />
              <circle cx="1140" cy="240" r="7" fill="#F28C1B" />
              <circle cx="1210" cy="260" r="8" fill="#D7192F" />
              {/* Discovery Forest pines */}
              <polygon points="1750,115 1725,175 1775,175" fill="#2D6A4F" />
              <polygon points="1890,108 1862,174 1918,174" fill="#1B4332" />
              <polygon points="1965,124 1942,178 1988,178" fill="#2D6A4F" />
              {/* Summit peaks */}
              <polygon points="2180,175 2270,58 2365,175" fill="#3A1B4A" opacity="0.28" />
            </g>

            {/* Road shadow border */}
            <path
              d={svgPathD}
              fill="none"
              stroke="#1E1412"
              strokeOpacity="0.18"
              strokeWidth="44"
              strokeLinecap="round"
            />
            {/* Sandstone main road */}
            <path
              d={svgPathD}
              fill="none"
              stroke="#F3D9B1"
              strokeWidth="36"
              strokeLinecap="round"
            />
            {/* Warm center dashes */}
            <path
              d={svgPathD}
              fill="none"
              stroke="#D7192F"
              strokeOpacity="0.45"
              strokeWidth="4"
              strokeDasharray="16 18"
              strokeLinecap="round"
            />
          </svg>

          {/* 10 Named Checkpoints */}
          {QUEST_CHECKPOINTS.map((cp, idx) => {
            const node = ROAD_NODES[idx];
            const status =
              idx < completedCount
                ? 'completed'
                : idx === safeIndex
                  ? 'active'
                  : 'locked';
            return (
              <Checkpoint
                key={cp.id}
                checkpoint={cp}
                status={status}
                xPercent={node.xPercent}
                yPercent={node.yPercent}
              />
            );
          })}

          {/* Original Adventurer Character moving smoothly between checkpoints */}
          <div
            style={{
              left: `${playerNode.xPercent}%`,
              top: `${playerNode.yPercent}%`,
            }}
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-[74%] transition-all duration-700 ease-out"
          >
            <PlayerCharacter
              motionState={
                isCelebrating ? 'celebrating' : isWalking ? 'walking' : 'idle'
              }
              size="md"
            />
          </div>
        </div>
      </div>

      {/* Compact 10-node progress strip along bottom of map */}
      <div
        aria-label="Checkpoint trail overview"
        className="flex items-center justify-between gap-1 border-t border-[#1E1412]/10 bg-[#FFFCF7]/85 px-4 py-2"
      >
        <span className="font-mono-label text-[10px] font-medium uppercase text-[#57403B]">
          01 Gateway
        </span>
        <div className="flex flex-1 items-center justify-center gap-1.5 sm:gap-2 px-2">
          {QUEST_CHECKPOINTS.map((cp, idx) => {
            const done = idx < completedCount;
            const current = idx === safeIndex && !done;
            return (
              <span
                key={cp.id}
                title={`${cp.numberLabel} — ${cp.title}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  current
                    ? 'w-6 bg-[#D7192F]'
                    : done
                      ? 'w-3 bg-[#F28C1B]'
                      : 'w-2 bg-[#1E1412]/15'
                }`}
              />
            );
          })}
        </div>
        <span className="font-mono-label text-[10px] font-medium uppercase text-[#57403B]">
          10 Summit
        </span>
      </div>
    </section>
  );
}
