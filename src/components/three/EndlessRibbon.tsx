import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PROJECTS } from '../../data/portfolioData';
import type { DeviceTier } from '../../hooks/useExperienceState';

interface EndlessRibbonProps {
  scrollProgressRef: React.MutableRefObject<number>;
  deviceTier: DeviceTier;
}

const _point = new THREE.Vector3();
const _tangent = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _galleryPos = new THREE.Vector3();

/**
 * Endless 3D Ribbon weaving through the architectural environment, carrying the 5 real
 * project fragments. Driven by scroll progress, reversing naturally on reverse scroll,
 * and detaching fragments into gallery formation in Scene 03 (The Transformation).
 */
export const EndlessRibbon: React.FC<EndlessRibbonProps> = ({
  scrollProgressRef,
  deviceTier,
}) => {
  const { gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const ribbonMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const fragmentRefs = useRef<(THREE.Group | null)[]>([]);

  // Build 3D spline path sweeping behind, around, and close to the camera
  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-4.8, -1.6, -7.5),
        new THREE.Vector3(-2.6, 0.9, -4.0),
        new THREE.Vector3(2.4, -0.5, -2.2),
        new THREE.Vector3(3.6, 1.1, 0.4),
        new THREE.Vector3(0.4, -0.3, 1.7),
        new THREE.Vector3(-3.2, 0.7, 0.2),
        new THREE.Vector3(-2.4, -1.1, -3.5),
        new THREE.Vector3(2.2, 0.4, -5.8),
        new THREE.Vector3(4.6, 1.5, -8.8),
      ],
      false,
      'catmullrom',
      0.5
    );
  }, []);

  const tubeGeo = useMemo(() => {
    const tubularSegments = deviceTier === 'mobile' ? 110 : 180;
    return new THREE.TubeGeometry(curve, tubularSegments, 0.055, 12, false);
  }, [curve, deviceTier]);

  const ribbonShader = useMemo(() => {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uScroll: { value: 0 },
        uOpacity: { value: 0 },
        uViolet: { value: new THREE.Color('#7770E8') },
        uIce: { value: new THREE.Color('#A7DDE1') },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uScroll;
        uniform float uOpacity;
        uniform vec3 uViolet;
        uniform vec3 uIce;
        void main() {
          float flow = fract(vUv.x * 4.0 - uScroll * 5.0);
          float pulse = smoothstep(0.0, 0.25, flow) * (1.0 - smoothstep(0.45, 0.9, flow));
          vec3 col = mix(uViolet, uIce, pulse);
          float edgeGlow = 0.45 + 0.55 * pulse;
          gl_FragColor = vec4(col * edgeGlow, uOpacity * (0.55 + 0.45 * pulse));
        }
      `,
    });
    ribbonMatRef.current = mat;
    return mat;
  }, []);

  // Load actual project screenshot textures with proper color space and anisotropy
  const projectTextures = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    return PROJECTS.map((proj) => {
      const tex = loader.load(proj.heroImage);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(maxAniso, 8);
      return tex;
    });
  }, [gl]);

  const frameMat = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#191D2C'),
      metalness: 0.85,
      roughness: 0.25,
      transparent: true,
      opacity: 0.92,
    });
  }, []);

  useEffect(() => {
    return () => {
      tubeGeo.dispose();
      ribbonShader.dispose();
      frameMat.dispose();
      projectTextures.forEach((t) => t.dispose());
    };
  }, [tubeGeo, ribbonShader, frameMat, projectTextures]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;

    // Ribbon active from Scene 02 (0.12) through Scene 03 Transformation (0.52)
    const fadeIn = THREE.MathUtils.smoothstep(p, 0.1, 0.2);
    const fadeOut = 1 - THREE.MathUtils.smoothstep(p, 0.48, 0.62);
    const visibility = Math.max(0, fadeIn * fadeOut);

    // Detach phase during Scene 03 (0.34 -> 0.48)
    const detach = THREE.MathUtils.smoothstep(p, 0.33, 0.47);

    if (ribbonMatRef.current) {
      ribbonMatRef.current.uniforms.uScroll.value = p;
      // Ribbon dims slightly as fragments detach into gallery pedestals
      ribbonMatRef.current.uniforms.uOpacity.value = visibility * (1.0 - detach * 0.65);
    }

    if (groupRef.current) {
      groupRef.current.visible = visibility > 0.01;
    }

    const total = PROJECTS.length;
    fragmentRefs.current.forEach((frag, idx) => {
      if (!frag) return;

      // Travel backwards/forwards cleanly with scroll progress p
      const baseOffset = 0.08 + idx * 0.14;
      const travel = THREE.MathUtils.clamp(baseOffset + (p - 0.14) * 1.45, 0.02, 0.98);
      curve.getPointAt(travel, _point);
      curve.getTangentAt(travel, _tangent);

      // Scene 03 target gallery alignment in front of camera
      const spreadX = deviceTier === 'mobile' ? 0.68 : 1.38;
      const colOffset = idx - (total - 1) / 2;
      _galleryPos.set(
        colOffset * spreadX,
        deviceTier === 'mobile' ? (idx % 2 === 0 ? 0.55 : -0.45) : Math.abs(colOffset) * -0.14 + 0.15,
        deviceTier === 'mobile' ? -1.4 - Math.abs(colOffset) * 0.4 : -0.6 - Math.abs(colOffset) * 0.35
      );

      _point.lerp(_galleryPos, detach);

      frag.position.x = THREE.MathUtils.damp(frag.position.x, _point.x, 6.5, dt);
      frag.position.y = THREE.MathUtils.damp(frag.position.y, _point.y, 6.5, dt);
      frag.position.z = THREE.MathUtils.damp(frag.position.z, _point.z, 6.5, dt);

      // Rotate toward tangent on ribbon, then orient cleanly forward in gallery formation
      _lookTarget.copy(frag.position).add(_tangent);
      const targetRotY = THREE.MathUtils.lerp(Math.atan2(_tangent.x, _tangent.z) * 0.45, -colOffset * 0.12, detach);
      const targetRotX = THREE.MathUtils.lerp(_tangent.y * -0.35, 0.0, detach);
      frag.rotation.y = THREE.MathUtils.damp(frag.rotation.y, targetRotY, 5.5, dt);
      frag.rotation.x = THREE.MathUtils.damp(frag.rotation.x, targetRotX, 5.5, dt);

      const scaleBase = deviceTier === 'mobile' ? 0.64 : 0.92;
      const targetScale = scaleBase * visibility * (0.85 + 0.25 * detach);
      frag.scale.setScalar(THREE.MathUtils.damp(frag.scale.x, targetScale, 6, dt));
    });
  });

  return (
    <group ref={groupRef}>
      {/* Continuous ribbon spline */}
      <mesh geometry={tubeGeo} material={ribbonShader} />

      {/* 5 Project Fragments riding & detaching from the ribbon */}
      {PROJECTS.map((project, idx) => (
        <group
          key={project.id}
          ref={(el) => {
            fragmentRefs.current[idx] = el;
          }}
        >
          {/* Brushed metal frame backing */}
          <mesh material={frameMat} position={[0, 0, -0.02]}>
            <boxGeometry args={[1.38, 0.98, 0.032]} />
          </mesh>
          {/* Project visual surface */}
          <mesh position={[0, 0, 0.005]}>
            <planeGeometry args={[1.28, 0.88]} />
            <meshBasicMaterial map={projectTextures[idx]} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
