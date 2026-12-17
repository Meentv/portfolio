import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Compass, Eye, Pause, Play, X } from 'lucide-react';
import type { ProjectCaseStudy } from '../../data/portfolioData';

interface SpatialHudDockProps {
  activeScene: number;
  freeOrbit: boolean;
  cinemaPlaying: boolean;
  canUse3D: boolean;
  hoveredProject: ProjectCaseStudy | null;
  onNavigate: (targetId: string) => void;
  onToggleFreeOrbit: () => void;
  onToggleCinema: () => void;
  onSelectProject: (project: ProjectCaseStudy) => void;
}

const STATIONS = [
  { scene: 1, id: 'scene-arrival', code: '01', label: 'Intro' },
  { scene: 2, id: 'scene-moving', code: '02', label: 'Reel' },
  { scene: 3, id: 'scene-transformation', code: '03', label: '3D Room' },
  { scene: 4, id: 'scene-work', code: '04', label: 'Work' },
  { scene: 5, id: 'scene-about', code: '05', label: 'About' },
  { scene: 6, id: 'scene-contact', code: '06', label: 'Contact' },
];

export const SpatialHudDock: React.FC<SpatialHudDockProps> = ({
  activeScene,
  freeOrbit,
  cinemaPlaying,
  canUse3D,
  hoveredProject,
  onNavigate,
  onToggleFreeOrbit,
  onToggleCinema,
  onSelectProject,
}) => {
  const [expanded, setExpanded] = useState(false);

  // Expanded by default on desktop (>=768px), collapsed on mobile to protect viewport space
  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      setExpanded(true);
    }
  }, []);

  return (
    <>
      {/* Live WebGL Cartridge Readout when hovering 3D project planes in Orbit mode */}
      {freeOrbit && hoveredProject && (
        <div className="fixed top-22 left-1/2 -translate-x-1/2 z-40 pointer-events-auto">
          <button
            type="button"
            onClick={() => onSelectProject(hoveredProject)}
            className="smoked-surface rounded-xl px-4 py-2.5 flex items-center gap-3 border border-white/20 hover:border-[#A7DDE1] transition-colors"
          >
            <span
              className="font-mono-tech text-xs font-bold"
              style={{ color: hoveredProject.accentColor }}
            >
              {hoveredProject.index}
            </span>
            <span className="font-display text-xs sm:text-sm font-bold text-[#E8E7E2] whitespace-nowrap">
              {hoveredProject.title}
            </span>
            <span className="hidden sm:inline font-mono-tech text-[11px] text-[#A7DDE1] whitespace-nowrap">
              Click to open project
            </span>
          </button>
        </div>
      )}

      {/* Free 3D Orbit Active Banner */}
      {freeOrbit && (
        <div className="fixed top-20 right-4 sm:right-8 z-40 pointer-events-auto">
          <div className="smoked-surface rounded-xl px-4 py-2.5 flex items-center gap-3 border border-[#A7DDE1]/40">
            <span className="font-mono-tech text-[11px] tracking-[0.14em] text-[#A7DDE1] uppercase whitespace-nowrap">
              3D Mode · Drag to look around
            </span>
            <button
              type="button"
              onClick={onToggleFreeOrbit}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg bg-[#E8E7E2] text-[#090A0F] text-xs font-semibold hover:bg-[#A7DDE1] transition-colors whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5" />
              <span>Exit 3D</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Spatial HUD Dock */}
      <aside
        aria-label="Portfolio Scene & 3D Controls"
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-5xl pointer-events-none flex flex-col items-center gap-2"
      >
        {!expanded ? (
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="smoked-surface rounded-xl min-h-[44px] px-4 py-2 flex items-center gap-2.5 text-xs font-mono-tech tracking-[0.16em] text-[#E8E7E2] hover:border-[#A7DDE1]/60 transition-colors whitespace-nowrap"
            >
              <Compass className="w-4 h-4 text-[#A7DDE1]" />
              <span>0{activeScene} / 06 · MENU</span>
              <ChevronUp className="w-4 h-4 text-[#9D9DA6]" />
            </button>

            {canUse3D && (
              <button
                type="button"
                onClick={onToggleCinema}
                className={`smoked-surface rounded-xl min-h-[44px] px-4 py-2 flex items-center gap-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  cinemaPlaying
                    ? 'border-[#A7DDE1] text-[#090A0F] bg-[#A7DDE1]'
                    : 'text-[#E8E7E2] hover:border-[#A7DDE1]/60'
                }`}
              >
                {cinemaPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{cinemaPlaying ? 'Pause Tour' : '3D Tour'}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="pointer-events-auto smoked-surface rounded-2xl w-full px-3 sm:px-4 py-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5">
            {/* Station Quick-Jump Row */}
            <div className="flex items-center gap-1 overflow-x-auto max-w-full py-0.5">
              {STATIONS.map((st) => {
                const isActive = activeScene === st.scene;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onNavigate(st.id)}
                    className={`min-h-[44px] sm:min-h-[38px] px-2.5 sm:px-3 rounded-lg flex items-center gap-1.5 text-[11px] font-mono-tech tracking-[0.12em] uppercase transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#7770E8]/25 text-[#A7DDE1] border border-[#7770E8]/60'
                        : 'text-[#9D9DA6] hover:text-[#E8E7E2] hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <span className={isActive ? 'text-[#A7DDE1]' : 'text-[#7770E8]'}>{st.code}</span>
                    <span className="hidden md:inline">{st.label}</span>
                  </button>
                );
              })}
            </div>

            {/* 3D Tour + 3D Explore Toggle + Collapse */}
            <div className="flex items-center gap-2 shrink-0 ml-auto">
              {canUse3D && (
                <button
                  type="button"
                  onClick={onToggleCinema}
                  className={`min-h-[44px] sm:min-h-[38px] px-3.5 rounded-lg inline-flex items-center gap-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    cinemaPlaying
                      ? 'bg-[#7770E8] text-[#E8E7E2]'
                      : 'bg-white/5 text-[#E8E7E2] border border-white/15 hover:border-[#7770E8] hover:text-[#A7DDE1]'
                  }`}
                >
                  {cinemaPlaying ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                  <span>{cinemaPlaying ? 'Pause Tour' : 'Play 3D Tour'}</span>
                </button>
              )}

              {canUse3D && (
                <button
                  type="button"
                  onClick={onToggleFreeOrbit}
                  className={`min-h-[44px] sm:min-h-[38px] px-3.5 rounded-lg inline-flex items-center gap-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    freeOrbit
                      ? 'bg-[#A7DDE1] text-[#090A0F]'
                      : 'bg-white/5 text-[#E8E7E2] border border-white/15 hover:border-[#A7DDE1]/60 hover:text-[#A7DDE1]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{freeOrbit ? 'Exit 3D' : 'Explore in 3D'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Hide bottom navigation bar"
                className="min-h-[44px] sm:min-h-[38px] min-w-[44px] sm:min-w-[38px] inline-flex items-center justify-center rounded-lg border border-white/10 text-[#9D9DA6] hover:text-[#E8E7E2] hover:border-white/25 transition-colors"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
