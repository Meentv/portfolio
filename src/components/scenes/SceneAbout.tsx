import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BRAND_ASSETS, PROFILE, SKILL_GROUPS } from '../../data/portfolioData';
import { ArchitecturalPortrait } from '../ui/ArchitecturalPortrait';

gsap.registerPlugin(ScrollTrigger);

interface SceneAboutProps {
  reducedMotion: boolean;
}

export const SceneAbout: React.FC<SceneAboutProps> = ({ reducedMotion }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const linesRef = useRef<(HTMLParagraphElement | null)[]>([]);
  const [bannerError, setBannerError] = useState(false);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      linesRef.current.forEach((line, idx) => {
        if (!line) return;
        gsap.fromTo(
          line,
          { opacity: 0.18, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            delay: idx * 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: line,
              start: 'top 85%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="scene-about"
      data-scene="5"
      className="relative py-24 sm:py-36 px-4 sm:px-8"
    >
      <div className="mx-auto w-full max-w-7xl relative z-10 space-y-20">
        {/* Scene header */}
        <div className="space-y-4">
          <div className="font-mono-tech text-xs tracking-[0.22em] text-[#A7DDE1] uppercase">
            05 · The Person Behind The Work
          </div>
          <h2 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#E8E7E2]">
            ALAMEEN AHMED.
          </h2>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-editorial italic text-2xl sm:text-3xl text-[#A7DDE1]">
            {PROFILE.roleLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </div>
        </div>

        {/* Portrait Centerpiece + Authentic Biography */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-5 flex justify-center lg:justify-start">
            <ArchitecturalPortrait variant="about" reducedMotion={reducedMotion} />
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-5">
              {PROFILE.bioParagraphs.map((paragraph, idx) => (
                <p
                  key={paragraph}
                  ref={(el) => {
                    linesRef.current[idx] = el;
                  }}
                  className="text-base sm:text-xl leading-relaxed text-[#E8E7E2]/88"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Interests presented as clean typographic taxonomy */}
            <div className="pt-4 border-t border-white/10 space-y-3">
              <div className="font-mono-tech text-xs tracking-[0.2em] uppercase text-[#9D9DA6]">
                Areas of Focus
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[#E8E7E2]">
                {PROFILE.interests.map((interest, idx) => (
                  <React.Fragment key={interest}>
                    <span>{interest}</span>
                    {idx < PROFILE.interests.length - 1 && (
                      <span className="text-[#7770E8]" aria-hidden="true">
                        ·
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Original MEENDEV identity card */}
            {!bannerError && (
              <div className="brushed-panel rounded-xl overflow-hidden">
                <div className="aspect-[21/9] w-full overflow-hidden bg-[#090A0F]">
                  <img
                    src={BRAND_ASSETS.meendevBanner}
                    alt="Original MEENDEV brand identity: Develop, Design, Deploy"
                    referrerPolicy="no-referrer"
                    onError={() => setBannerError(true)}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="px-5 py-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#9D9DA6]">
                  <span>MEENDEV Brand Identity</span>
                  <span className="font-mono-tech">Al-Hikmah University · Computer Science</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Technical System: Skills without bars or fake proficiency percentages */}
        <div className="pt-8 border-t border-white/10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="font-mono-tech text-xs tracking-[0.22em] text-[#A7DDE1] uppercase">
                Technical System
              </div>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#E8E7E2]">
                Tools &amp; Technologies
              </h3>
            </div>
            <span className="font-mono-tech text-xs text-[#9D9DA6]">
              Frontend · Tools · Backend and Services
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SKILL_GROUPS.map((group, gIdx) => (
              <div key={group.group} className="smoked-surface rounded-xl p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h4 className="font-display text-base font-bold tracking-wide text-[#E8E7E2]">
                    {group.group}
                  </h4>
                  <span className="font-mono-tech text-xs text-[#7770E8]">0{gIdx + 1}</span>
                </div>

                <ul className="space-y-2.5">
                  {group.items.map((tech) => (
                    <li
                      key={tech}
                      className="flex items-center justify-between text-sm text-[#E8E7E2]/88 py-1 border-b border-white/5 last:border-b-0"
                    >
                      <span>{tech}</span>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#A7DDE1]/70" />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
