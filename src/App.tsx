import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS, type ProjectCaseStudy } from './data/portfolioData';
import { useExperienceState } from './hooks/useExperienceState';
import { Navbar } from './components/ui/Navbar';
import { SceneArrival } from './components/scenes/SceneArrival';
import { SceneMovingWorld } from './components/scenes/SceneMovingWorld';
import { SceneTransformation } from './components/scenes/SceneTransformation';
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

  const [activeScene, setActiveScene] = useState(1);
  const [selectedProject, setSelectedProject] = useState<ProjectCaseStudy | null>(null);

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

  const handleNavigate = useCallback((targetId: string) => {
    const el = document.getElementById(targetId);
    if (!el) return;
    el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  }, [reducedMotion]);

  return (
    <div ref={containerRef} className="relative min-h-screen bg-[#090A0F] text-[#E8E7E2]">
      {/* Real-Time 3D World Layer */}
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
        />
      </Suspense>

      {/* Fixed Minimal 3-Zone Top Navigation */}
      <Navbar activeScene={activeScene} onNavigate={handleNavigate} />

      {/* Six Interconnected Journey Scenes */}
      <main className="relative z-10">
        <SceneArrival onNavigate={handleNavigate} reducedMotion={reducedMotion} />
        <div className="hairline-divider" aria-hidden="true" />
        <SceneMovingWorld
          reducedMotion={reducedMotion}
          onSelectProject={setSelectedProject}
        />
        <div className="hairline-divider" aria-hidden="true" />
        <SceneTransformation
          reducedMotion={reducedMotion}
          onSelectProject={setSelectedProject}
        />
        <div className="hairline-divider" aria-hidden="true" />
        <SceneWork onSelectProject={setSelectedProject} />
        <div className="hairline-divider" aria-hidden="true" />
        <SceneAbout reducedMotion={reducedMotion} />
        <div className="hairline-divider" aria-hidden="true" />
        <SceneContact />
      </main>

      {/* Dedicated Case Study Environment Modal */}
      <ProjectCaseStudyModal
        project={selectedProject}
        allProjects={PROJECTS}
        onClose={() => setSelectedProject(null)}
        onSwitchProject={setSelectedProject}
      />
    </div>
  );
}

export default App;
