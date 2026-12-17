import React from 'react';

interface MeendevLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubline?: boolean;
}

/**
 * Preserves the exact MEENDEV brand typography from the supplied identity banner:
 * bold uppercase geometric "MEEN" in soft white paired with "DEV" in vivid royal blue.
 */
export const MeendevLogo: React.FC<MeendevLogoProps> = ({
  size = 'md',
  showSubline = false,
}) => {
  const sizeClass =
    size === 'sm'
      ? 'text-base tracking-[0.14em]'
      : size === 'lg'
        ? 'text-3xl sm:text-4xl tracking-[0.16em]'
        : 'text-lg sm:text-xl tracking-[0.15em]';

  return (
    <span className="inline-flex flex-col select-none">
      <span className={`font-display font-extrabold leading-none ${sizeClass}`}>
        <span className="text-[#E8E7E2]">MEEN</span>
        <span className="text-[#0B57FF]">DEV</span>
      </span>
      {showSubline && (
        <span className="mt-1.5 font-mono-tech text-[10px] tracking-[0.34em] text-[#9D9DA6] uppercase">
          DEVELOP · DESIGN · DEPLOY
        </span>
      )}
    </span>
  );
};
