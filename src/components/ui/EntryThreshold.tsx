import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
import { PROFILE } from '../../data/portfolioData';
import { MeendevLogo } from './MeendevLogo';

interface EntryThresholdProps {
  isOpen: boolean;
  reducedMotion: boolean;
  onEnter: (startTour: boolean) => void;
}

/**
 * Full-screen threshold screen displaying Alameen Ahmed's name clearly before entering
 * the 3D portfolio experience, with direct entry or auto-guided 3D Showreel Tour.
 */
export const EntryThreshold: React.FC<EntryThresholdProps> = ({
  isOpen,
  reducedMotion,
  onEnter,
}) => {
  const [exitingMode, setExitingMode] = useState<'none' | 'explore' | 'tour'>('none');

  const triggerEnter = (startTour: boolean) => {
    if (exitingMode !== 'none') return;
    setExitingMode(startTour ? 'tour' : 'explore');
    if (reducedMotion) {
      onEnter(startTour);
      return;
    }
    window.setTimeout(() => {
      onEnter(startTour);
    }, 420);
  };

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        triggerEnter(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="entry-owner-name"
          initial={{ opacity: 1 }}
          animate={
            exitingMode !== 'none'
              ? { opacity: 0, scale: reducedMotion ? 1 : 1.03 }
              : { opacity: 1, scale: 1 }
          }
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#090A0F]/[0.96] px-5 sm:px-10 py-8 overflow-y-auto"
        >
          {/* Architectural ambient radial depth without backdrop-filter */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 architectural-grid-bg opacity-65"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 44%, rgba(119, 112, 232, 0.16) 0%, rgba(167, 221, 225, 0.06) 28%, rgba(9, 10, 15, 0.92) 70%)',
            }}
          />

          {/* Top Bar: Identity Stamp */}
          <div className="relative z-10 mx-auto w-full max-w-6xl flex items-center justify-between gap-4">
            <MeendevLogo size="sm" />
            <span className="font-mono-tech text-[11px] tracking-[0.22em] text-[#A7DDE1] uppercase">
              3D Portfolio Experience
            </span>
          </div>

          {/* Centerpiece: Clear Name Shown Before Entering */}
          <div className="relative z-10 mx-auto w-full max-w-4xl my-auto py-12 text-center space-y-8">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-white/15 bg-[#10121B]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#A7DDE1]" />
              <span className="font-mono-tech text-xs tracking-[0.2em] text-[#E8E7E2] uppercase">
                Welcome to the portfolio of
              </span>
            </motion.div>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08 }}
              className="space-y-4"
            >
              <h1
                id="entry-owner-name"
                className="hero-heading font-display text-5xl sm:text-7xl lg:text-[5.75rem] font-extrabold tracking-tight leading-[0.94] uppercase"
              >
                {PROFILE.fullName}
              </h1>
              <p className="font-editorial italic text-2xl sm:text-3xl text-[#A7DDE1]">
                Known as {PROFILE.brand} · Turning Ideas Into Reality
              </p>
            </motion.div>

            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16 }}
              className="mx-auto max-w-xl text-base sm:text-lg leading-relaxed text-[#E8E7E2]/82"
            >
              Step inside an interactive 3D space to see five real websites and web apps I built,
              watch the 3D tour, or explore every project up close.
            </motion.p>

            {/* Primary Entry Buttons */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24 }}
              className="pt-2 flex flex-wrap items-center justify-center gap-4"
            >
              <button
                type="button"
                onClick={() => triggerEnter(false)}
                className="inline-flex items-center gap-3 min-h-[50px] px-7 py-3.5 rounded-xl bg-[#E8E7E2] text-[#090A0F] text-sm sm:text-base font-bold tracking-wide hover:bg-[#A7DDE1] transition-colors whitespace-nowrap"
              >
                <span>Enter Portfolio</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => triggerEnter(true)}
                className="inline-flex items-center gap-2.5 min-h-[50px] px-6 py-3.5 rounded-xl border border-[#7770E8] bg-[#7770E8]/20 text-[#E8E7E2] text-sm sm:text-base font-semibold hover:bg-[#7770E8]/35 hover:border-[#A7DDE1] transition-colors whitespace-nowrap"
              >
                <Play className="w-4 h-4 text-[#A7DDE1] fill-[#A7DDE1]" />
                <span>Watch 3D Showreel</span>
              </button>
            </motion.div>
          </div>

          {/* Bottom Clean Guide */}
          <div className="relative z-10 mx-auto w-full max-w-6xl flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 text-xs font-mono-tech tracking-[0.16em] text-[#9D9DA6] uppercase">
            <span>5 Real Projects · Interactive 3D Space</span>
            <span>Press Enter or choose a mode above</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
