import { useEffect, useState } from 'react';

export type DeviceTier = 'mobile' | 'tablet' | 'desktop';

export interface ExperienceEnvironment {
  deviceTier: DeviceTier;
  reducedMotion: boolean;
  webglSupported: boolean;
  isSoftwareGl: boolean;
}

function detectWebGL(): { supported: boolean; software: boolean } {
  if (typeof document === 'undefined') {
    return { supported: false, software: false };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return { supported: false, software: false };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const software = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, software };
  } catch {
    return { supported: false, software: false };
  }
}

function getDeviceTier(width: number): DeviceTier {
  if (width < 768) return 'mobile';
  if (width < 1100) return 'tablet';
  return 'desktop';
}

export function useExperienceState(): ExperienceEnvironment {
  const [env, setEnv] = useState<ExperienceEnvironment>(() => {
    const width = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const reduced =
      typeof window !== 'undefined'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;
    const webgl = detectWebGL();
    return {
      deviceTier: getDeviceTier(width),
      reducedMotion: reduced,
      webglSupported: webgl.supported,
      isSoftwareGl: webgl.software,
    };
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onResize = () => {
      const tier = getDeviceTier(window.innerWidth);
      setEnv((prev) => (prev.deviceTier === tier ? prev : { ...prev, deviceTier: tier }));
    };
    const onMotionChange = (e: MediaQueryListEvent) => {
      setEnv((prev) => ({ ...prev, reducedMotion: e.matches }));
    };

    window.addEventListener('resize', onResize, { passive: true });
    mq.addEventListener('change', onMotionChange);
    return () => {
      window.removeEventListener('resize', onResize);
      mq.removeEventListener('change', onMotionChange);
    };
  }, []);

  return env;
}
