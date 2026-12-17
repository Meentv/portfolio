import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { DeviceTier } from '../../hooks/useExperienceState';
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
}

const CameraRig: React.FC<{
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  deviceTier: DeviceTier;
}> = ({ scrollProgressRef, pointerRef, deviceTier }) => {
  const { camera } = useThree();

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;
    const baseZ = deviceTier === 'mobile' ? 6.2 : 5.0;

    // Gentle orbital camera glide coordinated across all 6 scenes
    const targetX = pointerRef.current.x * 0.25 + Math.sin(p * Math.PI * 2) * 0.55;
    const targetY = pointerRef.current.y * 0.16 + Math.cos(p * Math.PI * 1.5) * 0.22;
    const targetZ = baseZ - Math.sin(p * Math.PI) * 0.85;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 3.5, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 3.5, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 3.5, dt);
    camera.lookAt(0, 0, -1.2);
  });

  return null;
};

/**
 * Full-viewport real-time Three.js / React Three Fiber canvas with WebGL fallback,
 * context-loss recovery, and intro light reveal progression.
 */
export const DimensionCanvas: React.FC<DimensionCanvasProps> = ({
  scrollProgressRef,
  pointerRef,
  deviceTier,
  reducedMotion,
  webglSupported,
  isSoftwareGl,
}) => {
  const [contextLost, setContextLost] = useState(false);
  const introProgressRef = useRef(0);

  // Smooth opening arrival reveal from 0 -> 1 over ~1.1s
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
      // Cubic ease out
      introProgressRef.current = 1 - Math.pow(1 - t, 3);
      if (t < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  // Graceful architectural fallback when WebGL is unavailable, context is lost, or reduced-motion is preferred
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
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none bg-[#090A0F]"
    >
      <Canvas
        dpr={isSoftwareGl ? 1 : deviceTier === 'mobile' ? [1, 1.5] : [1, 2]}
        camera={{ fov: deviceTier === 'mobile' ? 54 : 45, near: 0.1, far: 60, position: [0, 0, 5] }}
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
        />
        <EvolvingWorld
          scrollProgressRef={scrollProgressRef}
          deviceTier={deviceTier}
          isSoftwareGl={isSoftwareGl}
          introProgressRef={introProgressRef}
        />
        <SignatureSculpture
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
          deviceTier={deviceTier}
          introProgressRef={introProgressRef}
        />
        <EndlessRibbon
          scrollProgressRef={scrollProgressRef}
          deviceTier={deviceTier}
        />
      </Canvas>
    </div>
  );
};
