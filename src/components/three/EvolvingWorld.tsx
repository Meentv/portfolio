import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { DeviceTier } from '../../hooks/useExperienceState';

interface EvolvingWorldProps {
  scrollProgressRef: React.MutableRefObject<number>;
  deviceTier: DeviceTier;
  isSoftwareGl: boolean;
  introProgressRef: React.MutableRefObject<number>;
}

const _dummy = new THREE.Object3D();

/**
 * Architectural environment: PMREM studio reflection, 3-point controlled violet/ice lighting,
 * horizon GLSL wave grid, unfolding architectural monolith bays, and spatial dust motes.
 */
export const EvolvingWorld: React.FC<EvolvingWorldProps> = ({
  scrollProgressRef,
  deviceTier,
  isSoftwareGl,
  introProgressRef,
}) => {
  const { gl, scene } = useThree();
  const pillarsRef = useRef<THREE.InstancedMesh>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);

  const pillarCount = deviceTier === 'mobile' ? 12 : 24;
  const particleCount = deviceTier === 'mobile' ? 48 : deviceTier === 'tablet' ? 85 : 130;

  // Generate RoomEnvironment for physically accurate brushed metal & glass reflections
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    return () => {
      scene.environment = null;
      envTarget.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  // Custom GLSL horizon architectural grid shader
  const floorShaderMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uReveal: { value: 0 },
        uViolet: { value: new THREE.Color('#7770E8') },
        uIce: { value: new THREE.Color('#A7DDE1') },
      },
      vertexShader: `
        varying vec2 vUv;
        varying float vDist;
        uniform float uTime;
        uniform float uScroll;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float wave = sin(pos.x * 0.45 + uTime * 0.5 + uScroll * 6.0) *
                       cos(pos.y * 0.45 - uTime * 0.35) * 0.24;
          pos.z += wave;
          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          vDist = -mvPos.z;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        varying float vDist;
        uniform float uScroll;
        uniform float uReveal;
        uniform vec3 uViolet;
        uniform vec3 uIce;
        void main() {
          vec2 grid = abs(fract(vUv * 36.0 - 0.5) - 0.5) / fwidth(vUv * 36.0);
          float line = min(grid.x, grid.y);
          float gridAlpha = 1.0 - min(line, 1.0);
          float radial = 1.0 - smoothstep(0.12, 0.5, length(vUv - 0.5));
          float depthFade = 1.0 - smoothstep(8.0, 26.0, vDist);
          vec3 col = mix(uViolet, uIce, clamp(uScroll * 1.15, 0.0, 1.0));
          float alpha = gridAlpha * radial * depthFade * 0.24 * uReveal;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, []);

  const pillarMat = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color('#141724'),
      metalness: 0.85,
      roughness: 0.28,
    });
  }, []);

  const particleGeo = useMemo(() => new THREE.OctahedronGeometry(0.025, 0), []);
  const particleMat = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      color: new THREE.Color('#A7DDE1'),
      transparent: true,
      opacity: 0.55,
    });
  }, []);

  const particleSeeds = useMemo(() => {
    return Array.from({ length: particleCount }, (_, i) => ({
      x: ((i * 73) % 100) / 100 * 18 - 9,
      y: ((i * 41) % 100) / 100 * 10 - 5,
      z: -(((i * 29) % 100) / 100) * 20 - 1,
      speed: 0.2 + ((i * 17) % 10) * 0.04,
      scale: 0.6 + ((i * 13) % 10) * 0.08,
    }));
  }, [particleCount]);

  // Configure initial bounding spheres so InstancedMesh never frustum-culls unexpectedly
  useEffect(() => {
    if (pillarsRef.current) {
      pillarsRef.current.frustumCulled = false;
    }
    if (particlesRef.current) {
      particlesRef.current.frustumCulled = false;
    }
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = scrollProgressRef.current;
    const intro = introProgressRef.current;

    floorShaderMat.uniforms.uTime.value = t;
    floorShaderMat.uniforms.uScroll.value = p;
    floorShaderMat.uniforms.uReveal.value = intro;

    // Subtle key light sweep on arrival and across scroll
    if (keyLightRef.current) {
      keyLightRef.current.position.x = THREE.MathUtils.lerp(-5, 4, intro) + Math.sin(p * Math.PI * 2) * 3;
      keyLightRef.current.intensity = 1.65 * (0.25 + 0.75 * intro);
    }

    // Evolving architectural monolith bays unfolding around camera corridor
    if (pillarsRef.current) {
      for (let i = 0; i < pillarCount; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const pairIdx = Math.floor(i / 2);
        const zBase = -3.2 - pairIdx * 2.1 + p * 8.5;
        const unfold = THREE.MathUtils.smoothstep(p, 0.05, 0.85);
        const xSpread = side * (3.6 + Math.sin(pairIdx * 0.7 + p * 4.2) * 1.15 + unfold * 1.1);
        const yPos = -0.8 + Math.cos(pairIdx * 0.8 + p * 3.0) * 0.9;

        _dummy.position.set(xSpread, yPos, zBase);
        _dummy.rotation.set(
          unfold * 0.28 * side,
          side * (0.35 + p * 1.4 + pairIdx * 0.12),
          side * (0.12 + Math.sin(t * 0.2 + pairIdx) * 0.04)
        );
        const hScale = (0.7 + (pairIdx % 3) * 0.45) * (0.4 + 0.6 * intro);
        _dummy.scale.set(0.28, hScale * 2.8, 0.65);
        _dummy.updateMatrix();
        pillarsRef.current.setMatrixAt(i, _dummy.matrix);
      }
      pillarsRef.current.instanceMatrix.needsUpdate = true;
    }

    // Ambient spatial particles
    if (particlesRef.current) {
      for (let i = 0; i < particleCount; i++) {
        const seed = particleSeeds[i];
        const y = seed.y + Math.sin(t * seed.speed + i) * 0.45;
        const z = seed.z + p * 10.0;
        const wrappedZ = ((z + 22) % 24) - 20;
        _dummy.position.set(seed.x, y, wrappedZ);
        _dummy.rotation.set(t * 0.3, t * 0.4, 0);
        _dummy.scale.setScalar(seed.scale * intro);
        _dummy.updateMatrix();
        particlesRef.current.setMatrixAt(i, _dummy.matrix);
      }
      particlesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      <color attach="background" args={['#090A0F']} />
      <fogExp2 attach="fog" args={['#090A0F', isSoftwareGl ? 0.042 : 0.048]} />

      {/* Calibrated Violet + Cool-White Studio Lighting */}
      <hemisphereLight args={['#A7DDE1', '#090A0F', 0.45]} />
      <directionalLight
        ref={keyLightRef}
        position={[4, 6, 5]}
        color="#E8E7E2"
        intensity={1.65}
      />
      <pointLight position={[-4.5, 2.5, 2]} color="#7770E8" intensity={6.5} distance={18} decay={2} />
      <pointLight position={[4.5, -1.5, -3]} color="#A7DDE1" intensity={4.2} distance={16} decay={2} />

      {/* Horizon architectural wave grid */}
      <mesh
        position={[0, -2.5, -6]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={floorShaderMat}
      >
        <planeGeometry args={[36, 36, 48, 48]} />
      </mesh>

      {/* Architectural unfolding monolith bays */}
      <instancedMesh
        ref={pillarsRef}
        args={[undefined, pillarMat, pillarCount]}
      >
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>

      {/* Spatial dust motes */}
      <instancedMesh
        ref={particlesRef}
        args={[particleGeo, particleMat, particleCount]}
      />
    </>
  );
};
