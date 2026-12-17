import React from 'react';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { PROJECTS, type ProjectCaseStudy } from '../../data/portfolioData';

interface SceneWorkProps {
  onSelectProject: (project: ProjectCaseStudy) => void;
}

export const SceneWork: React.FC<SceneWorkProps> = ({ onSelectProject }) => {
  return (
    <section
      id="scene-work"
      data-scene="4"
      className="relative py-24 sm:py-32 px-4 sm:px-8"
    >
      <div className="mx-auto w-full max-w-7xl relative z-10 space-y-14">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8">
          <div className="space-y-3 max-w-2xl">
            <div className="font-mono-tech text-xs tracking-[0.22em] text-[#A7DDE1] uppercase">
              04 · Selected Work
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#E8E7E2] text-balance">
              Five projects built from idea to shipped product.
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#9D9DA6] max-w-md leading-relaxed">
            Each work opens as its own case study with concept, design approach,
            implemented features, and live previews.
          </p>
        </div>

        {/* Five Verified Projects Only */}
        <div className="space-y-10">
          {PROJECTS.map((project, idx) => {
            const isReversed = idx % 2 === 1;
            return (
              <article
                key={project.id}
                className="smoked-surface rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch transition-colors hover:border-white/25"
              >
                {/* Media Column */}
                <div
                  className={`lg:col-span-6 relative bg-[#090A0F] min-h-[260px] sm:min-h-[340px] overflow-hidden ${
                    isReversed ? 'lg:order-2' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="group relative block h-full w-full text-left focus-visible:outline-none"
                    aria-label={`Open ${project.title} case study`}
                  >
                    <img
                      src={project.heroImage}
                      alt={`${project.title} visual preview`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#090A0F]/85 via-transparent to-[#090A0F]/20"
                    />
                    <div className="absolute top-4 left-4 flex items-center gap-2 font-mono-tech text-xs tracking-[0.2em] text-[#E8E7E2] bg-[#090A0F]/85 px-3 py-1.5 rounded-md border border-white/10">
                      <span style={{ color: project.accentColor }}>{project.index}</span>
                      <span aria-hidden="true">/</span>
                      <span>05</span>
                    </div>
                  </button>
                </div>

                {/* Editorial Case Study Summary Column */}
                <div
                  className={`lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-6 ${
                    isReversed ? 'lg:order-1' : ''
                  }`}
                >
                  <div className="space-y-4">
                    <div className="font-mono-tech text-xs tracking-[0.16em] text-[#9D9DA6] uppercase">
                      {project.category}
                    </div>

                    <div>
                      <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#E8E7E2]">
                        {project.title}
                      </h3>
                      <p
                        className="mt-1 font-editorial italic text-lg sm:text-xl"
                        style={{ color: project.accentColor }}
                      >
                        {project.subtitle}
                      </p>
                    </div>

                    <p className="text-sm sm:text-base text-[#E8E7E2]/80 leading-relaxed">
                      {project.shortSummary}
                    </p>

                    {/* Clean unboxed technology list */}
                    <div className="pt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono-tech text-[#A7DDE1]/90">
                      {project.technologies.map((tech, tIdx) => (
                        <React.Fragment key={tech}>
                          <span>{tech}</span>
                          {tIdx < project.technologies.length - 1 && (
                            <span className="text-[#9D9DA6]" aria-hidden="true">
                              ·
                            </span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  {/* Functional Actions */}
                  <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#E8E7E2] text-[#090A0F] text-sm font-semibold hover:bg-[#A7DDE1] transition-colors whitespace-nowrap"
                    >
                      <span>Open Case Study</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg border border-white/15 text-sm font-medium text-[#E8E7E2] hover:border-[#A7DDE1] hover:text-[#A7DDE1] transition-colors whitespace-nowrap"
                      >
                        <span>Live Website</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}

                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg border border-white/15 text-sm font-medium text-[#E8E7E2] hover:border-[#7770E8] hover:text-[#A7DDE1] transition-colors whitespace-nowrap"
                      >
                        <Github className="w-4 h-4" />
                        <span>GitHub</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
