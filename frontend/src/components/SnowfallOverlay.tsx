import React, { useMemo } from 'react';

export default function SnowfallOverlay({
  enabled = true,
  density = 36,
}: {
  enabled?: boolean;
  density?: number;
}) {
  const flakes = useMemo(() => {
    return Array.from({ length: density }).map((_, i) => {
      const left = ((i * 29 + 13) % 98) + 1;
      const size = 4 + ((i * 7) % 7);
      const duration = 9 + ((i * 11) % 10);
      const delay = -((i * 3.7) % 14);
      const opacity = 0.45 + ((i * 13) % 5) * 0.1;
      return { id: i, left, size, duration, delay, opacity };
    });
  }, [density]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="snowflake absolute -top-6 rounded-full bg-[#F8F7F1] shadow-[0_0_8px_rgba(248,247,241,0.85)]"
          style={{
            left: `${flake.left}%`,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
