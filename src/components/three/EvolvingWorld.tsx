import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import type { DeviceTier } from '../../hooks/useExperienceState';
import { PROJECTS } from '../../data/portfolioData';
import { computeSafeTangents, createProceduralTextures } from './proceduralTextures';

interface EvolvingWorldProps {
  scrollProgressRef: React.MutableRefObject<number>;
  deviceTier: DeviceTier;
  isSoftwareGl: boolean;
  introProgressRef: React.MutableRefObject<number>;
  accentHex: string;
}

const _dummy = new THREE.Object3D();
const _targetAccent = new THREE.Color();

/**
 * Full-depth 3D Spatial Foundry corridor (z = +4 to z = -40):
 * - RoomEnvironment IBL + RectAreaLight studio softboxes (skipped on software WebGL)
 * - 20 chamfered ExtrudeGeometry architectural gantry ribs with machined panel normals
 * - 5 stepped Lathe monolith pedestals grounded with contact shadows in the Assembly Rotunda
 * - Continuous GLSL wave-grid deck + overhead volumetric shafts
 * - Scene 06 Architectural Iris Gate with octagonal extruded casing and light beam
 */
export const EvolvingWorld: React.FC<EvolvingWorldProps> = ({
  scrollProgressRef,
  deviceTier,
  isSoftwareGl,
  introProgressRef,
  accentHex,
}) => {
  const { gl, scene } = useThree();
  const ribsRef = useRef<THREE.InstancedMesh>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const irisGroupRef = useRef<THREE.Group>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const accentLightRef = useRef<THREE.PointLight>(null);
  const softboxTopRef = useRef<THREE.RectAreaLight>(null);

  const ribCount = deviceTier === 'mobile' ? 12 : 20;
  const particleCount = deviceTier === 'mobile' ? 55 : deviceTier === 'tablet' ? 95 : 150;

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
    }
    return () => {
      scene.environment = null;
      envTarget.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, isSoftwareGl]);

  const textures = useMemo(() => {
    return createProceduralTextures(gl.capabilities.getMaxAnisotropy());
  }, [gl]);

  // Continuous GLSL architectural bridge & horizon grid shader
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
        void main() {
          vUv = uv;
          vec3 pos = position;
          float ripple = sin(pos.x * 0.55 + uTime * 0.45) * cos(pos.y * 0.35 - uTime * 0.3) * 0.14;
          pos.z += ripple;
          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          vDist = length(mvPos.xyz);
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
          vec2 scaled = vec2(vUv.x * 24.0, vUv.y * 64.0);
          vec2 grid = abs(fract(scaled - 0.5) - 0.5) / fwidth(scaled);
          float line = min(grid.x, grid.y);
          float gridAlpha = 1.0 - min(line, 1.0);
          float centerTrack = 1.0 - smoothstep(0.08, 0.48, abs(vUv.x - 0.5));
          float depthFade = 1.0 - smoothstep(6.0, 28.0, vDist);
          vec3 col = mix(uViolet, uIce, clamp(uScroll * 1.15, 0.0, 1.0));
          float alpha = gridAlpha * (0.25 + 0.75 * centerTrack) * depthFade * 0.28 * uReveal;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, []);

  // Chamfered architectural gantry rib geometry (replacing plain boxGeometry)
  const ribGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.42, -0.5);
    s.lineTo(0.42, -0.5);
    s.lineTo(0.5, -0.34);
    s.lineTo(0.28, -0.14);
    s.lineTo(0.28, 0.14);
    s.lineTo(0.5, 0.34);
    s.lineTo(0.42, 0.5);
    s.lineTo(-0.42, 0.5);
    s.lineTo(-0.5, 0.34);
    s.lineTo(-0.28, 0.14);
    s.lineTo(-0.28, -0.14);
    s.lineTo(-0.5, -0.34);
    s.closePath();

    const rawGeo = new THREE.ExtrudeGeometry(s, {
      depth: 0.9,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.06,
      bevelSegments: 3,
    });
    rawGeo.center();
    return computeSafeTangents(rawGeo);
  }, []);

  const ribMat = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#191D2C'),
      metalness: 0.88,
      roughness: 0.28,
      normalMap: textures.archPanelNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughnessMap: textures.brushedRoughness,
      clearcoat: 0.55,
      clearcoatRoughness: 0.24,
    });
  }, [textures]);

  // Sculpted Lathe Rotunda Pedestal + Titanium Collar
  const { pedestalBaseGeo, pedestalCollarGeo, pedestalRingGeo } = useMemo(() => {
    const basePts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.68, 0.0),
      new THREE.Vector2(0.64, 0.14),
      new THREE.Vector2(0.46, 0.22),
      new THREE.Vector2(0.42, 1.38),
      new THREE.Vector2(0.52, 1.48),
      new THREE.Vector2(0.52, 1.58),
      new THREE.Vector2(0.0, 1.58),
    ];
    const base = computeSafeTangents(new THREE.LatheGeometry(basePts, 24));

    const collarPts = [
      new THREE.Vector2(0.43, 1.32),
      new THREE.Vector2(0.56, 1.36),
      new THREE.Vector2(0.56, 1.46),
      new THREE.Vector2(0.44, 1.50),
    ];
    const collar = computeSafeTangents(new THREE.LatheGeometry(collarPts, 24));

    const ring = new THREE.TorusGeometry(0.56, 0.015, 10, 32);
    return { pedestalBaseGeo: base, pedestalCollarGeo: collar, pedestalRingGeo: ring };
  }, []);

  const obsidianStoneMat = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color('#10121C'),
      metalness: 0.22,
      roughness: 0.76,
      normalMap: textures.archPanelNormal,
      normalScale: new THREE.Vector2(0.2, 0.2),
    });
  }, [textures]);

  const brushedCollarMat = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#30364D'),
      metalness: 0.94,
      roughness: 0.2,
      normalMap: textures.brushedNormal,
      normalScale: new THREE.Vector2(0.3, 0.3),
      anisotropy: 0.85,
      clearcoat: 0.65,
    });
  }, [textures]);

  // Volumetric shaft shader for Blender-style atmospheric light cones
  const beamMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uColor: { value: new THREE.Color('#7770E8') },
        uOpacity: { value: 0.14 },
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
        uniform vec3 uColor;
        uniform float uOpacity;
        void main() {
          float fadeY = smoothstep(0.0, 0.85, vUv.y) * (1.0 - smoothstep(0.85, 1.0, vUv.y));
          float radial = sin(vUv.x * 3.14159265);
          gl_FragColor = vec4(uColor, fadeY * radial * uOpacity);
        }
      `,
    });
  }, []);

  // Scene 06 Architectural Iris Gate outer bevelled casing + interlocking blades
  const { irisOuterCasingGeo, irisBladeGeo } = useMemo(() => {
    const outer = new THREE.Shape();
    const rOut = 3.2;
    const rIn = 2.65;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const x = Math.cos(a) * rOut;
      const y = Math.sin(a) * rOut;
      if (i === 0) outer.moveTo(x, y);
      else outer.lineTo(x, y);
    }
    outer.closePath();

    const hole = new THREE.Path();
    hole.absarc(0, 0, rIn, 0, Math.PI * 2, true);
    outer.holes.push(hole);

    const rawCasing = new THREE.ExtrudeGeometry(outer, {
      depth: 0.32,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 3,
    });
    rawCasing.translate(0, 0, -0.16);
    const casing = computeSafeTangents(rawCasing);

    const bShape = new THREE.Shape();
    bShape.moveTo(0, 0);
    bShape.lineTo(1.75, 0.35);
    bShape.lineTo(2.15, -0.75);
    bShape.lineTo(0.35, -0.95);
    bShape.closePath();
    const blade = computeSafeTangents(
      new THREE.ExtrudeGeometry(bShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.018,
        bevelSegments: 3,
      })
    );

    return { irisOuterCasingGeo: casing, irisBladeGeo: blade };
  }, []);

  const irisBladeMat = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#1B2032'),
      metalness: 0.92,
      roughness: 0.22,
      normalMap: textures.brushedNormal,
      normalScale: new THREE.Vector2(0.3, 0.3),
      anisotropy: 0.8,
      clearcoat: 0.85,
    });
  }, [textures]);

  const particleGeo = useMemo(() => new THREE.OctahedronGeometry(0.024, 0), []);
  const particleMat = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      color: new THREE.Color('#A7DDE1'),
      transparent: true,
      opacity: 0.5,
    });
  }, []);

  const particleSeeds = useMemo(() => {
    return Array.from({ length: particleCount }, (_, i) => ({
      x: (((i * 73) % 100) / 100) * 16 - 8,
      y: (((i * 41) % 100) / 100) * 9 - 4.5,
      z: -(((i * 29) % 100) / 100) * 42 + 4,
      speed: 0.18 + ((i * 17) % 10) * 0.035,
      scale: 0.55 + ((i * 13) % 10) * 0.08,
    }));
  }, [particleCount]);

  // Grounded Rotunda Pedestal coordinates matching EndlessRibbon's 5-monolith arc at z = -13.5
  const rotundaPedestals = useMemo(() => {
    const total = PROJECTS.length;
    const arcRadius = deviceTier === 'mobile' ? 2.4 : 4.2;
    return PROJECTS.map((proj, idx) => {
      const colOffset = idx - (total - 1) / 2;
      const arcAngle = colOffset * 0.34;
      return {
        id: proj.id,
        accent: proj.accentColor,
        x: Math.sin(arcAngle) * arcRadius,
        z: -13.5 + (1 - Math.cos(arcAngle)) * 1.8,
      };
    });
  }, [deviceTier]);

  useEffect(() => {
    if (ribsRef.current) ribsRef.current.frustumCulled = false;
    if (particlesRef.current) particlesRef.current.frustumCulled = false;
    return () => {
      textures.dispose();
      floorShaderMat.dispose();
      ribGeo.dispose();
      ribMat.dispose();
      pedestalBaseGeo.dispose();
      pedestalCollarGeo.dispose();
      pedestalRingGeo.dispose();
      obsidianStoneMat.dispose();
      brushedCollarMat.dispose();
      beamMat.dispose();
      irisOuterCasingGeo.dispose();
      irisBladeGeo.dispose();
      irisBladeMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
    };
  }, [
    textures,
    floorShaderMat,
    ribGeo,
    ribMat,
    pedestalBaseGeo,
    pedestalCollarGeo,
    pedestalRingGeo,
    obsidianStoneMat,
    brushedCollarMat,
    beamMat,
    irisOuterCasingGeo,
    irisBladeGeo,
    irisBladeMat,
    particleGeo,
    particleMat,
  ]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = scrollProgressRef.current;
    const intro = introProgressRef.current;

    floorShaderMat.uniforms.uTime.value = t;
    floorShaderMat.uniforms.uScroll.value = p;
    floorShaderMat.uniforms.uReveal.value = intro;

    if (keyLightRef.current) {
      keyLightRef.current.position.z = 5 - p * 36;
      keyLightRef.current.intensity = 1.75 * (0.35 + 0.65 * intro);
    }

    if (softboxTopRef.current) {
      softboxTopRef.current.position.z = 2 - p * 35;
    }

    if (accentLightRef.current) {
      _targetAccent.set(accentHex);
      accentLightRef.current.color.lerp(_targetAccent, 1 - Math.exp(-3.5 * dt));
      accentLightRef.current.position.z = -1 - p * 34;
      beamMat.uniforms.uColor.value.copy(accentLightRef.current.color);
    }

    // Architectural bevelled gantry ribs lining the corridor from z=+1.5 to z=-36
    if (ribsRef.current) {
      for (let i = 0; i < ribCount; i++) {
        const pairIdx = Math.floor(i / 2);
        const side = i % 2 === 0 ? -1 : 1;
        const z = 1.5 - pairIdx * 3.8;
        const proximity = Math.max(0, 1 - Math.abs(z - (5.2 - p * 36.7)) / 12);
        const spread = 3.55 + proximity * 0.95;

        _dummy.position.set(side * spread, 0.1 + Math.sin(pairIdx * 0.6 + p * 3.2) * 0.35, z);
        _dummy.rotation.set(
          proximity * 0.12 * side,
          side * (0.2 + proximity * 0.22),
          side * (0.12 - proximity * 0.06)
        );
        const h = (2.8 + (pairIdx % 3) * 0.6) * (0.45 + 0.55 * intro);
        _dummy.scale.set(0.32, h, 0.65);
        _dummy.updateMatrix();
        ribsRef.current.setMatrixAt(i, _dummy.matrix);
      }
      ribsRef.current.instanceMatrix.needsUpdate = true;
    }

    // Scene 06 Architectural Iris Gate mechanically rotates open as visitor reaches bottom
    if (irisGroupRef.current) {
      const gateOpen = THREE.MathUtils.smoothstep(p, 0.82, 0.98);
      irisGroupRef.current.rotation.z = t * 0.08 + gateOpen * 0.85;
      irisGroupRef.current.children.forEach((blade, idx) => {
        const baseAngle = (idx / 8) * Math.PI * 2;
        const radius = 0.35 + gateOpen * 2.1;
        blade.position.x = Math.cos(baseAngle) * radius;
        blade.position.y = Math.sin(baseAngle) * radius;
        blade.rotation.z = baseAngle + gateOpen * 0.48;
      });
    }

    // Spatial dust motes across corridor depth
    if (particlesRef.current) {
      for (let i = 0; i < particleCount; i++) {
        const seed = particleSeeds[i];
        const y = seed.y + Math.sin(t * seed.speed + i) * 0.35;
        _dummy.position.set(seed.x, y, seed.z);
        _dummy.rotation.set(t * 0.25, t * 0.35, 0);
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
      <fogExp2 attach="fog" args={['#090A0F', isSoftwareGl ? 0.036 : 0.04]} />

      {/* Warm/Cool Studio Rig + Project-Adaptive Accent + RectAreaLight Softboxes */}
      <hemisphereLight args={['#A7DDE1', '#090A0F', 0.5]} />
      <directionalLight ref={keyLightRef} position={[3.5, 6.5, 5]} color="#E8E7E2" intensity={1.75} />
      <pointLight
        ref={accentLightRef}
        position={[-3.2, 2.0, -2]}
        color="#7770E8"
        intensity={8.5}
        distance={24}
        decay={2}
      />
      <pointLight position={[3.8, -1.2, -14]} color="#A7DDE1" intensity={6.5} distance={24} decay={2} />
      <pointLight position={[0, 1.5, -36.5]} color="#A7DDE1" intensity={9.5} distance={20} decay={2} />

      {!isSoftwareGl && (
        <>
          <rectAreaLight
            ref={softboxTopRef}
            width={6}
            height={2.2}
            intensity={4.2}
            color="#E8E7E2"
            position={[0, 4.6, 2]}
            rotation={[-Math.PI * 0.48, 0, 0]}
          />
          <rectAreaLight
            width={5}
            height={1.8}
            intensity={3.0}
            color="#A7DDE1"
            position={[0, 3.8, -13.5]}
            rotation={[-Math.PI * 0.5, 0, 0]}
          />
        </>
      )}

      {/* Continuous GLSL Grid Corridor Floor */}
      <mesh position={[0, -2.35, -17]} rotation={[-Math.PI / 2, 0, 0]} material={floorShaderMat}>
        <planeGeometry args={[26, 52, 40, 80]} />
      </mesh>

      {/* Chamfered Bevelled Gantry Ribs */}
      <instancedMesh ref={ribsRef} args={[ribGeo, ribMat, ribCount]} />

      {/* Grounded Sculpted Lathe Monoliths in the Scene 03 Assembly Rotunda */}
      <group position={[0, -2.35, 0]}>
        {rotundaPedestals.map((ped) => (
          <group key={ped.id} position={[ped.x, 0, ped.z]}>
            {/* Contact shadow plane offset 0.025 above floor to prevent Z-fighting */}
            <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.9, 1.9]} />
              <meshBasicMaterial
                map={textures.contactShadow}
                transparent
                depthWrite={false}
                opacity={0.75}
              />
            </mesh>
            {/* Stepped obsidian monolith base */}
            <mesh geometry={pedestalBaseGeo} material={obsidianStoneMat} />
            {/* Brushed titanium collar */}
            <mesh geometry={pedestalCollarGeo} material={brushedCollarMat} />
            {/* Luminous project-accent collar ring */}
            <mesh
              geometry={pedestalRingGeo}
              position={[0, 1.42, 0]}
              rotation={[Math.PI * 0.5, 0, 0]}
            >
              <meshStandardMaterial
                color={ped.accent}
                emissive={ped.accent}
                emissiveIntensity={0.85}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Subtle Overhead Volumetric Light Shafts */}
      <mesh position={[0, 1.1, 0.8]} material={beamMat}>
        <cylinderGeometry args={[1.2, 2.8, 6.8, 24, 1, true]} />
      </mesh>
      <mesh position={[0, 1.3, -13.5]} material={beamMat}>
        <cylinderGeometry args={[1.8, 4.4, 7.2, 28, 1, true]} />
      </mesh>

      {/* Scene 06 Architectural Iris Gate at z = -36.5 */}
      <group position={[0, 0, -36.5]}>
        <mesh geometry={irisOuterCasingGeo} material={irisBladeMat} />
        <mesh>
          <torusGeometry args={[2.5, 0.04, 16, 72]} />
          <meshStandardMaterial color="#A7DDE1" emissive="#7770E8" emissiveIntensity={0.75} />
        </mesh>
        <group ref={irisGroupRef}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
            <mesh key={idx} geometry={irisBladeGeo} material={irisBladeMat} />
          ))}
        </group>
        {/* Volumetric light cone streaming out of the Iris Gate */}
        <mesh position={[0, 0, 2.6]} rotation={[Math.PI * 0.5, 0, 0]} material={beamMat}>
          <cylinderGeometry args={[1.6, 2.8, 5.2, 28, 1, true]} />
        </mesh>
      </group>

      {/* Ambient Particles */}
      <instancedMesh ref={particlesRef} args={[particleGeo, particleMat, particleCount]} />
    </>
  );
};
