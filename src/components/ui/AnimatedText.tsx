import React, { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';

interface AnimatedCharProps {
  char: string;
  progress: MotionValue<number>;
  range: [number, number];
}

const AnimatedChar: React.FC<AnimatedCharProps> = ({ char, progress, range }) => {
  const opacity = useTransform(progress, range, [0.22, 1]);
  return (
    <span className="relative inline-block">
      <span className="opacity-20" aria-hidden="true">
        {char === ' ' ? '\u00A0' : char}
      </span>
      <motion.span
        style={{ opacity }}
        className="absolute left-0 top-0"
      >
        {char === ' ' ? '\u00A0' : char}
      </motion.span>
    </span>
  );
};

interface AnimatedTextProps {
  text: string;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Character-by-character scroll-driven opacity reveal paragraph.
 */
export const AnimatedText: React.FC<AnimatedTextProps> = ({
  text,
  reducedMotion = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'end 0.35'],
  });

  if (reducedMotion) {
    return <p className={className}>{text}</p>;
  }

  const words = text.split(' ');
  const totalChars = text.length;
  let charIndex = 0;

  return (
    <p ref={containerRef} className={className}>
      {words.map((word, wIdx) => {
        const wordStart = charIndex;
        charIndex += word.length + (wIdx < words.length - 1 ? 1 : 0);
        return (
          <span key={`${wIdx}-${word}`} className="inline-block whitespace-nowrap">
            {word.split('').map((ch, cIdx) => {
              const globalIdx = wordStart + cIdx;
              const start = globalIdx / totalChars;
              const end = Math.min(1, start + 1 / totalChars);
              return (
                <AnimatedChar
                  key={`${globalIdx}-${ch}`}
                  char={ch}
                  progress={scrollYProgress}
                  range={[start, end]}
                />
              );
            })}
            {wIdx < words.length - 1 && <span>&nbsp;</span>}
          </span>
        );
      })}
    </p>
  );
};
