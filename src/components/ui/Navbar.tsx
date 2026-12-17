import React, { useState } from 'react';
import { Menu, Pause, Play, X } from 'lucide-react';
import { MeendevLogo } from './MeendevLogo';

interface NavbarProps {
  activeScene: number;
  cinemaPlaying: boolean;
  canUse3D: boolean;
  onNavigate: (targetId: string) => void;
  onToggleCinema: () => void;
}

const SCENE_LABELS = [
  'Intro',
  'Projects',
  '3D View',
  'Work',
  'About',
  'Contact',
];

export const Navbar: React.FC<NavbarProps> = ({
  activeScene,
  cinemaPlaying,
  canUse3D,
  onNavigate,
  onToggleCinema,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (targetId: string) => {
    setMobileOpen(false);
    onNavigate(targetId);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 pointer-events-none">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 pt-4">
        <div
          className="pointer-events-auto flex items-center justify-between gap-4 sm:gap-8 px-5 sm:px-6 h-14 rounded-xl border border-white/10"
          style={{ backgroundColor: 'rgba(9, 10, 15, 0.88)' }}
        >
          {/* Zone 1: Brand wordmark + name */}
          <a
            href="#scene-arrival"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('scene-arrival');
            }}
            className="whitespace-nowrap shrink-0 flex items-center gap-3"
            aria-label="Alameen Ahmed MEENDEV Home"
          >
            <MeendevLogo size="sm" />
            <span className="hidden sm:inline font-mono-tech text-[11px] tracking-[0.16em] text-[#9D9DA6] uppercase">
              Alameen Ahmed
            </span>
          </a>

          {/* Zone 2: Minimal navigation links */}
          <nav
            className="hidden md:flex items-center gap-8 text-xs font-medium tracking-[0.22em] text-[#E8E7E2]/80"
            aria-label="Primary Navigation"
          >
            <a
              href="#scene-work"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('scene-work');
              }}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#A7DDE1] ${
                activeScene === 3 || activeScene === 4 ? 'text-[#A7DDE1]' : ''
              }`}
            >
              WORK
            </a>
            <a
              href="#scene-about"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('scene-about');
              }}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#A7DDE1] ${
                activeScene === 5 ? 'text-[#A7DDE1]' : ''
              }`}
            >
              ABOUT
            </a>
            <a
              href="#scene-contact"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('scene-contact');
              }}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#A7DDE1] ${
                activeScene === 6 ? 'text-[#A7DDE1]' : ''
              }`}
            >
              LET&apos;S TALK
            </a>
          </nav>

          {/* Zone 3: 3D Tour toggle & scene indicator on desktop / menu trigger on mobile */}
          <div className="flex items-center gap-3 shrink-0">
            {canUse3D && (
              <button
                type="button"
                onClick={onToggleCinema}
                className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  cinemaPlaying
                    ? 'bg-[#A7DDE1] text-[#090A0F]'
                    : 'border border-white/15 text-[#E8E7E2] hover:border-[#A7DDE1] hover:text-[#A7DDE1]'
                }`}
              >
                {cinemaPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause Tour</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>3D Tour</span>
                  </>
                )}
              </button>
            )}

            <span className="hidden lg:inline-flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.18em] text-[#9D9DA6] whitespace-nowrap">
              <span className="text-[#A7DDE1]">0{activeScene}</span>
              <span aria-hidden="true">/</span>
              <span>06</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#E8E7E2]/85 uppercase">{SCENE_LABELS[activeScene - 1]}</span>
            </span>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/10 text-[#E8E7E2] hover:border-[#A7DDE1]/50 transition-colors"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div
            className="pointer-events-auto md:hidden mt-2 rounded-xl border border-white/10 p-4 space-y-1"
            style={{ backgroundColor: 'rgba(11, 12, 19, 0.96)' }}
          >
            {[
              { id: 'scene-arrival', label: 'HOME' },
              { id: 'scene-work', label: 'WORK' },
              { id: 'scene-about', label: 'ABOUT' },
              { id: 'scene-contact', label: "LET'S TALK" },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className="flex items-center justify-between min-h-[44px] px-3 rounded-lg text-sm font-medium tracking-[0.18em] text-[#E8E7E2] hover:bg-white/5 transition-colors"
              >
                <span>{item.label}</span>
                <span className="font-mono-tech text-xs text-[#9D9DA6]">→</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </header>
  );
};
