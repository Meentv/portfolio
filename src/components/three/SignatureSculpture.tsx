import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { DeviceTier } from '../../hooks/useExperienceState';
import { computeSafeTangents, createProceduralTextures } from './proceduralTextures';

interface SignatureSculptureProps {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  deviceTier: DeviceTier;
  isSoftwareGl: boolean;
  introProgressRef: React.MutableRefObject<number>;
}

const _dummy = new THREE.Object3D();

/**
 * Multi-part hard-surface Kinetic Reality Aperture:
 * 1. Fresnel-modulated obsidian energy core inside a Lathe optical crystal shroud
 * 2. Machined Lathe titanium collet housing with procedural brushed normal & roughness maps
 * 3. Interlocking bevelled gyro-armature + 12 instanced perimeter calibration pins
 * 4. 6 chamfered smoked-glass aperture blades with luminous trim channels
 */
export const SignatureSculpture: React.FC<SignatureSculptureProps> = ({
  scrollProgressRef,
  pointerRef,
  deviceTier,
  isSoftwareGl,
  introProgressRef,
}) => {
  const { gl } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const shroudRef = useRef<THREE.Mesh>(null);
  const knotRef = useRef<THREE.Mesh>(null);
  const ringOuterRef = useRef<THREE.Group>(null);
  const ringInnerRef = useRef<THREE.Mesh>(null);
  const pinsRef = useRef<THREE.InstancedMesh>(null);
  const bladesRef = useRef<THREE.Group>(null);

  const [hovered, setHovered] = useState(false);
  const pulseRef = useRef(0);

  const segments = deviceTier === 'mobile' ? 48 : 96;

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  const textures = useMemo(() => {
    return createProceduralTextures(gl.capabilities.getMaxAnisotropy());
  }, [gl]);

  const coreShaderMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uReveal: { value: 0 },
        uPulse: { value: 0 },
        uColorViolet: { value: new THREE.Color('#7770E8') },
        uColorIce: { value: new THREE.Color('#A7DDE1') },
        uColorObsidian: { value: new THREE.Color('#090A0F') },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        uniform float uTime;
        uniform float uPulse;
        void main() {
          vec3 pos = position;
          float wave = sin(pos.y * 4.5 + uTime * 1.6) * (0.016 + uPulse * 0.042);
          pos += normal * wave;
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
        uniform float uPulse;
        uniform vec3 uColorViolet;
        uniform vec3 uColorIce;
        uniform vec3 uColorObsidian;
        void main() {
          vec3 viewDir = normalize(vViewPos);
          float fresnel = pow(1.0 - max(dot(viewDir, normalize(vNormal)), 0.0), 2.4);
          vec3 rim = mix(uColorViolet, uColorIce, smoothstep(0.2, 0.9, fresnel + uPulse * 0.35));
          vec3 col = mix(uColorObsidian * 1.5, rim, fresnel * (0.5 + 0.5 * uReveal + uPulse * 0.45));
          gl_FragColor = vec4(col, 0.98);
        }
      `,
    });
  }, []);

  const materials = useMemo(() => {
    const brushedTitanium = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#30364C'),
      metalness: 0.94,
      roughness: 0.24,
      normalMap: textures.brushedNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughnessMap: textures.brushedRoughness,
      anisotropy: 0.85,
      anisotropyRotation: Math.PI * 0.25,
      clearcoat: 0.65,
      clearcoatRoughness: 0.22,
    });

    const darkObsidianMetal = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#131622'),
      metalness: 0.45,
      roughness: 0.68,
      normalMap: textures.archPanelNormal,
      normalScale: new THREE.Vector2(0.25, 0.25),
    });

    const opticalGlass = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#C8E9EE'),
      metalness: 0.02,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 1.0,
      ior: 1.56,
      thickness: 1.1,
      attenuationColor: new THREE.Color('#7770E8'),
      attenuationDistance: 2.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      depthWrite: false,
    });

    const smokedGlass = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#141826'),
      metalness: 0.18,
      roughness: 0.14,
      transparent: true,
      opacity: 0.82,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
    });

    const iceTrim = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#A7DDE1'),
      emissive: new THREE.Color('#7770E8'),
      emissiveIntensity: 0.72,
      metalness: 0.75,
      roughness: 0.22,
    });

    return { brushedTitanium, darkObsidianMetal, opticalGlass, smokedGlass, iceTrim };
  }, [textures, isSoftwareGl]);

  // Sculpted Lathe Optical Lens Shroud & Machined Turbine Collet
  const { opticalShroudGeo, turbineColletGeo, bladeGeo, outerBracketGeo } = useMemo(() => {
    const shroudPts = [
      new THREE.Vector2(0.01, -0.74),
      new THREE.Vector2(0.42, -0.68),
      new THREE.Vector2(0.66, -0.42),
      new THREE.Vector2(0.72, 0.0),
      new THREE.Vector2(0.66, 0.42),
      new THREE.Vector2(0.42, 0.68),
      new THREE.Vector2(0.01, 0.74),
    ];
    const shroud = new THREE.LatheGeometry(shroudPts, deviceTier === 'mobile' ? 28 : 48);

    const colletPts = [
      new THREE.Vector2(0.76, -0.22),
      new THREE.Vector2(0.94, -0.22),
      new THREE.Vector2(0.98, -0.14),
      new THREE.Vector2(0.92, -0.06),
      new THREE.Vector2(0.92, 0.06),
      new THREE.Vector2(0.98, 0.14),
      new THREE.Vector2(0.94, 0.22),
      new THREE.Vector2(0.76, 0.22),
    ];
    const collet = computeSafeTangents(
      new THREE.LatheGeometry(colletPts, deviceTier === 'mobile' ? 32 : 56)
    );

    // Multi-step bevelled hard-surface aperture blade
    const bShape = new THREE.Shape();
    bShape.moveTo(-0.04, -0.62);
    bShape.lineTo(0.14, -0.42);
    bShape.lineTo(0.22, 0.0);
    bShape.lineTo(0.12, 0.46);
    bShape.lineTo(-0.05, 0.62);
    bShape.lineTo(-0.12, 0.28);
    bShape.lineTo(-0.09, -0.28);
    bShape.closePath();

    const rawBlade = new THREE.ExtrudeGeometry(bShape, {
      depth: 0.048,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.016,
      bevelSegments: 3,
    });
    rawBlade.center();
    const blade = computeSafeTangents(rawBlade);

    // Chamfered architectural gimbal arc bracket
    const arcShape = new THREE.Shape();
    arcShape.absarc(0, 0, 1.44, -0.42, 0.42, false);
    arcShape.absarc(0, 0, 1.28, 0.42, -0.42, true);
    arcShape.closePath();
    const rawBracket = new THREE.ExtrudeGeometry(arcShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 2,
    });
    rawBracket.translate(0, 0, -0.04);
    const bracket = computeSafeTangents(rawBracket);

    return {
      opticalShroudGeo: shroud,
      turbineColletGeo: collet,
      bladeGeo: blade,
      outerBracketGeo: bracket,
    };
  }, [deviceTier]);

  const pinGeo = useMemo(() => new THREE.CylinderGeometry(0.018, 0.024, 0.11, 10), []);

  useEffect(() => {
    if (pinsRef.current) {
      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2;
        const r = 1.38;
        _dummy.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
        _dummy.rotation.set(0, 0, angle - Math.PI * 0.5);
        _dummy.scale.setScalar(1);
        _dummy.updateMatrix();
        pinsRef.current.setMatrixAt(i, _dummy.matrix);
      }
      pinsRef.current.instanceMatrix.needsUpdate = true;
      pinsRef.current.frustumCulled = false;
    }

    return () => {
      textures.dispose();
      coreShaderMat.dispose();
      materials.brushedTitanium.dispose();
      materials.darkObsidianMetal.dispose();
      materials.opticalGlass.dispose();
      materials.smokedGlass.dispose();
      materials.iceTrim.dispose();
      opticalShroudGeo.dispose();
      turbineColletGeo.dispose();
      bladeGeo.dispose();
      outerBracketGeo.dispose();
      pinGeo.dispose();
    };
  }, [
    textures,
    coreShaderMat,
    materials,
    opticalShroudGeo,
    turbineColletGeo,
    bladeGeo,
    outerBracketGeo,
    pinGeo,
  ]);

  useFrame((state, delta) => {
    const root = rootRef.current;
    if (!root) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = scrollProgressRef.current;
    const intro = introProgressRef.current;

    pulseRef.current = THREE.MathUtils.damp(pulseRef.current, hovered ? 0.45 : 0, 4.5, dt);

    coreShaderMat.uniforms.uTime.value = t;
    coreShaderMat.uniforms.uReveal.value = intro;
    coreShaderMat.uniforms.uPulse.value = pulseRef.current;

    const atelierBlend = THREE.MathUtils.smoothstep(p, 0.65, 0.82);
    const tx = THREE.MathUtils.lerp(deviceTier === 'mobile' ? 0 : -1.55, -2.0, atelierBlend);
    const ty = THREE.MathUtils.lerp(deviceTier === 'mobile' ? 0.45 : 0.05, 0.1, atelierBlend);
    const tz = THREE.MathUtils.lerp(1.0, -28.0, atelierBlend);

    root.position.x = THREE.MathUtils.damp(root.position.x, tx, 5, dt);
    root.position.y = THREE.MathUtils.damp(root.position.y, ty, 5, dt);
    root.position.z = THREE.MathUtils.damp(root.position.z, tz, 5, dt);

    const baseScale = (deviceTier === 'mobile' ? 0.68 : 0.96) * (0.45 + 0.55 * intro);
    root.scale.setScalar(THREE.MathUtils.damp(root.scale.x, baseScale, 5, dt));

    const px = pointerRef.current.x;
    const py = pointerRef.current.y;
    root.rotation.y = THREE.MathUtils.damp(root.rotation.y, px * 0.52 + p * Math.PI * 1.4, 4, dt);
    root.rotation.x = THREE.MathUtils.damp(root.rotation.x, -py * 0.36 + Math.sin(t * 0.3) * 0.05, 4, dt);

    const expansion = 0.25 + intro * 0.3 + pulseRef.current * 0.65;

    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.26;
      coreRef.current.rotation.z = t * 0.15;
    }
    if (shroudRef.current) {
      shroudRef.current.rotation.y = -t * 0.14;
    }
    if (knotRef.current) {
      knotRef.current.rotation.x = t * 0.2 + p * 2.5;
      knotRef.current.rotation.y = -t * 0.28;
    }
    if (ringOuterRef.current) {
      ringOuterRef.current.rotation.z = t * 0.18 + p * 3.5;
      ringOuterRef.current.rotation.x = Math.PI * 0.32;
    }
    if (ringInnerRef.current) {
      ringInnerRef.current.rotation.y = -t * 0.3;
    }
    if (bladesRef.current) {
      bladesRef.current.rotation.y = t * 0.15;
      bladesRef.current.children.forEach((child, idx) => {
        const angle = (idx / 6) * Math.PI * 2;
        const radius = 1.12 + expansion * 0.48;
        child.position.x = THREE.MathUtils.damp(child.position.x, Math.cos(angle) * radius, 5, dt);
        child.position.z = THREE.MathUtils.damp(child.position.z, Math.sin(angle) * radius, 5, dt);
        child.rotation.y = -angle + Math.PI * 0.5;
      });
    }
  });

  return (
    <group
      ref={rootRef}
      position={[0, 0, 1.0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        pulseRef.current = 1.0;
      }}
    >
      {/* 1. Core + Optical Crystal Shroud */}
      <mesh ref={coreRef} material={coreShaderMat}>
        <icosahedronGeometry args={[0.46, 2]} />
      </mesh>
      <mesh
        ref={shroudRef}
        geometry={opticalShroudGeo}
        material={materials.opticalGlass}
        renderOrder={2}
      />

      {/* 2. Machined Lathe Titanium Collet */}
      <mesh
        geometry={turbineColletGeo}
        material={materials.darkObsidianMetal}
        rotation={[Math.PI * 0.5, 0, 0]}
      />

      {/* 3. Precision Filament & Inner Luminous Ring */}
      <mesh ref={knotRef} material={materials.brushedTitanium}>
        <torusKnotGeometry args={[0.88, 0.036, segments, 14, 2, 3]} />
      </mesh>
      <mesh ref={ringInnerRef} material={materials.iceTrim}>
        <torusGeometry args={[1.08, 0.014, 12, segments]} />
      </mesh>

      {/* 4. Outer Calibrated Brushed-Titanium Gimbal Assembly + 12 Fastener Pins */}
      <group ref={ringOuterRef}>
        <mesh material={materials.brushedTitanium}>
          <torusGeometry args={[1.38, 0.034, 16, segments]} />
        </mesh>
        <mesh geometry={outerBracketGeo} material={materials.darkObsidianMetal} />
        <mesh
          geometry={outerBracketGeo}
          material={materials.darkObsidianMetal}
          rotation={[0, 0, Math.PI]}
        />
        <instancedMesh ref={pinsRef} args={[pinGeo, materials.iceTrim, 12]} />
      </group>

      {/* 5. Six Bevelled Smoked-Glass Aperture Blades with Titanium Spine */}
      <group ref={bladesRef}>
        {[0, 1, 2, 3, 4, 5].map((idx) => {
          const angle = (idx / 6) * Math.PI * 2;
          return (
            <group
              key={idx}
              position={[Math.cos(angle) * 1.24, 0, Math.sin(angle) * 1.24]}
              rotation={[0, -angle + Math.PI * 0.5, 0.14]}
            >
              <mesh geometry={bladeGeo} material={materials.smokedGlass} />
              <mesh position={[0.04, 0, 0.036]} material={materials.iceTrim}>
                <boxGeometry args={[0.016, 0.86, 0.016]} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
};
