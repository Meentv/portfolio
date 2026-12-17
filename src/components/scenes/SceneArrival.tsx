import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { PROFILE } from '../../data/portfolioData';
import { MeendevLogo } from '../ui/MeendevLogo';
import { ArchitecturalPortrait } from '../ui/ArchitecturalPortrait';

interface SceneArrivalProps {
  onNavigate: (targetId: string) => void;
  reducedMotion: boolean;
}

export const SceneArrival: React.FC<SceneArrivalProps> = ({
  onNavigate,
  reducedMotion,
}) => {
  return (
    <section
      id="scene-arrival"
      data-scene="1"
      className="relative min-h-screen flex flex-col justify-center pt-24 pb-16 px-4 sm:px-8 overflow-x-clip"
    >
      {/* Thin light beam sweep across the arrival horizon */}
      {!reducedMotion && (
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0.9 }}
          animate={{ scaleX: 1, opacity: 0.25 }}
          transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: 'left center' }}
          className="pointer-events-none absolute top-1/2 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#A7DDE1] to-[#7770E8]"
        />
      )}

      <div className="mx-auto w-full max-w-7xl relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left typographic anchor */}
          <div className="lg:col-span-7 space-y-7">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-4"
            >
              <MeendevLogo size="md" />
              <span className="h-4 w-px bg-white/15" aria-hidden="true" />
              <span className="font-mono-tech text-xs tracking-[0.22em] text-[#A7DDE1] uppercase">
                01 · The Arrival
              </span>
            </motion.div>

            <motion.h1
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] font-extrabold tracking-tight leading-[0.98] text-[#E8E7E2] text-balance"
            >
              {PROFILE.headline}
            </motion.h1>

            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-xl text-base sm:text-lg leading-relaxed text-[#E8E7E2]/80"
            >
              {PROFILE.introLead}
            </motion.p>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <button
                type="button"
                onClick={() => onNavigate('scene-work')}
                className="inline-flex items-center gap-2.5 min-h-[44px] px-6 py-3 rounded-lg bg-[#E8E7E2] text-[#090A0F] text-sm font-semibold tracking-wide hover:bg-[#A7DDE1] transition-colors whitespace-nowrap"
              >
                <span>Explore Selected Work</span>
                <ArrowDown className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('scene-about')}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-3 rounded-lg border border-white/15 bg-[#10121B]/85 text-[#E8E7E2] text-sm font-medium hover:border-[#7770E8] hover:text-[#A7DDE1] transition-colors whitespace-nowrap"
              >
                <span>Meet Alameen</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </motion.div>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.52 }}
              className="pt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono-tech tracking-[0.16em] text-[#9D9DA6] uppercase"
            >
              <span>Ideas Into Reality</span>
              <span aria-hidden="true">·</span>
              <span>Real-Time 3D Web</span>
              <span aria-hidden="true">·</span>
              <span>Scroll to enter the dimension</span>
            </motion.div>
          </div>

          {/* Right architectural portrait frame */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <ArchitecturalPortrait variant="hero" reducedMotion={reducedMotion} />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
