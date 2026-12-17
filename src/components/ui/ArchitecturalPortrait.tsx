import React, { useRef, useState } from 'react';
import { BRAND_ASSETS, PROFILE } from '../../data/portfolioData';

interface ArchitecturalPortraitProps {
  variant?: 'hero' | 'about';
  reducedMotion?: boolean;
}

/**
 * Integrates Alameen Ahmed's actual studio portrait inside a smoked-glass
 * architectural frame with subtle pointer-driven 3D tilt parallax.
 */
export const ArchitecturalPortrait: React.FC<ArchitecturalPortraitProps> = ({
  variant = 'hero',
  reducedMotion = false,
}) => {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [imgError, setImgError] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -ny * 8,
      ry: nx * 10,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const aspectClass =
    variant === 'about'
      ? 'w-full max-w-[380px] aspect-[3/4]'
      : 'w-full max-w-[320px] lg:max-w-[360px] aspect-[3/4]';

  return (
    <div
      ref={frameRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative ${aspectClass} select-none`}
      style={{ perspective: '1000px' }}
    >
      {/* Offset architectural wireframe shadow plate */}
      <div
        aria-hidden="true"
        className="absolute -inset-3 rounded-2xl border border-[#7770E8]/25 pointer-events-none transition-transform duration-300 ease-out"
        style={{
          transform: reducedMotion
            ? undefined
            : `translate3d(${tilt.ry * -0.9}px, ${tilt.rx * 0.9}px, 0)`,
        }}
      />

      {/* Secondary ice hairline bracket */}
      <div
        aria-hidden="true"
        className="absolute top-3 -right-3 bottom-3 w-px bg-gradient-to-b from-transparent via-[#A7DDE1]/45 to-transparent pointer-events-none"
      />

      {/* Smoked glass architectural frame */}
      <div
        className="relative h-full w-full overflow-hidden rounded-xl border border-white/15 bg-[#10121B] shadow-[0_30px_70px_rgba(0,0,0,0.65)] transition-transform duration-200 ease-out"
        style={{
          transform: reducedMotion
            ? undefined
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Top architectural index strip */}
        <div className="absolute top-0 inset-x-0 z-20 flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#090A0F]/80">
          <span className="font-mono-tech text-[10px] tracking-[0.24em] text-[#A7DDE1] uppercase">
            ALAMEEN AHMED
          </span>
          <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#9D9DA6] uppercase">
            MEENDEV
          </span>
        </div>

        {!imgError ? (
          <img
            src={BRAND_ASSETS.portrait}
            alt={`${PROFILE.fullName}, developer and founder of MEENDEV`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#10121B] p-6 text-center">
            <span className="font-display text-2xl font-bold text-[#E8E7E2]">
              {PROFILE.fullName}
            </span>
            <span className="mt-2 font-mono-tech text-xs text-[#9D9DA6]">MEENDEV</span>
          </div>
        )}

        {/* Measured gradient scrim at bottom for legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#090A0F] via-[#090A0F]/65 to-transparent pointer-events-none"
        />

        <div className="absolute bottom-0 inset-x-0 z-20 flex items-center justify-between px-4 py-3">
          <span className="text-xs font-medium tracking-wide text-[#E8E7E2]">
            {variant === 'about' ? 'Al-Hikmah University · CS' : 'Ideas Into Reality'}
          </span>
          <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#7770E8]">
            {variant === 'about' ? '05 / PERSON' : '01 / ARRIVAL'}
          </span>
        </div>
      </div>
    </div>
  );
};
