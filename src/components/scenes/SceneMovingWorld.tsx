import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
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
  const marqueeWrapRef = useRef<HTMLDivElement>(null);
  const [scrollOffset, setScrollOffset] = useState(0);

  // Interactive Live Showreel Theatre cycling through the 5 authentic MEENDEV projects
  const [reelIndex, setReelIndex] = useState(0);
  const [reelPlaying, setReelPlaying] = useState(!reducedMotion);
  const [reelProgress, setReelProgress] = useState(0);

  useEffect(() => {
    if (!reelPlaying || reducedMotion) return;
    const stepMs = 60;
    const durationMs = 4200;
    const timer = window.setInterval(() => {
      setReelProgress((prev) => {
        const next = prev + (stepMs / durationMs) * 100;
        if (next >= 100) {
          setReelIndex((idx) => (idx + 1) % PROJECTS.length);
          return 0;
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [reelPlaying, reducedMotion]);

  const activeReelProject = PROJECTS[reelIndex];

  const handleSelectChapter = (idx: number) => {
    setReelIndex((idx + PROJECTS.length) % PROJECTS.length);
    setReelProgress(0);
  };

  // Build two authentic marquee rows solely from real MEENDEV project imagery
  const { rowOne, rowTwo } = useMemo(() => {
    const items = PROJECTS.flatMap((project) =>
      project.galleryImages.map((img, gIdx) => ({
        key: `${project.id}-${gIdx}`,
        project,
        src: img.src,
        alt: img.alt,
      }))
    );
    const half = Math.ceil(items.length / 2);
    const r1 = items.slice(0, half);
    const r2 = items.slice(half);
    return {
      rowOne: [...r1, ...r1, ...r1],
      rowTwo: [...r2, ...r2, ...r2],
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !topLineRef.current || !bottomLineRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        topLineRef.current,
        { xPercent: -16 },
        {
          xPercent: 16,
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
        { xPercent: 16 },
        {
          xPercent: -16,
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

  // Passive scroll listener driving dual-track opposing visual marquee
  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;

    const handleScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        if (!marqueeWrapRef.current) return;
        const rect = marqueeWrapRef.current.getBoundingClientRect();
        const progressDist = window.innerHeight - rect.top;
        setScrollOffset(Math.max(0, progressDist * 0.24));
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="scene-moving"
      data-scene="2"
      className="relative min-h-[125vh] flex flex-col justify-between py-24 sm:py-32 overflow-x-clip"
    >
      {/* Top scene cue */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 relative z-10 flex flex-wrap items-center justify-between gap-4">
        <span className="font-mono-tech text-xs tracking-[0.22em] text-[#A7DDE1] uppercase">
          02 · Ideas In Motion
        </span>
        <span className="font-mono-tech text-xs tracking-[0.16em] text-[#9D9DA6] uppercase">
          5 Real Projects · Interactive Reel
        </span>
      </div>

      {/* Enormous opposing typography lines controlled by scroll */}
      <div className="py-10 sm:py-16 space-y-4 sm:space-y-6 select-none relative z-10 overflow-hidden px-4">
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

      {/* Interactive Motion Reel Screen: Live animated 16:9 showcase reel cycling through all 5 projects */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 pb-10 relative z-10">
        <div className="smoked-surface rounded-2xl overflow-hidden border border-white/15">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Widescreen Animated Reel Viewport */}
            <div className="lg:col-span-7 relative aspect-[16/9] lg:aspect-auto lg:min-h-[340px] bg-[#090A0F] overflow-hidden">
              <img
                key={activeReelProject.id}
                src={activeReelProject.heroImage}
                alt={activeReelProject.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-[4000ms] ease-out"
                style={{
                  transform:
                    reelPlaying && !reducedMotion
                      ? `scale(${1 + (reelProgress / 100) * 0.08})`
                      : 'scale(1.02)',
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#090A0F] via-[#090A0F]/20 to-transparent"
              />

              {/* Top Reel Controls Bar */}
              <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#090A0F]/85 border border-white/15 font-mono-tech text-[11px] tracking-[0.16em] text-[#E8E7E2] uppercase">
                  <span style={{ color: activeReelProject.accentColor }}>
                    PROJECT REEL {activeReelProject.index} / 05
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSelectChapter(reelIndex - 1)}
                    aria-label="Previous project in reel"
                    className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg bg-[#090A0F]/85 border border-white/15 text-[#E8E7E2] hover:border-[#A7DDE1] transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setReelPlaying((p) => !p)}
                    aria-label={reelPlaying ? 'Pause project reel' : 'Play project reel'}
                    className="min-h-[36px] px-3 inline-flex items-center gap-1.5 rounded-lg bg-[#E8E7E2] text-[#090A0F] text-xs font-semibold hover:bg-[#A7DDE1] transition-colors"
                  >
                    {reelPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Play</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectChapter(reelIndex + 1)}
                    aria-label="Next project in reel"
                    className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg bg-[#090A0F]/85 border border-white/15 text-[#E8E7E2] hover:border-[#A7DDE1] transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Bottom Reel Timeline Progress Bars */}
              <div className="absolute bottom-3 inset-x-4 grid grid-cols-5 gap-1.5">
                {PROJECTS.map((proj, idx) => {
                  const widthPct =
                    idx < reelIndex ? 100 : idx === reelIndex ? reelProgress : 0;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => handleSelectChapter(idx)}
                      aria-label={`Jump reel to ${proj.title}`}
                      className="h-1.5 rounded-full bg-white/20 overflow-hidden text-left"
                    >
                      <span
                        className="block h-full rounded-full transition-all duration-100"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: proj.accentColor,
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Clean Readable Briefing */}
            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 bg-[#10121B]">
              <div className="space-y-3">
                <div className="font-mono-tech text-xs tracking-[0.18em] text-[#9D9DA6] uppercase">
                  {activeReelProject.category}
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#E8E7E2]">
                  {activeReelProject.title}
                </h3>
                <p
                  className="font-editorial italic text-xl"
                  style={{ color: activeReelProject.accentColor }}
                >
                  {activeReelProject.subtitle}
                </p>
                <p className="text-sm sm:text-base text-[#E8E7E2]/82 leading-relaxed pt-1">
                  {activeReelProject.shortSummary}
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {activeReelProject.technologies.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-md border border-white/10 bg-[#090A0F]/80 font-mono-tech text-[11px] text-[#A7DDE1]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectProject(activeReelProject)}
                  className="w-full min-h-[44px] px-5 py-3 rounded-xl bg-[#E8E7E2] text-[#090A0F] text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#A7DDE1] transition-colors"
                >
                  <span>Open This Project</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dual-Track Scroll-Driven Showcase Marquee of Genuine MEENDEV Project Frames */}
      <div ref={marqueeWrapRef} className="relative z-10 py-4 space-y-3 overflow-hidden">
        {/* Row 1 sliding right */}
        <div
          className="flex gap-3 w-max will-change-transform"
          style={{
            transform: reducedMotion
              ? undefined
              : `translate3d(${scrollOffset - 220}px, 0, 0)`,
          }}
        >
          {rowOne.map((item, idx) => (
            <button
              key={`r1-${item.key}-${idx}`}
              type="button"
              onClick={() => onSelectProject(item.project)}
              aria-label={`Open ${item.project.title}`}
              className="group relative h-[150px] w-[240px] sm:h-[190px] sm:w-[310px] rounded-2xl overflow-hidden border border-white/10 bg-[#10121B] shrink-0 text-left hover:border-[#A7DDE1]/60 transition-colors"
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 px-3 py-2 bg-gradient-to-t from-[#090A0F]/95 to-transparent flex items-center justify-between">
                <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[#E8E7E2] uppercase truncate">
                  {item.project.index} · {item.project.title}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Row 2 sliding left */}
        <div
          className="flex gap-3 w-max will-change-transform"
          style={{
            transform: reducedMotion
              ? undefined
              : `translate3d(${-(scrollOffset - 120)}px, 0, 0)`,
          }}
        >
          {rowTwo.map((item, idx) => (
            <button
              key={`r2-${item.key}-${idx}`}
              type="button"
              onClick={() => onSelectProject(item.project)}
              aria-label={`Open ${item.project.title}`}
              className="group relative h-[150px] w-[240px] sm:h-[190px] sm:w-[310px] rounded-2xl overflow-hidden border border-white/10 bg-[#10121B] shrink-0 text-left hover:border-[#7770E8]/60 transition-colors"
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 px-3 py-2 bg-gradient-to-t from-[#090A0F]/95 to-transparent flex items-center justify-between">
                <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[#E8E7E2] uppercase truncate">
                  {item.project.index} · {item.project.title}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Quick project switcher linking the 3D strip to all 5 real projects */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 pt-6 relative z-10">
        <div className="smoked-surface rounded-xl p-5 sm:p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <p className="text-sm text-[#E8E7E2]/82 max-w-xl">
              These are five real products I built. Watch them move along the 3D ribbon behind the
              screen, or click any project below to read the story and see screenshots.
            </p>
            <span className="font-mono-tech text-xs text-[#9D9DA6] uppercase tracking-[0.16em]">
              Click any project to open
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
