interface BrandSparkProps {
  state?: 'locked' | 'available' | 'collected';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BrandSpark({
  state = 'available',
  size = 'md',
  className = '',
}: BrandSparkProps) {
  const dims =
    size === 'sm' ? 'h-5 w-5' : size === 'lg' ? 'h-12 w-12' : 'h-8 w-8';

  const opacity = state === 'locked' ? 'opacity-35' : 'opacity-100';
  const fillOuter = state === 'collected' ? '#D7192F' : '#F28C1B';
  const fillInner = state === 'collected' ? '#FFB3C4' : '#FFF4E2';

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={`${dims} ${opacity} ${state === 'available' ? 'animate-[float3d_2.6s_ease-in-out_infinite]' : ''} ${className}`}
    >
      {/* Warm outer halo when active */}
      {state === 'available' && (
        <circle cx="24" cy="24" r="20" fill="#F28C1B" opacity="0.22" />
      )}
      {state === 'collected' && (
        <circle cx="24" cy="24" r="19" fill="#D7192F" opacity="0.16" />
      )}
      {/* Four-point spark diamond */}
      <path
        d="M24 4L29.2 18.8L44 24L29.2 29.2L24 44L18.8 29.2L4 24L18.8 18.8L24 4Z"
        fill={fillOuter}
        stroke="#1E1412"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M24 13L26.8 21.2L35 24L26.8 26.8L24 35L21.2 26.8L13 24L21.2 21.2L24 13Z"
        fill={fillInner}
      />
      <circle cx="24" cy="24" r="3" fill="#1E1412" />
    </svg>
  );
}

export function BrandSparkBurst({ active }: { active: boolean }) {
  if (!active) return null;

  const angles = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <div
      data-testid="spark-burst"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center"
    >
      <div className="relative flex items-center justify-center">
        <div className="animate-[ping_0.55s_ease-out_1] h-24 w-24 rounded-full bg-[#F28C1B]/35" />
        <div className="absolute animate-[bounce_0.45s_ease-out_1]">
          <BrandSpark state="available" size="lg" />
        </div>
        {angles.map((deg) => (
          <span
            key={deg}
            style={{
              transform: `rotate(${deg}deg) translateY(-44px)`,
            }}
            className="absolute h-2.5 w-2.5 rounded-full bg-[#D7192F] shadow-sm transition-all duration-500 opacity-90"
          />
        ))}
      </div>
    </div>
  );
}
