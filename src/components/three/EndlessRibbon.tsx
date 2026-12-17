import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PROJECTS, type ProjectCaseStudy } from '../../data/portfolioData';
import type { DeviceTier } from '../../hooks/useExperienceState';
import { computeSafeTangents, createProceduralTextures } from './proceduralTextures';

interface EndlessRibbonProps {
  scrollProgressRef: React.MutableRefObject<number>;
  deviceTier: DeviceTier;
  onSelectProject: (project: ProjectCaseStudy) => void;
  onHoverProject: (project: ProjectCaseStudy | null) => void;
}

const NX = 24;
const NY = 3;
const STRIP_W = 1.68;
const STRIP_H = 1.12;
const FLAT_W = 1.32;
const FLAT_H = 0.9;

const _point = new THREE.Vector3();
const _vp = new THREE.Vector3();
const _vt = new THREE.Vector3();
const _up = new THREE.Vector3();
const _curved = new THREE.Vector3();
const _flat = new THREE.Vector3();
const _galleryPos = new THREE.Vector3();
const _worldY = new THREE.Vector3(0, 1, 0);

/**
 * Continuous 3D Reality Ribbon weaving down the spatial corridor from z = +1.5
 * into the Assembly Rotunda at z = -13.5:
 * - Each of the 5 project strips physically bends along the CatmullRomCurve3 rail
 *   via real-time subdivided vertex deformation.
 * - Custom SDF rounded-rect ShaderMaterial flips uv.x on backfaces (!gl_FrontFacing)
 *   so project screenshots never appear mirrored when curving past the camera.
 * - On entering Scene 03 (Assembly Rotunda), strips smoothly unbend flat and dock
 *   into bevelled brushed-titanium cartridges above the 5 Lathe monolith pedestals.
 */
export const EndlessRibbon: React.FC<EndlessRibbonProps> = ({
  scrollProgressRef,
  deviceTier,
  onSelectProject,
  onHoverProject,
}) => {
  const { gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const ribbonMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const fragmentRefs = useRef<(THREE.Group | null)[]>([]);
  const housingRefs = useRef<(THREE.Group | null)[]>([]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    document.body.style.cursor = hoveredIdx !== null ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hoveredIdx]);

  const textures = useMemo(() => {
    return createProceduralTextures(gl.capabilities.getMaxAnisotropy());
  }, [gl]);

  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-4.2, -1.3, 1.5),
        new THREE.Vector3(-2.4, 0.85, -1.6),
        new THREE.Vector3(2.5, -0.4, -4.0),
        new THREE.Vector3(3.2, 1.15, -6.5),
        new THREE.Vector3(0.2, -0.2, -8.5),
        new THREE.Vector3(-3.0, 0.75, -10.8),
        new THREE.Vector3(-1.4, -0.6, -12.6),
        new THREE.Vector3(1.8, 0.25, -13.6),
        new THREE.Vector3(3.6, 0.9, -15.4),
      ],
      false,
      'catmullrom',
      0.5
    );
  }, []);

  const curveLength = useMemo(() => curve.getLength(), [curve]);

  const tubeGeo = useMemo(() => {
    const tubularSegments = deviceTier === 'mobile' ? 120 : 200;
    return new THREE.TubeGeometry(curve, tubularSegments, 0.042, 12, false);
  }, [curve, deviceTier]);

  // Subdivided curved strip geometries (one per project) with generous bounding sphere for raycasting
  const stripGeos = useMemo(() => {
    return PROJECTS.map(() => {
      const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
      geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 2.4);
      return geo;
    });
  }, []);

  // Chamfered brushed-titanium docking housing revealed in the Assembly Rotunda
  const cartridgeFrameGeo = useMemo(() => {
    const w = 0.76;
    const h = 0.55;
    const c = 0.09;
    const outer = new THREE.Shape();
    outer.moveTo(-w + c, -h);
    outer.lineTo(w - c, -h);
    outer.lineTo(w, -h + c);
    outer.lineTo(w, h - c);
    outer.lineTo(w - c, h);
    outer.lineTo(-w + c, h);
    outer.lineTo(-w, h - c);
    outer.lineTo(-w, -h + c);
    outer.closePath();

    const geo = new THREE.ExtrudeGeometry(outer, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.016,
      bevelSegments: 3,
    });
    geo.translate(0, 0, -0.058);
    return computeSafeTangents(geo);
  }, []);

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
          float flow = fract(vUv.x * 5.0 - uScroll * 6.5);
          float pulse = smoothstep(0.0, 0.25, flow) * (1.0 - smoothstep(0.45, 0.92, flow));
          vec3 col = mix(uViolet, uIce, pulse);
          gl_FragColor = vec4(col * (0.45 + 0.55 * pulse), uOpacity * (0.45 + 0.45 * pulse));
        }
      `,
    });
    ribbonMatRef.current = mat;
    return mat;
  }, []);

  const projectTextures = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    return PROJECTS.map((proj) => {
      const tex = loader.load(proj.heroImage);
      tex.colorSpace = THREE.NoColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = Math.min(maxAniso, 8);
      return tex;
    });
  }, [gl]);

  // Curved SDF strip shader with non-mirrored backface sampling & accent edge glow
  const stripMaterials = useMemo(() => {
    return PROJECTS.map(
      (proj, idx) =>
        new THREE.ShaderMaterial({
          transparent: true,
          side: THREE.DoubleSide,
          uniforms: {
            uMap: { value: projectTextures[idx] },
            uAspect: { value: STRIP_W / STRIP_H },
            uRadius: { value: 0.024 },
            uHover: { value: 0 },
            uOpacity: { value: 1 },
            uAccent: { value: new THREE.Color(proj.accentColor) },
          },
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform sampler2D uMap;
            uniform float uAspect;
            uniform float uRadius;
            uniform float uHover;
            uniform float uOpacity;
            uniform vec3 uAccent;
            varying vec2 vUv;
            void main() {
              vec2 q = (abs(vUv - 0.5) - 0.5) * vec2(uAspect, 1.0) + uRadius;
              float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
              float px = max(fwidth(d), 0.001);
              float alpha = 1.0 - smoothstep(-px, px, d);
              if (alpha < 0.02) discard;

              vec2 uv = vUv;
              if (!gl_FrontFacing) {
                uv.x = 1.0 - uv.x;
              }

              vec3 texCol = texture2D(uMap, uv).rgb;
              float edge = smoothstep(-0.016 - px, -0.01, d);
              vec3 edgeTint = mix(vec3(0.85, 0.92, 0.96), uAccent * 1.35, 0.55 + 0.45 * uHover);
              vec3 finalCol = mix(texCol, edgeTint, edge * (0.28 + 0.42 * uHover));
              gl_FragColor = vec4(finalCol, alpha * uOpacity);
            }
          `,
        })
    );
  }, [projectTextures]);

  const frameMaterials = useMemo(() => {
    return PROJECTS.map(
      (proj) =>
        new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#23283B'),
          emissive: new THREE.Color(proj.accentColor),
          emissiveIntensity: 0.08,
          metalness: 0.92,
          roughness: 0.24,
          normalMap: textures.brushedNormal,
          normalScale: new THREE.Vector2(0.3, 0.3),
          roughnessMap: textures.brushedRoughness,
          anisotropy: 0.8,
          clearcoat: 0.7,
          clearcoatRoughness: 0.2,
        })
    );
  }, [textures]);

  const accentRailMaterials = useMemo(() => {
    return PROJECTS.map(
      (proj) =>
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(proj.accentColor),
          emissive: new THREE.Color(proj.accentColor),
          emissiveIntensity: 0.85,
          metalness: 0.4,
          roughness: 0.25,
        })
    );
  }, []);

  useEffect(() => {
    return () => {
      textures.dispose();
      tubeGeo.dispose();
      stripGeos.forEach((g) => g.dispose());
      cartridgeFrameGeo.dispose();
      ribbonShader.dispose();
      stripMaterials.forEach((m) => m.dispose());
      frameMaterials.forEach((m) => m.dispose());
      accentRailMaterials.forEach((m) => m.dispose());
      projectTextures.forEach((t) => t.dispose());
    };
  }, [
    textures,
    tubeGeo,
    stripGeos,
    cartridgeFrameGeo,
    ribbonShader,
    stripMaterials,
    frameMaterials,
    accentRailMaterials,
    projectTextures,
  ]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;

    const fadeIn = THREE.MathUtils.smoothstep(p, 0.06, 0.16);
    const fadeOut = 1 - THREE.MathUtils.smoothstep(p, 0.54, 0.68);
    const visibility = Math.max(0, fadeIn * fadeOut);
    const detach = THREE.MathUtils.smoothstep(p, 0.30, 0.44);

    if (ribbonMatRef.current) {
      ribbonMatRef.current.uniforms.uScroll.value = p;
      ribbonMatRef.current.uniforms.uOpacity.value = visibility * (1.0 - detach * 0.72);
    }

    if (groupRef.current) {
      groupRef.current.visible = visibility > 0.01;
    }

    const total = PROJECTS.length;
    fragmentRefs.current.forEach((frag, idx) => {
      if (!frag) return;

      const baseOffset = 0.1 + idx * 0.16;
      const travel = THREE.MathUtils.clamp(baseOffset + (p - 0.1) * 1.4, 0.04, 0.96);
      const sCenter = travel * curveLength;
      curve.getPointAt(travel, _point);

      const colOffset = idx - (total - 1) / 2;
      const arcAngle = colOffset * 0.34;
      const arcRadius = deviceTier === 'mobile' ? 2.4 : 4.2;
      _galleryPos.set(
        Math.sin(arcAngle) * arcRadius,
        deviceTier === 'mobile' ? (idx % 2 === 0 ? 0.52 : -0.42) : 0.15,
        -13.5 + (1 - Math.cos(arcAngle)) * 1.8
      );

      // Smoothly blend group pivot between spline center and Assembly Rotunda pedestal position
      const targetX = THREE.MathUtils.lerp(_point.x, _galleryPos.x, detach);
      const targetY = THREE.MathUtils.lerp(_point.y, _galleryPos.y, detach);
      const targetZ = THREE.MathUtils.lerp(_point.z, _galleryPos.z, detach);

      frag.position.x = THREE.MathUtils.damp(frag.position.x, targetX, 6.5, dt);
      frag.position.y = THREE.MathUtils.damp(frag.position.y, targetY, 6.5, dt);
      frag.position.z = THREE.MathUtils.damp(frag.position.z, targetZ, 6.5, dt);

      // Deform local PlaneGeometry vertices to wrap smoothly along the 3D spline, then flatten on dock
      const geo = stripGeos[idx];
      const posAttr = geo.attributes.position as THREE.BufferAttribute;
      for (let iy = 0; iy <= NY; iy++) {
        const lv = 0.5 - iy / NY;
        for (let ix = 0; ix <= NX; ix++) {
          const k = iy * (NX + 1) + ix;
          const lu = ix / NX - 0.5;

          const uVert = THREE.MathUtils.clamp((sCenter + lu * STRIP_W) / curveLength, 0.002, 0.998);
          curve.getPointAt(uVert, _vp);
          curve.getTangentAt(uVert, _vt);
          _up.copy(_worldY).addScaledVector(_vt, -_worldY.dot(_vt)).normalize();

          _curved.copy(_vp).sub(_point).addScaledVector(_up, lv * STRIP_H);
          _flat.set(lu * FLAT_W, lv * FLAT_H + 0.02, 0.018);

          _curved.lerp(_flat, detach);
          posAttr.setXYZ(k, _curved.x, _curved.y, _curved.z);
        }
      }
      posAttr.needsUpdate = true;

      // Orient flat docked cards cleanly along the Rotunda arc; spline cards remain world-aligned
      const targetRotY = -arcAngle * 0.85 * detach;
      frag.rotation.y = THREE.MathUtils.damp(frag.rotation.y, targetRotY, 5.5, dt);
      frag.rotation.x = 0;

      const isHov = hoveredIdx === idx;
      stripMaterials[idx].uniforms.uHover.value = THREE.MathUtils.damp(
        stripMaterials[idx].uniforms.uHover.value,
        isHov ? 1 : 0,
        7,
        dt
      );
      stripMaterials[idx].uniforms.uOpacity.value = visibility;

      // Dock into chamfered titanium housings inside the Assembly Rotunda
      const housing = housingRefs.current[idx];
      if (housing) {
        const housingScale = THREE.MathUtils.smoothstep(detach, 0.35, 0.95);
        housing.visible = housingScale > 0.02;
        housing.scale.setScalar(housingScale);
      }

      frameMaterials[idx].emissiveIntensity = THREE.MathUtils.damp(
        frameMaterials[idx].emissiveIntensity,
        isHov ? 0.45 : 0.08,
        6,
        dt
      );
      accentRailMaterials[idx].emissiveIntensity = THREE.MathUtils.damp(
        accentRailMaterials[idx].emissiveIntensity,
        isHov ? 1.65 : 0.75,
        6,
        dt
      );

      const scaleBase = deviceTier === 'mobile' ? 0.68 : 1.0;
      const hoverBoost = isHov ? 1.1 : 1.0;
      const targetScale = scaleBase * visibility * (0.9 + 0.14 * detach) * hoverBoost;
      frag.scale.setScalar(THREE.MathUtils.damp(frag.scale.x, targetScale, 6, dt));
    });
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={tubeGeo} material={ribbonShader} />

      {PROJECTS.map((project, idx) => (
        <group
          key={project.id}
          ref={(el) => {
            fragmentRefs.current[idx] = el;
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredIdx(idx);
            onHoverProject(project);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredIdx(null);
            onHoverProject(null);
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelectProject(project);
          }}
        >
          {/* Curved Vertex-Deforming SDF Strip */}
          <mesh
            geometry={stripGeos[idx]}
            material={stripMaterials[idx]}
            frustumCulled={false}
          />

          {/* Docked Brushed-Titanium Cartridge Housing (appears cleanly inside Assembly Rotunda) */}
          <group
            ref={(el) => {
              housingRefs.current[idx] = el;
            }}
            visible={false}
          >
            <mesh geometry={cartridgeFrameGeo} material={frameMaterials[idx]} />
            <mesh position={[0, -0.495, 0.014]} material={accentRailMaterials[idx]}>
              <boxGeometry args={[0.92, 0.022, 0.022]} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
};
