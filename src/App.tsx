import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS, type ProjectCaseStudy } from './data/portfolioData';
import { useExperienceState } from './hooks/useExperienceState';
import { EntryThreshold } from './components/ui/EntryThreshold';
import { Navbar } from './components/ui/Navbar';
import { SpatialHudDock } from './components/ui/SpatialHudDock';
import { SceneArrival } from './components/scenes/SceneArrival';
import { SceneMovingWorld } from './components/scenes/SceneMovingWorld';
import { SceneTransformation } from './components/scenes/SceneTransformation';
import { SceneDisciplines } from './components/scenes/SceneDisciplines';
import { SceneWork } from './components/scenes/SceneWork';
import { SceneAbout } from './components/scenes/SceneAbout';
import { SceneContact } from './components/scenes/SceneContact';
import { ProjectCaseStudyModal } from './components/projects/ProjectCaseStudyModal';

gsap.registerPlugin(ScrollTrigger);

// Lazy-load the heavy Three.js / R3F 3D dimension so initial text & layout load immediately
const DimensionCanvas = lazy(() =>
  import('./components/three/DimensionCanvas').then((m) => ({
    default: m.DimensionCanvas,
  }))
);

export function App() {
  const { deviceTier, reducedMotion, webglSupported, isSoftwareGl } = useExperienceState();
  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Show Alameen Ahmed's name clearly on an entry gateway before entering the portfolio
  const [hasEntered, setHasEntered] = useState(false);
  const [cinemaPlaying, setCinemaPlaying] = useState(false);

  const [activeScene, setActiveScene] = useState(1);
  const [selectedProject, setSelectedProject] = useState<ProjectCaseStudy | null>(null);
  const [hoveredProject, setHoveredProject] = useState<ProjectCaseStudy | null>(null);
  const [freeOrbit, setFreeOrbit] = useState(false);
  const [accentHex, setAccentHex] = useState('#7770E8');

  const canUse3D = webglSupported && !reducedMotion;

  // Master scroll timeline driving the 3D world and tracking the active scene (1..6)
  useEffect(() => {
    const masterTrigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
      },
    });

    const sceneSections = Array.from(
      document.querySelectorAll<HTMLElement>('section[data-scene]')
    );
    const sceneTriggers = sceneSections.map((section) => {
      const sceneNumber = Number(section.dataset.scene || '1');
      return ScrollTrigger.create({
        trigger: section,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => setActiveScene(sceneNumber),
        onEnterBack: () => setActiveScene(sceneNumber),
      });
    });

    return () => {
      masterTrigger.kill();
      sceneTriggers.forEach((st) => st.kill());
    };
  }, []);

  // Refresh ScrollTrigger measurements cleanly right after entering past the threshold gate
  useEffect(() => {
    if (!hasEntered) return;
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(id);
  }, [hasEntered]);

  // Guided 3D Cinema Tour auto-scroll (pauses cleanly on any manual wheel/touch/key input)
  useEffect(() => {
    if (!cinemaPlaying || reducedMotion || !hasEntered || freeOrbit || selectedProject) {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    // If already at the very bottom, smoothly reset to top before touring
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    if (window.scrollY >= maxScroll - 8) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const limit = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const speedPxPerSec = 155;
      const nextY = Math.min(limit, window.scrollY + speedPxPerSec * dt);
      window.scrollTo(0, nextY);

      if (nextY >= limit - 2) {
        setCinemaPlaying(false);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    const stopTourOnUserInput = () => {
      setCinemaPlaying(false);
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener('wheel', stopTourOnUserInput, { passive: true });
    window.addEventListener('touchstart', stopTourOnUserInput, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', stopTourOnUserInput);
      window.removeEventListener('touchstart', stopTourOnUserInput);
    };
  }, [cinemaPlaying, reducedMotion, hasEntered, freeOrbit, selectedProject]);

  // Pointer coordinates normalized to [-1, 1] for subtle sculpture & camera reactivity
  useEffect(() => {
    if (reducedMotion || deviceTier === 'mobile') return;
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [reducedMotion, deviceTier]);

  // Escape exits 3D orbit mode when no modal is open
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && freeOrbit && !selectedProject) {
        setFreeOrbit(false);
        setHoveredProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [freeOrbit, selectedProject]);

  // Sync chamber lighting with hovered WebGL project cartridge
  useEffect(() => {
    if (hoveredProject) {
      setAccentHex(hoveredProject.accentColor);
    } else if (freeOrbit) {
      setAccentHex('#7770E8');
    }
  }, [hoveredProject, freeOrbit]);

  const handleEnterPortfolio = useCallback(
    (startTour: boolean) => {
      setHasEntered(true);
      if (startTour && !reducedMotion) {
        setCinemaPlaying(true);
      }
    },
    [reducedMotion]
  );

  const handleNavigate = useCallback(
    (targetId: string) => {
      setCinemaPlaying(false);
      setFreeOrbit(false);
      setHoveredProject(null);
      const el = document.getElementById(targetId);
      if (!el) return;
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    },
    [reducedMotion]
  );

  const handleOpenProject = useCallback((project: ProjectCaseStudy) => {
    setCinemaPlaying(false);
    setFreeOrbit(false);
    setHoveredProject(null);
    setSelectedProject(project);
    setAccentHex(project.accentColor);
  }, []);

  const handleToggleFreeOrbit = useCallback(() => {
    if (!canUse3D) return;
    setCinemaPlaying(false);
    setFreeOrbit((prev) => {
      if (prev) setHoveredProject(null);
      return !prev;
    });
  }, [canUse3D]);

  const handleToggleCinema = useCallback(() => {
    if (reducedMotion) return;
    setFreeOrbit(false);
    setHoveredProject(null);
    setCinemaPlaying((prev) => !prev);
  }, [reducedMotion]);

  return (
    <div ref={containerRef} className="relative min-h-screen bg-[#090A0F] text-[#E8E7E2]">
      {/* Pre-Entry Name Threshold Gateway */}
      <EntryThreshold
        isOpen={!hasEntered}
        reducedMotion={reducedMotion}
        onEnter={handleEnterPortfolio}
      />

      {/* Real-Time 3D World Canvas */}
      <Suspense
        fallback={
          <div
            aria-hidden="true"
            className="fixed inset-0 z-0 pointer-events-none bg-[#090A0F] architectural-grid-bg"
          />
        }
      >
        <DimensionCanvas
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
          deviceTier={deviceTier}
          reducedMotion={reducedMotion}
          webglSupported={webglSupported}
          isSoftwareGl={isSoftwareGl}
          freeOrbit={freeOrbit}
          accentHex={accentHex}
          onSelectProject={handleOpenProject}
          onHoverProject={setHoveredProject}
        />
      </Suspense>

      {/* Fixed Minimal Top Navigation */}
      <Navbar
        activeScene={activeScene}
        cinemaPlaying={cinemaPlaying}
        canUse3D={canUse3D}
        onNavigate={handleNavigate}
        onToggleCinema={handleToggleCinema}
      />

      {/* Collapsible Spatial HUD Dock & 3D Controls */}
      <SpatialHudDock
        activeScene={activeScene}
        freeOrbit={freeOrbit}
        cinemaPlaying={cinemaPlaying}
        canUse3D={canUse3D}
        hoveredProject={hoveredProject}
        onNavigate={handleNavigate}
        onToggleFreeOrbit={handleToggleFreeOrbit}
        onToggleCinema={handleToggleCinema}
        onSelectProject={handleOpenProject}
      />

      {/* Six Interconnected Journey Scenes */}
      <main
        className={`relative z-10 transition-opacity duration-300 ${
          freeOrbit ? 'opacity-15 pointer-events-none' : 'opacity-100'
        }`}
      >
        <SceneArrival
          onNavigate={handleNavigate}
          onStartCinemaTour={() => setCinemaPlaying(true)}
          reducedMotion={reducedMotion}
        />
        <div className="hairline-divider" aria-hidden="true" />
        <SceneMovingWorld
          reducedMotion={reducedMotion}
          onSelectProject={handleOpenProject}
        />
        <div className="hairline-divider" aria-hidden="true" />
        <SceneTransformation
          reducedMotion={reducedMotion}
          canUse3D={canUse3D}
          onSelectProject={handleOpenProject}
          onToggleFreeOrbit={handleToggleFreeOrbit}
          onFocusAccent={setAccentHex}
        />
        <SceneDisciplines reducedMotion={reducedMotion} />
        <SceneWork
          reducedMotion={reducedMotion}
          onSelectProject={handleOpenProject}
          onFocusAccent={setAccentHex}
        />
        <div className="hairline-divider" aria-hidden="true" />
        <SceneAbout
          reducedMotion={reducedMotion}
          onSelectProject={handleOpenProject}
        />
        <div className="hairline-divider" aria-hidden="true" />
        <SceneContact />
      </main>

      {/* Dedicated Project Details Modal */}
      <ProjectCaseStudyModal
        project={selectedProject}
        allProjects={PROJECTS}
        onClose={() => {
          setSelectedProject(null);
          setAccentHex('#7770E8');
        }}
        onSwitchProject={handleOpenProject}
      />
    </div>
  );
}

export default App;
