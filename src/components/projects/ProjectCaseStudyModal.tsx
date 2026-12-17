import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ExternalLink,
  Github,
  ArrowLeft,
  ArrowRight,
  Layers,
  Eye,
} from 'lucide-react';
import type { ProjectCaseStudy } from '../../data/portfolioData';
import {
  ChessInteractivePreview,
  CosmosInteractivePreview,
  LiveWebsitePreview,
} from './InteractivePreviews';

interface ProjectCaseStudyModalProps {
  project: ProjectCaseStudy | null;
  allProjects: ProjectCaseStudy[];
  onClose: () => void;
  onSwitchProject: (project: ProjectCaseStudy) => void;
}

export const ProjectCaseStudyModal: React.FC<ProjectCaseStudyModalProps> = ({
  project,
  allProjects,
  onClose,
  onSwitchProject,
}) => {
  const [activeTab, setActiveTab] = useState<'screenshots' | 'interactive'>('screenshots');
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);

  useEffect(() => {
    setActiveTab('screenshots');
    setSelectedImageIdx(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [project, onClose]);

  if (!project) return null;

  const currentIdx = allProjects.findIndex((p) => p.id === project.id);
  const prevProject = allProjects[(currentIdx - 1 + allProjects.length) % allProjects.length];
  const nextProject = allProjects[(currentIdx + 1) % allProjects.length];
  const activeImage = project.galleryImages[selectedImageIdx] || project.galleryImages[0];

  return (
    <AnimatePresence>
      <motion.div
        key={project.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="fixed inset-0 z-50 overflow-y-auto bg-[#090A0F]/95 px-4 sm:px-8 py-6 sm:py-10"
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-study-title"
      >
        <div className="mx-auto max-w-6xl">
          {/* Top environment bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
            <div className="flex items-center gap-3 font-mono-tech text-xs tracking-[0.2em] uppercase">
              <span style={{ color: project.accentColor }}>CASE STUDY {project.index}</span>
              <span className="text-white/25" aria-hidden="true">/</span>
              <span className="text-[#9D9DA6]">{project.category}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-white/15 bg-[#10121B] text-xs font-medium tracking-wider uppercase text-[#E8E7E2] hover:border-[#A7DDE1] transition-colors"
              aria-label="Close case study"
            >
              <span>Close</span>
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Editorial Title Header */}
          <div className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-3">
              <h2
                id="case-study-title"
                className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#E8E7E2] text-balance"
              >
                {project.title}
              </h2>
              <p
                className="font-editorial italic text-xl sm:text-2xl"
                style={{ color: project.accentColor }}
              >
                {project.subtitle}
              </p>
              <p className="pt-2 text-base sm:text-lg text-[#E8E7E2]/80 leading-relaxed max-w-2xl">
                {project.shortSummary}
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold text-[#090A0F] transition-opacity hover:opacity-90 whitespace-nowrap"
                  style={{ backgroundColor: project.accentColor }}
                >
                  <span>Visit Live Site</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg border border-white/15 bg-[#10121B] text-sm font-medium text-[#E8E7E2] hover:border-[#A7DDE1] transition-colors whitespace-nowrap"
                >
                  <Github className="w-4 h-4" />
                  <span>GitHub</span>
                </a>
              )}
            </div>
          </div>

          {/* Media & Interactive Mode Switcher */}
          <div className="space-y-4 pb-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1 p-1 rounded-lg border border-white/10 bg-[#10121B]">
                <button
                  type="button"
                  onClick={() => setActiveTab('screenshots')}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition-colors ${
                    activeTab === 'screenshots'
                      ? 'bg-[#E8E7E2] text-[#090A0F]'
                      : 'text-[#9D9DA6] hover:text-[#E8E7E2]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Project Gallery</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('interactive')}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition-colors ${
                    activeTab === 'interactive'
                      ? 'bg-[#E8E7E2] text-[#090A0F]'
                      : 'text-[#9D9DA6] hover:text-[#E8E7E2]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Interactive Preview</span>
                </button>
              </div>

              {activeTab === 'screenshots' && project.galleryImages.length > 1 && (
                <div className="flex items-center gap-2">
                  {project.galleryImages.map((img, idx) => (
                    <button
                      key={img.src}
                      type="button"
                      onClick={() => setSelectedImageIdx(idx)}
                      className={`px-3 py-1.5 rounded-md font-mono-tech text-xs border transition-colors ${
                        selectedImageIdx === idx
                          ? 'border-[#A7DDE1] text-[#A7DDE1] bg-[#A7DDE1]/10'
                          : 'border-white/10 text-[#9D9DA6] hover:text-[#E8E7E2]'
                      }`}
                    >
                      0{idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {activeTab === 'screenshots' ? (
              <div className="rounded-xl border border-white/12 bg-[#10121B] overflow-hidden">
                <div className="aspect-[16/9] max-h-[520px] w-full overflow-hidden bg-[#090A0F]">
                  <img
                    src={activeImage.src}
                    alt={activeImage.alt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="px-5 py-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#9D9DA6]">
                  <span>{activeImage.caption}</span>
                  <span className="font-mono-tech">
                    0{selectedImageIdx + 1} / 0{project.galleryImages.length}
                  </span>
                </div>
              </div>
            ) : (
              <div>
                {project.interactiveType === 'chess' && (
                  <ChessInteractivePreview liveUrl={project.liveUrl} />
                )}
                {project.interactiveType === 'cosmos' && <CosmosInteractivePreview />}
                {project.interactiveType === 'iframe-preview' && (
                  <LiveWebsitePreview project={project} />
                )}
              </div>
            )}
          </div>

          {/* Case Study Structured Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 py-8 border-t border-white/10">
            <div className="md:col-span-7 space-y-8">
              <div>
                <h3 className="font-mono-tech text-xs tracking-[0.2em] uppercase text-[#A7DDE1] mb-2">
                  Project Concept
                </h3>
                <p className="text-base text-[#E8E7E2]/85 leading-relaxed">{project.concept}</p>
              </div>

              <div>
                <h3 className="font-mono-tech text-xs tracking-[0.2em] uppercase text-[#A7DDE1] mb-2">
                  Problem &amp; Direction
                </h3>
                <p className="text-base text-[#E8E7E2]/85 leading-relaxed">
                  {project.problemOrIdea}
                </p>
              </div>

              <div>
                <h3 className="font-mono-tech text-xs tracking-[0.2em] uppercase text-[#A7DDE1] mb-2">
                  Design Approach
                </h3>
                <p className="text-base text-[#E8E7E2]/85 leading-relaxed">
                  {project.designApproach}
                </p>
              </div>
            </div>

            <div className="md:col-span-5 space-y-8">
              <div className="brushed-panel rounded-xl p-6 space-y-4">
                <h3 className="font-mono-tech text-xs tracking-[0.2em] uppercase text-[#A7DDE1]">
                  What I Built
                </h3>
                <ul className="space-y-3 text-sm text-[#E8E7E2]/85 leading-relaxed">
                  {project.whatIBuilt.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span
                        className="mt-2 h-1.5 w-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: project.accentColor }}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="brushed-panel rounded-xl p-6 space-y-3">
                <h3 className="font-mono-tech text-xs tracking-[0.2em] uppercase text-[#A7DDE1]">
                  Technologies Used
                </h3>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[#E8E7E2]">
                  {project.technologies.map((tech, idx) => (
                    <React.Fragment key={tech}>
                      <span>{tech}</span>
                      {idx < project.technologies.length - 1 && (
                        <span className="text-[#9D9DA6]" aria-hidden="true">
                          ·
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Case Study Footer Switcher */}
          <div className="pt-8 pb-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onSwitchProject(prevProject)}
              className="inline-flex items-center gap-2.5 min-h-[44px] px-4 py-2 rounded-lg border border-white/10 hover:border-[#A7DDE1]/60 text-sm text-[#E8E7E2] transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-[#A7DDE1]" />
              <span>
                {prevProject.index} · {prevProject.title}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSwitchProject(nextProject)}
              className="inline-flex items-center gap-2.5 min-h-[44px] px-4 py-2 rounded-lg border border-white/10 hover:border-[#A7DDE1]/60 text-sm text-[#E8E7E2] transition-colors"
            >
              <span>
                {nextProject.index} · {nextProject.title}
              </span>
              <ArrowRight className="w-4 h-4 text-[#A7DDE1]" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
