import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { DeviceTier } from '../../hooks/useExperienceState';
import type { ProjectCaseStudy } from '../../data/portfolioData';
import { EvolvingWorld } from './EvolvingWorld';
import { SignatureSculpture } from './SignatureSculpture';
import { EndlessRibbon } from './EndlessRibbon';

interface DimensionCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  deviceTier: DeviceTier;
  reducedMotion: boolean;
  webglSupported: boolean;
  isSoftwareGl: boolean;
  freeOrbit: boolean;
  accentHex: string;
  onSelectProject: (project: ProjectCaseStudy) => void;
  onHoverProject: (project: ProjectCaseStudy | null) => void;
}

const CameraRig: React.FC<{
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  deviceTier: DeviceTier;
  freeOrbit: boolean;
}> = ({ scrollProgressRef, pointerRef, deviceTier, freeOrbit }) => {
  const { camera } = useThree();

  useFrame((_, delta) => {
    if (freeOrbit) return;
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;

    // Camera physically flies down the 3D Reality Foundry corridor (z = +5.2 -> -31.5)
    const baseZ = deviceTier === 'mobile' ? 6.0 : 5.2;
    const targetZ = baseZ - p * 36.7;
    const targetX = pointerRef.current.x * 0.35 + Math.sin(p * Math.PI * 2.5) * 0.4;
    const targetY = pointerRef.current.y * 0.22 + 0.12 + Math.cos(p * Math.PI * 2) * 0.14;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 4.2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 4.2, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 4.2, dt);
    camera.lookAt(targetX * 0.3, 0, targetZ - 6.2);
  });

  return null;
};

const OrbitInspector: React.FC<{
  isSoftwareGl: boolean;
}> = ({ isSoftwareGl }) => {
  const { camera } = useThree();
  const target = React.useMemo<[number, number, number]>(
    () => [camera.position.x * 0.3, 0, camera.position.z - 6.2],
    [camera.position.x, camera.position.z]
  );

  return (
    <OrbitControls
      target={target}
      enableDamping={!isSoftwareGl}
      enableZoom={false}
      enablePan={false}
      maxPolarAngle={Math.PI * 0.65}
      minPolarAngle={Math.PI * 0.3}
    />
  );
};

/**
 * Full-viewport real-time Three.js / React Three Fiber canvas with Z-corridor flight,
 * optional 3D Orbit inspect mode, WebGL raycasting, and software/reduced-motion fallbacks.
 */
export const DimensionCanvas: React.FC<DimensionCanvasProps> = ({
  scrollProgressRef,
  pointerRef,
  deviceTier,
  reducedMotion,
  webglSupported,
  isSoftwareGl,
  freeOrbit,
  accentHex,
  onSelectProject,
  onHoverProject,
}) => {
  const [contextLost, setContextLost] = useState(false);
  const introProgressRef = useRef(0);

  useEffect(() => {
    if (reducedMotion) {
      introProgressRef.current = 1;
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const duration = 1250;
    const step = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      introProgressRef.current = 1 - Math.pow(1 - t, 3);
      if (t < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  if (!webglSupported || contextLost || reducedMotion) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[#090A0F] architectural-grid-bg overflow-hidden"
      >
        <div
          className="absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full opacity-25"
          style={{
            background: 'radial-gradient(circle, rgba(119,112,232,0.45) 0%, rgba(9,10,15,0) 70%)',
          }}
        />
        <div
          className="absolute bottom-[-160px] right-1/5 h-[480px] w-[480px] rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, rgba(167,221,225,0.4) 0%, rgba(9,10,15,0) 70%)',
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={`fixed inset-0 bg-[#090A0F] ${
        freeOrbit ? 'z-30 pointer-events-auto' : 'z-0 pointer-events-none'
      }`}
    >
      <Canvas
        dpr={isSoftwareGl ? 1 : deviceTier === 'mobile' ? [1, 1.5] : [1, 2]}
        camera={{ fov: deviceTier === 'mobile' ? 54 : 46, near: 0.1, far: 80, position: [0, 0.15, 5.2] }}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          const onLost = (e: Event) => {
            e.preventDefault();
            setContextLost(true);
          };
          const onRestored = () => {
            setContextLost(false);
          };
          canvas.addEventListener('webglcontextlost', onLost, false);
          canvas.addEventListener('webglcontextrestored', onRestored, false);
        }}
      >
        <CameraRig
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
          deviceTier={deviceTier}
          freeOrbit={freeOrbit}
        />
        {freeOrbit && <OrbitInspector isSoftwareGl={isSoftwareGl} />}
        <EvolvingWorld
          scrollProgressRef={scrollProgressRef}
          deviceTier={deviceTier}
          isSoftwareGl={isSoftwareGl}
          introProgressRef={introProgressRef}
          accentHex={accentHex}
        />
        <SignatureSculpture
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
          deviceTier={deviceTier}
          isSoftwareGl={isSoftwareGl}
          introProgressRef={introProgressRef}
        />
        <EndlessRibbon
          scrollProgressRef={scrollProgressRef}
          deviceTier={deviceTier}
          onSelectProject={onSelectProject}
          onHoverProject={onHoverProject}
        />
      </Canvas>
    </div>
  );
};
