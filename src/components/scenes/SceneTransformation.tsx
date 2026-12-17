import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, Eye } from 'lucide-react';
import { PROJECTS, type ProjectCaseStudy } from '../../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

interface SceneTransformationProps {
  reducedMotion: boolean;
  canUse3D: boolean;
  onSelectProject: (project: ProjectCaseStudy) => void;
  onToggleFreeOrbit: () => void;
  onFocusAccent: (hex: string) => void;
}

export const SceneTransformation: React.FC<SceneTransformationProps> = ({
  reducedMotion,
  canUse3D,
  onSelectProject,
  onToggleFreeOrbit,
  onFocusAccent,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      cardsRef.current.forEach((card, idx) => {
        if (!card) return;
        const offsetX = (idx - 2) * 32;
        const offsetY = 48 + Math.abs(idx - 2) * 18;
        const rot = (idx - 2) * 4;

        gsap.fromTo(
          card,
          { x: offsetX, y: offsetY, rotate: rot, opacity: 0.35, scale: 0.92 },
          {
            x: 0,
            y: 0,
            rotate: 0,
            opacity: 1,
            scale: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 78%',
              end: 'center center',
              scrub: true,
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
      id="scene-transformation"
      data-scene="3"
      className="relative min-h-screen flex flex-col justify-center py-24 sm:py-32 px-4 sm:px-8"
    >
      <div className="mx-auto w-full max-w-7xl relative z-10 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-4">
            <div className="font-mono-tech text-xs tracking-[0.22em] text-[#A7DDE1] uppercase">
              03 · Step Inside
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#E8E7E2] text-balance">
              Explore my projects in real-time 3D.
            </h2>
            <p className="text-base sm:text-lg text-[#E8E7E2]/78 leading-relaxed">
              Watch all five projects settle onto their 3D pedestals in front of you. You can
              open any project below or spin around the 3D room yourself.
            </p>
          </div>

          {canUse3D && (
            <button
              type="button"
              onClick={onToggleFreeOrbit}
              className="self-start lg:self-end inline-flex items-center gap-2.5 min-h-[44px] px-5 py-2.5 rounded-xl smoked-surface border border-[#A7DDE1]/40 text-xs font-mono-tech tracking-[0.14em] uppercase text-[#A7DDE1] hover:bg-[#A7DDE1] hover:text-[#090A0F] transition-colors whitespace-nowrap"
            >
              <Eye className="w-4 h-4" />
              <span>Explore in 3D</span>
            </button>
          )}
        </div>

        {/* Assembling architectural gallery alignment */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {PROJECTS.map((project, idx) => (
            <button
              key={project.id}
              ref={(el) => {
                cardsRef.current[idx] = el;
              }}
              type="button"
              onClick={() => onSelectProject(project)}
              onMouseEnter={() => onFocusAccent(project.accentColor)}
              onMouseLeave={() => onFocusAccent('#7770E8')}
              onFocus={() => onFocusAccent(project.accentColor)}
              onBlur={() => onFocusAccent('#7770E8')}
              className="group smoked-surface rounded-xl overflow-hidden text-left flex flex-col transition-colors hover:border-[#A7DDE1]/50 focus-visible:border-[#A7DDE1]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#090A0F]">
                <img
                  src={project.heroImage}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#090A0F] via-transparent to-transparent opacity-80"
                />
                <span className="absolute top-3 left-3 font-mono-tech text-[11px] tracking-[0.18em] text-[#E8E7E2] bg-[#090A0F]/85 px-2 py-0.5 rounded">
                  {project.index}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-display text-sm font-bold tracking-wide text-[#E8E7E2] group-hover:text-[#A7DDE1] transition-colors">
                    {project.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#9D9DA6] line-clamp-2">
                    {project.subtitle}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#A7DDE1]">
                  <span>View Project</span>
                  <ArrowDownRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
