import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { DeviceTier } from '../../hooks/useExperienceState';

interface SignatureSculptureProps {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  deviceTier: DeviceTier;
  introProgressRef: React.MutableRefObject<number>;
}

const _targetPos = new THREE.Vector3();

/**
 * Custom 7-part architectural 3D sculpture acting as MEENDEV's signature symbol.
 * Unfolds on arrival, responds to pointer movement, and transforms across all 6 scenes.
 */
export const SignatureSculpture: React.FC<SignatureSculptureProps> = ({
  scrollProgressRef,
  pointerRef,
  deviceTier,
  introProgressRef,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const knotRef = useRef<THREE.Mesh>(null);
  const ringOuterRef = useRef<THREE.Mesh>(null);
  const ringInnerRef = useRef<THREE.Mesh>(null);
  const bladesRef = useRef<THREE.Group>(null);

  const segments = deviceTier === 'mobile' ? 48 : 96;

  // Custom fresnel rim shader for the inner core energy envelope
  const coreShaderMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uReveal: { value: 0 },
        uColorViolet: { value: new THREE.Color('#7770E8') },
        uColorIce: { value: new THREE.Color('#A7DDE1') },
        uColorObsidian: { value: new THREE.Color('#090A0F') },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        uniform float uTime;
        void main() {
          vec3 pos = position;
          float pulse = sin(pos.y * 4.0 + uTime * 1.4) * 0.018;
          pos += normal * pulse;
          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          vViewPos = -mvPos.xyz;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        uniform float uReveal;
        uniform vec3 uColorViolet;
        uniform vec3 uColorIce;
        uniform vec3 uColorObsidian;
        void main() {
          vec3 viewDir = normalize(vViewPos);
          float fresnel = pow(1.0 - max(dot(viewDir, normalize(vNormal)), 0.0), 2.8);
          vec3 rim = mix(uColorViolet, uColorIce, smoothstep(0.35, 0.95, fresnel));
          vec3 col = mix(uColorObsidian * 1.6, rim, fresnel * (0.45 + 0.55 * uReveal));
          gl_FragColor = vec4(col, 0.96);
        }
      `,
    });
  }, []);

  // Custom brushed metal and smoked glass materials
  const materials = useMemo(() => {
    const titanium = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#272B3C'),
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.65,
      clearcoatRoughness: 0.25,
    });
    const smokedGlass = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#131624'),
      metalness: 0.15,
      roughness: 0.12,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const iceTrim = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#A7DDE1'),
      emissive: new THREE.Color('#7770E8'),
      emissiveIntensity: 0.45,
      metalness: 0.7,
      roughness: 0.25,
    });
    return { titanium, smokedGlass, iceTrim };
  }, []);

  // Extruded prism blade geometry for architectural fins around the core
  const bladeGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.58);
    shape.lineTo(0.14, 0);
    shape.lineTo(0, 0.58);
    shape.lineTo(-0.07, 0.22);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
  }, []);

  useFrame((state, delta) => {
    const root = rootRef.current;
    if (!root) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = scrollProgressRef.current;
    const intro = introProgressRef.current;

    coreShaderMat.uniforms.uTime.value = t;
    coreShaderMat.uniforms.uReveal.value = intro;

    // Scene choreography for sculpture anchor position & scale
    let tx = deviceTier === 'mobile' ? 0 : -1.55;
    let ty = deviceTier === 'mobile' ? 0.55 : 0.05;
    let tz = -0.4;
    let targetScale = deviceTier === 'mobile' ? 0.72 : 1.0;
    let expansion = 0.0;

    if (p < 0.16) {
      // Scene 01: Arrival unfolding
      const k = p / 0.16;
      tx = THREE.MathUtils.lerp(deviceTier === 'mobile' ? 0 : -1.55, 0, k);
      ty = THREE.MathUtils.lerp(deviceTier === 'mobile' ? 0.55 : 0.05, 0.1, k);
      tz = THREE.MathUtils.lerp(-0.4, -1.4, k);
      expansion = THREE.MathUtils.lerp(0.15, 0.45, intro);
    } else if (p < 0.38) {
      // Scene 02: Moving world - sculpture opens behind opposing typography
      const k = (p - 0.16) / 0.22;
      tx = THREE.MathUtils.lerp(0, 1.3, k);
      ty = THREE.MathUtils.lerp(0.1, 0.2, k);
      tz = THREE.MathUtils.lerp(-1.4, -2.6, k);
      expansion = THREE.MathUtils.lerp(0.45, 0.85, k);
    } else if (p < 0.68) {
      // Scene 03 & 04: Transformation & Work - architectural framing halo in depth
      const k = (p - 0.38) / 0.3;
      tx = THREE.MathUtils.lerp(1.3, 0, k);
      ty = THREE.MathUtils.lerp(0.2, 0.35, k);
      tz = THREE.MathUtils.lerp(-2.6, -4.6, k);
      targetScale = THREE.MathUtils.lerp(deviceTier === 'mobile' ? 0.72 : 1.0, 1.35, k);
      expansion = 1.0;
    } else if (p < 0.84) {
      // Scene 05: About - quieter, serene backdrop behind portrait
      const k = (p - 0.68) / 0.16;
      tx = THREE.MathUtils.lerp(0, -1.8, k);
      ty = THREE.MathUtils.lerp(0.35, 0.0, k);
      tz = THREE.MathUtils.lerp(-4.6, -3.2, k);
      targetScale = THREE.MathUtils.lerp(1.35, 0.88, k);
      expansion = THREE.MathUtils.lerp(1.0, 0.3, k);
    } else {
      // Scene 06: Final portal opening
      const k = (p - 0.84) / 0.16;
      tx = THREE.MathUtils.lerp(-1.8, 0, k);
      ty = THREE.MathUtils.lerp(0.0, 0.1, k);
      tz = THREE.MathUtils.lerp(-3.2, -1.8, k);
      targetScale = THREE.MathUtils.lerp(0.88, 1.25, k);
      expansion = THREE.MathUtils.lerp(0.3, 1.15, k);
    }

    _targetPos.set(tx, ty, tz);
    root.position.x = THREE.MathUtils.damp(root.position.x, _targetPos.x, 4.5, dt);
    root.position.y = THREE.MathUtils.damp(root.position.y, _targetPos.y, 4.5, dt);
    root.position.z = THREE.MathUtils.damp(root.position.z, _targetPos.z, 4.5, dt);

    const introScale = 0.45 + 0.55 * intro;
    const finalScale = targetScale * introScale;
    root.scale.x = THREE.MathUtils.damp(root.scale.x, finalScale, 4.5, dt);
    root.scale.y = THREE.MathUtils.damp(root.scale.y, finalScale, 4.5, dt);
    root.scale.z = THREE.MathUtils.damp(root.scale.z, finalScale, 4.5, dt);

    // Pointer-responsive architectural tilt
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;
    root.rotation.y = THREE.MathUtils.damp(root.rotation.y, px * 0.45 + p * Math.PI * 1.6, 3.8, dt);
    root.rotation.x = THREE.MathUtils.damp(root.rotation.x, -py * 0.32 + Math.sin(t * 0.3) * 0.06, 3.8, dt);

    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.22;
      coreRef.current.rotation.z = t * 0.14;
    }
    if (knotRef.current) {
      knotRef.current.rotation.x = t * 0.18 + p * 3.1;
      knotRef.current.rotation.y = -t * 0.25;
      const kScale = 1.0 + expansion * 0.28;
      knotRef.current.scale.setScalar(THREE.MathUtils.damp(knotRef.current.scale.x, kScale, 4, dt));
    }
    if (ringOuterRef.current) {
      ringOuterRef.current.rotation.z = t * 0.16 + p * 4.0;
      ringOuterRef.current.rotation.x = Math.PI * 0.32 + p * 1.4;
      const rScale = 1.0 + expansion * 0.35;
      ringOuterRef.current.scale.setScalar(THREE.MathUtils.damp(ringOuterRef.current.scale.x, rScale, 4, dt));
    }
    if (ringInnerRef.current) {
      ringInnerRef.current.rotation.y = -t * 0.28 - p * 3.5;
      ringInnerRef.current.rotation.z = Math.PI * 0.25;
    }
    if (bladesRef.current) {
      bladesRef.current.rotation.y = t * 0.12 - p * 2.2;
      bladesRef.current.children.forEach((child, idx) => {
        const angle = (idx / 4) * Math.PI * 2;
        const radius = 1.15 + expansion * 0.65;
        child.position.x = THREE.MathUtils.damp(child.position.x, Math.cos(angle) * radius, 4.5, dt);
        child.position.z = THREE.MathUtils.damp(child.position.z, Math.sin(angle) * radius, 4.5, dt);
        child.rotation.y = -angle + Math.PI * 0.5;
      });
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, -0.4]}>
      {/* 1. Faceted Obsidian & Fresnel Inner Core */}
      <mesh ref={coreRef} material={coreShaderMat}>
        <icosahedronGeometry args={[0.56, 2]} />
      </mesh>

      {/* 2. Continuous Architectural Torus-Knot Spine */}
      <mesh ref={knotRef} material={materials.titanium}>
        <torusKnotGeometry args={[0.92, 0.048, segments, 14, 2, 3]} />
      </mesh>

      {/* 3. Outer Brushed Titanium Gimbal Ring */}
      <mesh ref={ringOuterRef} material={materials.titanium}>
        <torusGeometry args={[1.42, 0.022, 16, segments]} />
      </mesh>

      {/* 4. Inner Ice-Lit Precision Halo */}
      <mesh ref={ringInnerRef} material={materials.iceTrim}>
        <torusGeometry args={[1.12, 0.011, 12, segments]} />
      </mesh>

      {/* 5-8. Four Smoked-Glass Architectural Prism Blades */}
      <group ref={bladesRef}>
        {[0, 1, 2, 3].map((idx) => {
          const angle = (idx / 4) * Math.PI * 2;
          return (
            <mesh
              key={idx}
              geometry={bladeGeo}
              material={materials.smokedGlass}
              position={[Math.cos(angle) * 1.25, 0, Math.sin(angle) * 1.25]}
              rotation={[0, -angle + Math.PI * 0.5, 0.14]}
            />
          );
        })}
      </group>
    </group>
  );
};
