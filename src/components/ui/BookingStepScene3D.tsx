import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  buildBookingObjectsScene,
  type BookingStepKind,
} from './booking3d/buildBookingObjects';

interface BookingStepScene3DProps {
  type: BookingStepKind;
  compact?: boolean;
}

const STEP_FALLBACK_LABELS: Record<BookingStepKind, { title: string; detail: string }> = {
  select: {
    title: 'Catálogo Meraki',
    detail: 'Tratamientos y tarifas claras',
  },
  schedule: {
    title: '06:00 – 20:00',
    detail: 'Reserva con 40% por Yape',
  },
  relax: {
    title: 'Ritual Botánico',
    detail: 'Estudio o a domicilio',
  },
};

let cachedSoftwareWebGL: boolean | null = null;

function detectSoftwareWebGL(): boolean {
  if (cachedSoftwareWebGL !== null) {
    return cachedSoftwareWebGL;
  }

  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');

    if (!gl) {
      cachedSoftwareWebGL = true;

      return true;
    }

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const param = debugInfo ? debugInfo.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererName = String(gl.getParameter(param));

    gl.getExtension('WEBGL_lose_context')?.loseContext();

    cachedSoftwareWebGL = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererName);

    return cachedSoftwareWebGL;
  } catch {
    cachedSoftwareWebGL = true;

    return true;
  }
}

function MatteArchitecturalFallback({ type, compact = false }: BookingStepScene3DProps) {
  const copy = STEP_FALLBACK_LABELS[type];

  return (
    <div
      aria-hidden="true"
      className={
        compact
          ? 'relative w-full h-full bg-[#1C291C] flex flex-col items-center justify-center p-3 text-center select-none'
          : 'relative w-full h-full min-h-[245px] sm:min-h-[275px] bg-[#213021] flex flex-col items-center justify-center p-6 text-center select-none'
      }
    >
      <div
        className={
          compact
            ? 'w-14 h-14 rounded-full border border-[#E4B89B]/45 bg-[#2A3C2A] flex items-center justify-center shadow-[0_10px_24px_-10px_rgba(0,0,0,0.6)]'
            : 'w-28 h-28 rounded-full border border-[#E4B89B]/45 bg-[#2A3C2A] flex items-center justify-center shadow-[0_14px_30px_-14px_rgba(0,0,0,0.6)]'
        }
      >
        <div
          className={
            compact
              ? 'w-10 h-10 rounded-full border border-[#E4B89B]/30 bg-[#314331] flex items-center justify-center'
              : 'w-20 h-20 rounded-full border border-[#E4B89B]/30 bg-[#314331] flex items-center justify-center'
          }
        >
          <span
            className={
              compact
                ? "font-['Cormorant_Garamond',serif] text-xl font-semibold text-[#E4B89B] tracking-wide"
                : "font-['Cormorant_Garamond',serif] text-3xl font-semibold text-[#E4B89B] tracking-wide"
            }
          >
            M
          </span>
        </div>
      </div>

      <p
        className={
          compact
            ? "mt-2 font-['Cormorant_Garamond',serif] text-sm font-semibold text-[#FFF2DE] leading-tight"
            : "mt-4 font-['Cormorant_Garamond',serif] text-xl font-semibold text-[#FFF2DE]"
        }
      >
        {copy.title}
      </p>
      {!compact && (
        <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-[#E4B89B]/85 font-medium">
          {copy.detail}
        </p>
      )}
    </div>
  );
}

export function BookingStepScene3D({ type, compact = false }: BookingStepScene3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerTargetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [useStaticFallback, setUseStaticFallback] = useState<boolean>(() => {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const handleMotionChange = (event: MediaQueryListEvent) => {
      setUseStaticFallback(event.matches);
    };

    mediaQuery.addEventListener('change', handleMotionChange);

    return () => {
      mediaQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  useEffect(() => {
    if (useStaticFallback) {
      return;
    }

    const containerEl = containerRef.current;
    const mountEl = mountRef.current;

    if (!containerEl || !mountEl) {
      return;
    }

    let renderer: THREE.WebGLRenderer;

    const isSoftwareGl = detectSoftwareWebGL();

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setUseStaticFallback(true);

      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const minSize = compact ? 132 : 240;
    const initialWidth = Math.max(containerEl.clientWidth, minSize);
    const initialHeight = Math.max(containerEl.clientHeight, minSize);

    renderer.setSize(initialWidth, initialHeight);

    const canvas = renderer.domElement;

    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'pan-y';
    mountEl.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, initialWidth / initialHeight, 0.1, 30);

    const updateCameraFraming = (width: number, height: number) => {
      const aspect = Math.max(width, 1) / Math.max(height, 1);
      const baseDistance = compact ? 3.55 : 3.4;
      const tightDistance = compact ? 3.65 : 3.5;

      camera.aspect = aspect;
      camera.position.set(
        0,
        0.14,
        aspect < 1.15 ? tightDistance / Math.max(aspect, 0.85) : baseDistance,
      );
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    };

    updateCameraFraming(initialWidth, initialHeight);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);

    scene.environment = envRenderTarget.texture;
    scene.environmentIntensity = 0.74;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight('#E6F0E6', '#2D3F2D', 0.94);

    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF1DE', 1.82);
    const shadowSize = compact ? 512 : 1024;

    keyLight.position.set(2.8, 3.9, 3.6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = shadowSize;
    keyLight.shadow.mapSize.height = shadowSize;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 12;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.2;
    keyLight.shadow.camera.bottom = -2.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#E4B89B', 0.88);

    rimLight.position.set(-2.6, 2.1, -3.1);
    scene.add(rimLight);

    const maxAnisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const diorama = buildBookingObjectsScene(type, maxAnisotropy);

    scene.add(diorama.sceneGroup);

    const clock = new THREE.Clock();

    let isDisposed = false;
    let isVisible = false;
    let isContextLost = false;
    let frameId = 0;

    // Paint one crisp initial frame immediately so the medallion is never blank when scrolled into view
    diorama.update(0, 0.016, 0, 0);
    renderer.render(scene, camera);

    const afterDraw = (callback: () => void) => {
      const rawGl = renderer.getContext();

      if (!(rawGl instanceof WebGL2RenderingContext)) {
        frameId = window.setTimeout(callback, 80);

        return;
      }

      const sync = rawGl.fenceSync(rawGl.SYNC_GPU_COMMANDS_COMPLETE, 0);

      rawGl.flush();

      const poll = () => {
        if (isDisposed || isContextLost) {
          if (sync) {
            rawGl.deleteSync(sync);
          }

          return;
        }

        const state = sync ? rawGl.getSyncParameter(sync, rawGl.SYNC_STATUS) : rawGl.SIGNALED;

        if (state === rawGl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) {
            rawGl.deleteSync(sync);
          }

          frameId = window.setTimeout(callback, 80);
        }
      };

      frameId = window.setTimeout(poll, 5);
    };

    const scheduleNextFrame = () => {
      if (isDisposed || !isVisible || isContextLost) {
        return;
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      if (isDisposed || !isVisible || isContextLost) {
        return;
      }

      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      diorama.update(
        elapsed,
        delta,
        pointerTargetRef.current.x,
        pointerTargetRef.current.y,
      );

      renderer.render(scene, camera);
      scheduleNextFrame();
    };

    const stopLoop = () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
    };

    const startLoop = () => {
      stopLoop();

      if (isDisposed || !isVisible || isContextLost) {
        return;
      }

      clock.getDelta();
      tick();
    };

    const handleResize = () => {
      const nextW = Math.max(containerEl.clientWidth, 1);
      const nextH = Math.max(containerEl.clientHeight, 1);

      updateCameraFraming(nextW, nextH);
      renderer.setSize(nextW, nextH);

      if (!isVisible && !isContextLost && !isDisposed) {
        renderer.render(scene, camera);
      }
    };

    const resizeObserver = new ResizeObserver(handleResize);

    resizeObserver.observe(containerEl);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];

        if (!entry) return;

        const nowVisible = entry.isIntersecting;

        if (nowVisible && !isVisible) {
          isVisible = true;
          startLoop();
        } else if (!nowVisible && isVisible) {
          isVisible = false;
          stopLoop();
        }
      },
      { threshold: 0.05 },
    );

    intersectionObserver.observe(containerEl);

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      isContextLost = true;
      stopLoop();
    };

    const handleContextRestored = () => {
      isContextLost = false;

      if (isVisible) {
        startLoop();
      } else {
        renderer.render(scene, camera);
      }
    };

    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const handlePointerMove = (event: PointerEvent) => {
      const rect = containerEl.getBoundingClientRect();

      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;

      pointerTargetRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTargetRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const handlePointerLeave = () => {
      pointerTargetRef.current.x = 0;
      pointerTargetRef.current.y = 0;
    };

    containerEl.addEventListener('pointermove', handlePointerMove, { passive: true });
    containerEl.addEventListener('pointerleave', handlePointerLeave);
    containerEl.addEventListener('pointercancel', handlePointerLeave);

    return () => {
      isDisposed = true;
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      containerEl.removeEventListener('pointermove', handlePointerMove);
      containerEl.removeEventListener('pointerleave', handlePointerLeave);
      containerEl.removeEventListener('pointercancel', handlePointerLeave);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      diorama.dispose();
      envRenderTarget.dispose();
      renderer.dispose();

      if (canvas.parentElement === mountEl) {
        mountEl.removeChild(canvas);
      }
    };
  }, [type, compact, useStaticFallback]);

  if (useStaticFallback) {
    return <MatteArchitecturalFallback type={type} compact={compact} />;
  }

  const heightClasses = compact ? 'w-full h-full' : 'w-full h-full min-h-[245px] sm:min-h-[275px]';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`relative ${heightClasses} ${compact ? 'bg-[#1C291C]' : 'bg-[#213021]'} overflow-hidden flex items-center justify-center`}
    >
      {/* Warm matte sanctuary radial vignette behind the 3D objects */}
      <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_78%_72%_at_50%_46%,rgba(228,184,155,0.22)_0%,rgba(49,67,49,0.28)_52%,rgba(22,33,22,0.78)_100%)]" />

      {/* Dedicated isolated WebGL canvas surface */}
      <div ref={mountRef} className={`relative z-10 ${heightClasses}`} />
    </div>
  );
}
