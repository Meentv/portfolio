import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  BRAND_ASSETS,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  type ProjectCaseStudy,
} from '../../data/portfolioData';
import { ArchitecturalPortrait } from '../ui/ArchitecturalPortrait';
import { AnimatedText } from '../ui/AnimatedText';
import { Magnet } from '../ui/Magnet';

interface SceneAboutProps {
  reducedMotion: boolean;
  onSelectProject: (project: ProjectCaseStudy) => void;
}

const TECH_MATCH_MAP: Record<string, string[]> = {
  HTML: ['HTML', 'HTML5'],
  CSS: ['CSS', 'CSS3', 'CSS Design Tokens'],
  JavaScript: ['JavaScript'],
  React: ['React', 'React 18', 'React 19'],
  TypeScript: ['TypeScript'],
  'Tailwind CSS': ['Tailwind CSS'],
};

export const SceneAbout: React.FC<SceneAboutProps> = ({ reducedMotion, onSelectProject }) => {
  const [bannerError, setBannerError] = useState(false);
  const [selectedTech, setSelectedTech] = useState<string>('React');

  const matchingProjects = useMemo(() => {
    const matchTokens = TECH_MATCH_MAP[selectedTech] ?? [selectedTech];
    return PROJECTS.filter((proj) =>
      proj.technologies.some((t) => matchTokens.includes(t))
    );
  }, [selectedTech]);

  return (
    <section
      id="scene-about"
      data-scene="5"
      className="relative py-24 sm:py-36 px-4 sm:px-8"
    >
      <div className="mx-auto w-full max-w-7xl relative z-10 space-y-20">
        {/* Scene header */}
        <div className="space-y-4">
          <div className="font-mono-tech text-xs tracking-[0.22em] text-[#A7DDE1] uppercase">
            05 · About Me
          </div>
          <h2 className="hero-heading font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight">
            ALAMEEN AHMED.
          </h2>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-editorial italic text-2xl sm:text-3xl text-[#A7DDE1]">
            {PROFILE.roleLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </div>
        </div>

        {/* Portrait Centerpiece + Character-by-Character Scroll-Revealed Biography */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-5 flex justify-center lg:justify-start">
            <Magnet padding={100} strength={7} disabled={reducedMotion}>
              <ArchitecturalPortrait variant="about" reducedMotion={reducedMotion} />
            </Magnet>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-5">
              <AnimatedText
                text={PROFILE.bioParagraphs[0]}
                reducedMotion={reducedMotion}
                className="text-xl sm:text-2xl lg:text-[1.65rem] font-medium leading-relaxed text-[#E8E7E2]"
              />
              {PROFILE.bioParagraphs.slice(1).map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-base sm:text-lg leading-relaxed text-[#E8E7E2]/78"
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

        {/* Interactive Technical System: Skills without bars or fake proficiency percentages */}
        <div className="pt-8 border-t border-white/10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="font-mono-tech text-xs tracking-[0.22em] text-[#A7DDE1] uppercase">
                My Stack
              </div>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#E8E7E2]">
                Skills &amp; Tools
              </h3>
            </div>
            <span className="font-mono-tech text-xs text-[#9D9DA6]">
              Click any tool below to see which projects use it
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SKILL_GROUPS.map((group, gIdx) => (
              <div key={group.group} className="smoked-surface rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h4 className="font-display text-base font-bold tracking-wide text-[#E8E7E2]">
                    {group.group}
                  </h4>
                  <span className="font-mono-tech text-xs text-[#7770E8]">0{gIdx + 1}</span>
                </div>

                <ul className="space-y-1.5">
                  {group.items.map((tech) => {
                    const isActive = selectedTech === tech;
                    return (
                      <li key={tech}>
                        <button
                          type="button"
                          onClick={() => setSelectedTech(tech)}
                          className={`w-full min-h-[40px] px-3 rounded-lg flex items-center justify-between text-sm transition-colors ${
                            isActive
                              ? 'bg-[#7770E8]/20 text-[#A7DDE1] border border-[#7770E8]/50'
                              : 'text-[#E8E7E2]/88 hover:bg-white/5 border border-transparent'
                          }`}
                        >
                          <span>{tech}</span>
                          <span className="font-mono-tech text-[11px] text-[#9D9DA6]">
                            {isActive ? 'SELECTED' : 'VIEW'}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          {/* Real Cross-Reference Strip */}
          <div className="brushed-panel rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="font-mono-tech text-[11px] tracking-[0.18em] uppercase text-[#A7DDE1]">
                Projects Using · {selectedTech}
              </div>
              <p className="text-sm text-[#9D9DA6]">
                {matchingProjects.length > 0
                  ? `Used in ${matchingProjects.length} showcased ${
                      matchingProjects.length === 1 ? 'project' : 'projects'
                    }:`
                  : 'Part of Alameen Ahmed’s daily workflow and backend setup.'}
              </p>
            </div>

            {matchingProjects.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {matchingProjects.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => onSelectProject(proj)}
                    className="min-h-[40px] px-3.5 py-2 rounded-lg border border-white/15 bg-[#090A0F]/80 text-xs font-semibold text-[#E8E7E2] hover:border-[#A7DDE1] hover:text-[#A7DDE1] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <span style={{ color: proj.accentColor }}>{proj.index}</span>
                    <span>{proj.title}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
