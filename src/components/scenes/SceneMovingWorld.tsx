import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS, type ProjectCaseStudy } from '../../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

interface SceneMovingWorldProps {
  reducedMotion: boolean;
  onSelectProject: (project: ProjectCaseStudy) => void;
}

export const SceneMovingWorld: React.FC<SceneMovingWorldProps> = ({
  reducedMotion,
  onSelectProject,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const topLineRef = useRef<HTMLDivElement>(null);
  const bottomLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !topLineRef.current || !bottomLineRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        topLineRef.current,
        { xPercent: -14 },
        {
          xPercent: 14,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        bottomLineRef.current,
        { xPercent: 14 },
        {
          xPercent: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="scene-moving"
      data-scene="2"
      className="relative min-h-[115vh] flex flex-col justify-between py-24 sm:py-32 px-4 sm:px-8 overflow-hidden"
    >
      {/* Top scene cue */}
      <div className="mx-auto w-full max-w-7xl relative z-10 flex flex-wrap items-center justify-between gap-4">
        <span className="font-mono-tech text-xs tracking-[0.22em] text-[#A7DDE1] uppercase">
          02 · The World Starts Moving
        </span>
        <span className="font-mono-tech text-xs tracking-[0.16em] text-[#9D9DA6] uppercase">
          Scroll-Linked Ribbon · 5 Project Fragments
        </span>
      </div>

      {/* Enormous opposing typography lines controlled by scroll */}
      <div className="my-auto py-16 sm:py-24 space-y-4 sm:space-y-6 select-none relative z-10">
        <div
          ref={topLineRef}
          className="font-display text-[13vw] sm:text-[10.5vw] lg:text-[9.5vw] font-extrabold leading-[0.88] tracking-tight text-[#E8E7E2] whitespace-nowrap will-change-transform"
        >
          IDEAS INTO
        </div>
        <div
          ref={bottomLineRef}
          className="font-display text-[13vw] sm:text-[10.5vw] lg:text-[9.5vw] font-extrabold leading-[0.88] tracking-tight text-right whitespace-nowrap will-change-transform"
          style={{
            color: 'transparent',
            WebkitTextStroke: '1.5px rgba(167, 221, 225, 0.85)',
          }}
        >
          REALITY
        </div>
      </div>

      {/* Subtle stream manifest linking the 3D ribbon fragments to real work */}
      <div className="mx-auto w-full max-w-7xl relative z-10">
        <div className="smoked-surface rounded-xl p-5 sm:p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <p className="text-sm text-[#E8E7E2]/80 max-w-lg">
              As the world accelerates, fragments of five real products travel along the
              continuous ribbon behind and around the camera.
            </p>
            <span className="font-mono-tech text-xs text-[#9D9DA6] uppercase tracking-[0.16em]">
              Select any fragment to inspect
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {PROJECTS.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project)}
                className="group text-left p-3 rounded-lg border border-white/10 bg-[#090A0F]/80 hover:border-[#7770E8] transition-colors"
              >
                <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#9D9DA6]">
                  <span>{project.index}</span>
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: project.accentColor }}
                  />
                </div>
                <div className="mt-1.5 text-xs font-semibold tracking-wide text-[#E8E7E2] group-hover:text-[#A7DDE1] transition-colors truncate">
                  {project.title}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
