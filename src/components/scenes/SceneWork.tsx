import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { PROJECTS, type ProjectCaseStudy } from '../../data/portfolioData';

interface SceneWorkProps {
  reducedMotion: boolean;
  onSelectProject: (project: ProjectCaseStudy) => void;
  onFocusAccent: (hex: string) => void;
}

interface StickyProjectCardProps {
  project: ProjectCaseStudy;
  index: number;
  total: number;
  isFocused: boolean;
  reducedMotion: boolean;
  onSelectProject: (project: ProjectCaseStudy) => void;
  onFocusCard: (project: ProjectCaseStudy) => void;
}

const StickyProjectCard: React.FC<StickyProjectCardProps> = ({
  project,
  index,
  total,
  isFocused,
  reducedMotion,
  onSelectProject,
  onFocusCard,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end start'],
  });

  const targetScale = 1 - (total - 1 - index) * 0.025;
  const scale = useTransform(scrollYProgress, [0, 1], [1, reducedMotion ? 1 : targetScale]);

  const imgOne = project.galleryImages[0];
  const imgTwo = project.galleryImages[1];
  const imgThree = project.galleryImages[2] ?? project.galleryImages[0];

  return (
    <div
      id={`work-pod-${project.id}`}
      ref={wrapperRef}
      className="md:h-[82vh] md:min-h-[580px] flex items-start justify-center"
    >
      <motion.article
        style={{
          scale,
          top: `calc(5.25rem + ${index * 16}px)`,
          borderColor: isFocused ? `${project.accentColor}88` : 'rgba(232, 231, 226, 0.2)',
        }}
        onMouseEnter={() => onFocusCard(project)}
        onFocus={() => onFocusCard(project)}
        className="md:sticky w-full rounded-[28px] sm:rounded-[40px] border bg-[#0C0D14] p-5 sm:p-7 md:p-8 shadow-[0_28px_80px_rgba(0,0,0,0.75)] transition-colors"
      >
        {/* Top Metadata & Action Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div className="flex items-start sm:items-center gap-4 sm:gap-6">
            <span
              className="font-display text-4xl sm:text-6xl font-extrabold leading-none tabular-nums shrink-0"
              style={{ color: project.accentColor }}
            >
              {project.index}
            </span>
            <div className="space-y-1">
              <div className="font-mono-tech text-[11px] tracking-[0.16em] text-[#9D9DA6] uppercase">
                {project.category}
              </div>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3 className="font-display text-xl sm:text-3xl font-extrabold tracking-tight text-[#E8E7E2]">
                  {project.title}
                </h3>
                <span
                  className="font-editorial italic text-base sm:text-xl"
                  style={{ color: project.accentColor }}
                >
                  {project.subtitle}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectProject(project)}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#E8E7E2] text-[#090A0F] text-xs sm:text-sm font-semibold tracking-wide hover:bg-[#A7DDE1] transition-colors whitespace-nowrap"
            >
              <span>View Details</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>

            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full border border-white/25 text-xs sm:text-sm font-medium text-[#E8E7E2] hover:border-[#A7DDE1] hover:text-[#A7DDE1] transition-colors whitespace-nowrap"
              >
                <span>Live Project</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} GitHub repository`}
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full border border-white/20 text-[#E8E7E2] hover:border-[#7770E8] hover:text-[#A7DDE1] transition-colors"
              >
                <Github className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        {/* Asymmetrical Two-Column Exhibition Photography & Summary Grid */}
        <div className="pt-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          {/* Left 40% Column: Summary + Secondary Showcase Frame */}
          <div className="md:col-span-5 flex flex-col gap-4">
            <div className="rounded-[22px] sm:rounded-[28px] border border-white/10 bg-[#10121B] p-4 sm:p-5 flex flex-col justify-between gap-3 min-h-[140px]">
              <p className="text-xs sm:text-sm text-[#E8E7E2]/85 leading-relaxed">
                {project.shortSummary}
              </p>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono-tech text-[#A7DDE1]/90">
                {project.technologies.slice(0, 5).map((tech, tIdx) => (
                  <React.Fragment key={tech}>
                    <span>{tech}</span>
                    {tIdx < Math.min(project.technologies.length, 5) - 1 && (
                      <span className="text-[#9D9DA6]" aria-hidden="true">
                        ·
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {imgTwo ? (
              <button
                type="button"
                onClick={() => onSelectProject(project)}
                aria-label={`Inspect ${imgTwo.caption}`}
                className="group relative flex-1 min-h-[170px] sm:min-h-[210px] rounded-[22px] sm:rounded-[28px] overflow-hidden border border-white/10 bg-[#090A0F] text-left"
              >
                <img
                  src={imgTwo.src}
                  alt={imgTwo.alt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 px-4 py-2.5 bg-gradient-to-t from-[#090A0F]/95 to-transparent">
                  <span className="text-[11px] text-[#E8E7E2]/85 line-clamp-1">
                    {imgTwo.caption}
                  </span>
                </div>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSelectProject(project)}
                className="group relative flex-1 min-h-[170px] sm:min-h-[210px] rounded-[22px] sm:rounded-[28px] overflow-hidden border border-white/10 bg-[#090A0F] p-5 flex flex-col justify-between text-left hover:border-[#A7DDE1]/40 transition-colors"
              >
                <span className="font-mono-tech text-[11px] tracking-[0.18em] text-[#A7DDE1] uppercase">
                  Spatial Concept
                </span>
                <p className="text-sm text-[#E8E7E2]/85 leading-relaxed">
                  {project.concept}
                </p>
                <span className="font-mono-tech text-[11px] text-[#9D9DA6] group-hover:text-[#A7DDE1] transition-colors">
                  Explore solar system briefing →
                </span>
              </button>
            )}
          </div>

          {/* Right 60% Column: Tall Hero Showcase Frame */}
          <div className="md:col-span-7">
            <button
              type="button"
              onClick={() => onSelectProject(project)}
              aria-label={`Open ${project.title} full case study`}
              className="group relative block h-full w-full min-h-[250px] sm:min-h-[340px] md:min-h-[380px] rounded-[22px] sm:rounded-[30px] overflow-hidden border border-white/10 bg-[#090A0F] text-left"
            >
              <img
                src={imgThree.src !== imgOne.src && imgTwo ? imgThree.src : imgOne.src}
                alt={imgOne.alt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#090A0F]/80 via-transparent to-transparent"
              />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3">
                <span className="text-xs text-[#E8E7E2]/90 line-clamp-1">
                  {imgThree.src !== imgOne.src && imgTwo ? imgThree.caption : imgOne.caption}
                </span>
                <span className="font-mono-tech text-[11px] text-[#A7DDE1] uppercase shrink-0">
                  {project.index} / 05
                </span>
              </div>
            </button>
          </div>
        </div>
      </motion.article>
    </div>
  );
};

export const SceneWork: React.FC<SceneWorkProps> = ({
  reducedMotion,
  onSelectProject,
  onFocusAccent,
}) => {
  const [focusedId, setFocusedId] = useState<string>(PROJECTS[0].id);

  const handleFocusCard = (project: ProjectCaseStudy) => {
    setFocusedId(project.id);
    onFocusAccent(project.accentColor);
  };

  const handleJumpToPod = (project: ProjectCaseStudy) => {
    handleFocusCard(project);
    const el = document.getElementById(`work-pod-${project.id}`);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="scene-work"
      data-scene="4"
      className="relative z-20 -mt-10 sm:-mt-12 md:-mt-14 bg-[#090A0F] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] py-20 sm:py-28 px-4 sm:px-8 border-t border-white/10"
      onMouseLeave={() => onFocusAccent('#7770E8')}
    >
      <div className="mx-auto w-full max-w-7xl relative z-10 space-y-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8">
          <div className="space-y-3 max-w-2xl">
            <div className="font-mono-tech text-xs tracking-[0.22em] text-[#A7DDE1] uppercase">
              04 · Selected Work
            </div>
            <h2 className="hero-heading font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-balance">
              Five projects I built.
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#9D9DA6] max-w-md leading-relaxed">
            Each card stacks as you scroll, updates the 3D scene lighting, and opens into full
            screenshots and live previews.
          </p>
        </div>

        {/* Spatial Exhibition Index Switcher */}
        <div
          className="flex items-center gap-2 overflow-x-auto pb-2"
          role="navigation"
          aria-label="Jump to Exhibition Pod"
        >
          {PROJECTS.map((project) => {
            const isSelected = focusedId === project.id;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => handleJumpToPod(project)}
                onMouseEnter={() => onFocusAccent(project.accentColor)}
                className={`min-h-[44px] px-4 py-2 rounded-xl border text-left flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'smoked-surface border-white/30 text-[#E8E7E2]'
                    : 'bg-white/[0.02] border-white/10 text-[#9D9DA6] hover:text-[#E8E7E2] hover:border-white/25'
                }`}
              >
                <span
                  className="font-mono-tech text-xs font-bold"
                  style={{ color: project.accentColor }}
                >
                  {project.index}
                </span>
                <span className="font-display text-xs sm:text-sm font-semibold tracking-wide">
                  {project.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Sticky-Stacking Exhibition Vault for the 5 Verified Projects Only */}
        <div className="space-y-8 md:space-y-6 pb-8">
          {PROJECTS.map((project, idx) => (
            <StickyProjectCard
              key={project.id}
              project={project}
              index={idx}
              total={PROJECTS.length}
              isFocused={focusedId === project.id}
              reducedMotion={reducedMotion}
              onSelectProject={onSelectProject}
              onFocusCard={handleFocusCard}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
