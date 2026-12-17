import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export interface ProceduralTexturePack {
  brushedNormal: THREE.CanvasTexture;
  brushedRoughness: THREE.CanvasTexture;
  archPanelNormal: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Ensures geometry is indexed and has normals/UVs before calling computeTangents(),
 * preventing errors on non-indexed geometries like ExtrudeGeometry.
 */
export function computeSafeTangents(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  if (!geometry.attributes.normal) {
    geometry.computeVertexNormals();
  }
  let target = geometry;
  if (!target.index) {
    target = mergeVertices(geometry);
    if (target !== geometry) {
      geometry.dispose();
    }
  }
  if (
    target.index &&
    target.attributes.position &&
    target.attributes.normal &&
    target.attributes.uv
  ) {
    target.computeTangents();
  }
  return target;
}

/**
 * Synthesizes high-frequency brushed metal normal/roughness maps,
 * architectural panel relief normals, and soft contact shadow maps
 * procedurally in memory (zero external asset requests).
 */
export function createProceduralTextures(maxAnisotropy: number): ProceduralTexturePack {
  const aniso = Math.min(maxAnisotropy, 8);

  // 1. Anisotropic brushed metal roughness map (linear NoColorSpace)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#383838';
  rCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const streak = 40 + ((y * 73) % 45);
    rCtx.fillStyle = `rgb(${streak},${streak},${streak})`;
    rCtx.fillRect(0, y, 512, 1);
    if (y % 7 === 0) {
      const startX = (y * 37) % 340;
      const len = 80 + ((y * 19) % 160);
      rCtx.fillStyle = 'rgba(130,130,130,0.35)';
      rCtx.fillRect(startX, y, len, 1);
    }
  }
  const brushedRoughness = new THREE.CanvasTexture(roughCanvas);
  brushedRoughness.colorSpace = THREE.NoColorSpace;
  brushedRoughness.wrapS = THREE.RepeatWrapping;
  brushedRoughness.wrapT = THREE.RepeatWrapping;
  brushedRoughness.repeat.set(2, 2);
  brushedRoughness.anisotropy = aniso;

  // 2. Anisotropic brushed metal tangent-space normal map (linear NoColorSpace)
  const normCanvas = document.createElement('canvas');
  normCanvas.width = 512;
  normCanvas.height = 512;
  const nCtx = normCanvas.getContext('2d')!;
  nCtx.fillStyle = 'rgb(128, 128, 255)';
  nCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const dy = ((y * 29) % 18) - 9;
    const ny = Math.max(96, Math.min(160, 128 + dy));
    nCtx.fillStyle = `rgb(128, ${ny}, 252)`;
    nCtx.fillRect(0, y, 512, 1);
  }
  const brushedNormal = new THREE.CanvasTexture(normCanvas);
  brushedNormal.colorSpace = THREE.NoColorSpace;
  brushedNormal.wrapS = THREE.RepeatWrapping;
  brushedNormal.wrapT = THREE.RepeatWrapping;
  brushedNormal.repeat.set(2, 2);
  brushedNormal.anisotropy = aniso;

  // 3. Machined architectural panel normal map (seam grooves + subtle micro-grain)
  const archCanvas = document.createElement('canvas');
  archCanvas.width = 512;
  archCanvas.height = 512;
  const aCtx = archCanvas.getContext('2d')!;
  aCtx.fillStyle = 'rgb(128, 128, 255)';
  aCtx.fillRect(0, 0, 512, 512);

  // Machined bevel seam lines
  aCtx.strokeStyle = 'rgb(128, 165, 240)';
  aCtx.lineWidth = 4;
  for (let i = 64; i < 512; i += 128) {
    aCtx.beginPath();
    aCtx.moveTo(0, i);
    aCtx.lineTo(512, i);
    aCtx.stroke();
  }
  aCtx.strokeStyle = 'rgb(165, 128, 240)';
  for (let i = 64; i < 512; i += 128) {
    aCtx.beginPath();
    aCtx.moveTo(i, 0);
    aCtx.lineTo(i, 512);
    aCtx.stroke();
  }
  const archPanelNormal = new THREE.CanvasTexture(archCanvas);
  archPanelNormal.colorSpace = THREE.NoColorSpace;
  archPanelNormal.wrapS = THREE.RepeatWrapping;
  archPanelNormal.wrapT = THREE.RepeatWrapping;
  archPanelNormal.repeat.set(1, 2);
  archPanelNormal.anisotropy = aniso;

  // 4. Soft radial contact shadow texture (SRGBColorSpace)
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sCtx = shadowCanvas.getContext('2d')!;
  const grad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
  grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.32)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 256, 256);
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  return {
    brushedNormal,
    brushedRoughness,
    archPanelNormal,
    contactShadow,
    dispose: () => {
      brushedNormal.dispose();
      brushedRoughness.dispose();
      archPanelNormal.dispose();
      contactShadow.dispose();
    },
  };
}
