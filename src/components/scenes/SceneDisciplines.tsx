import React from 'react';
import { motion } from 'framer-motion';

interface SceneDisciplinesProps {
  reducedMotion: boolean;
}

const DISCIPLINES = [
  {
    num: '01',
    title: 'Websites & Web Apps',
    desc: 'Fast, clean, and mobile-friendly websites built with React, TypeScript, and modern CSS.',
  },
  {
    num: '02',
    title: '3D & Smooth Motion',
    desc: 'Interactive 3D spaces, custom shaders, and scroll animations that make visiting feel alive.',
  },
  {
    num: '03',
    title: 'Complete Products',
    desc: 'Taking an idea from an early sketch to a tested, real-world web product anyone can use.',
  },
  {
    num: '04',
    title: 'Clear & Simple Design',
    desc: 'Readable layouts, clean typography, and calm spacing so every screen is easy to understand.',
  },
  {
    num: '05',
    title: 'Backend & Tools',
    desc: 'Connecting real databases, forms, and developer tools using Supabase, Firebase, Git, and GitHub.',
  },
];

export const SceneDisciplines: React.FC<SceneDisciplinesProps> = ({ reducedMotion }) => {
  return (
    <section
      aria-label="What I Build"
      className="relative z-20 bg-[#F4F1EA] text-[#090A0F] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 pt-20 sm:pt-28 pb-28 sm:pb-36"
    >
      <div className="mx-auto max-w-6xl">
        <div className="text-center space-y-3 mb-14 sm:mb-20">
          <div className="font-mono-tech text-xs tracking-[0.22em] text-[#090A0F]/60 uppercase">
            How Ideas Become Reality
          </div>
          <h2 className="font-display text-5xl sm:text-7xl md:text-8xl font-extrabold uppercase tracking-tight leading-none text-[#090A0F]">
            WHAT I BUILD
          </h2>
        </div>

        <div className="divide-y divide-[#090A0F]/15 border-t border-b border-[#090A0F]/15">
          {DISCIPLINES.map((item, idx) => (
            <motion.div
              key={item.num}
              initial={reducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.6, delay: idx * 0.06, ease: [0.25, 0.1, 0.25, 1] }}
              className="py-7 sm:py-10 flex flex-col md:flex-row md:items-center gap-4 md:gap-12"
            >
              <span className="font-display font-extrabold leading-none text-5xl sm:text-7xl md:text-8xl text-[#090A0F] tabular-nums shrink-0 md:w-40">
                {item.num}
              </span>
              <div className="space-y-2 max-w-2xl">
                <h3 className="font-display text-xl sm:text-2xl md:text-3xl font-bold uppercase tracking-tight text-[#090A0F]">
                  {item.title}
                </h3>
                <p className="text-sm sm:text-base md:text-lg leading-relaxed text-[#090A0F]/70">
                  {item.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
