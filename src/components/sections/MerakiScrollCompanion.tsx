import { type RefObject, useCallback, useEffect, useState } from 'react';
import { type Transition, motion, useReducedMotion } from 'motion/react';

export type SealTone = 'light' | 'dark' | 'sand';

interface SealDockProps {
  id: string;
  tone: SealTone;
  className?: string;
}

interface MeasuredDock {
  id: string;
  tone: SealTone;
  x: number;
  y: number;
}

interface MerakiScrollCompanionProps {
  journeyRef: RefObject<HTMLDivElement | null>;
  onOpenBooking: () => void;
  contentVersion?: number;
}

const SAFE_VIEWPORT_TOP_PX = 88;

const SAFE_VIEWPORT_BOTTOM_MARGIN_PX = 36;

const FOCUS_LINE_RATIO = 0.48;

const HYSTERESIS_PX = 28;

function parseSealTone(raw: string | undefined): SealTone {
  if (raw === 'dark' || raw === 'sand') {
    return raw;
  }

  return 'light';
}

function getVisibleDockElements(container: HTMLElement): HTMLElement[] {
  const allNodes = container.querySelectorAll<HTMLElement>('[data-seal-dock]');

  const visible: HTMLElement[] = [];

  allNodes.forEach((node) => {
    const rect = node.getBoundingClientRect();

    if (rect.width > 0 || rect.height > 0) {
      visible.push(node);
    }
  });

  return visible;
}

/**
 * Invisible architectural seat reserved in the layout where the Meraki botanical
 * booking seal intentionally docks when the visitor scrolls past this checkpoint.
 */
export function SealDock({ id, tone, className = '' }: SealDockProps) {
  return (
    <div
      data-seal-dock={id}
      data-seal-tone={tone}
      aria-hidden="true"
      className={`pointer-events-none select-none shrink-0 w-[96px] h-[96px] sm:w-[112px] sm:h-[112px] lg:w-[138px] lg:h-[138px] ${className}`}
    />
  );
}

export function MerakiScrollCompanion({
  journeyRef,
  onOpenBooking,
  contentVersion = 0,
}: MerakiScrollCompanionProps) {
  const prefersReducedMotion = useReducedMotion();

  const [docks, setDocks] = useState<MeasuredDock[]>([]);

  const [activeDockId, setActiveDockId] = useState<string>('');

  const measureDocks = useCallback(() => {
    const container = journeyRef.current;

    if (!container) return;

    const containerRect = container.getBoundingClientRect();

    const visibleNodes = getVisibleDockElements(container);

    const measured: MeasuredDock[] = [];

    visibleNodes.forEach((node, idx) => {
      const rect = node.getBoundingClientRect();

      const centerX = rect.left - containerRect.left + rect.width / 2;

      const centerY = rect.top - containerRect.top + rect.height / 2;

      measured.push({
        id: node.dataset.sealDock || `dock-${idx}`,
        tone: parseSealTone(node.dataset.sealTone),
        x: centerX,
        y: centerY,
      });
    });

    setDocks(measured);
  }, [journeyRef]);

  const updateActiveDockFromViewport = useCallback(() => {
    const container = journeyRef.current;

    if (!container) return;

    const visibleNodes = getVisibleDockElements(container);

    if (visibleNodes.length === 0) return;

    const viewportHeight = window.innerHeight;

    const safeBottom = viewportHeight - SAFE_VIEWPORT_BOTTOM_MARGIN_PX;

    const focusY = viewportHeight * FOCUS_LINE_RATIO;

    const firstNode = visibleNodes[0];

    const lastNode = visibleNodes[visibleNodes.length - 1];

    if (firstNode) {
      const firstRect = firstNode.getBoundingClientRect();

      if (firstRect.top + firstRect.height / 2 >= focusY) {
        setActiveDockId(firstNode.dataset.sealDock || 'dock-0');

        return;
      }
    }

    if (lastNode) {
      const lastRect = lastNode.getBoundingClientRect();

      if (lastRect.top + lastRect.height / 2 <= focusY) {
        setActiveDockId(lastNode.dataset.sealDock || `dock-${visibleNodes.length - 1}`);

        return;
      }
    }

    setActiveDockId((prevId) => {
      let bestInSafeBandId = '';

      let bestInSafeBandDist = Number.POSITIVE_INFINITY;

      let bestFallbackId = prevId;

      let bestFallbackDist = Number.POSITIVE_INFINITY;

      visibleNodes.forEach((node, idx) => {
        const nodeId = node.dataset.sealDock || `dock-${idx}`;

        const rect = node.getBoundingClientRect();

        const centerY = rect.top + rect.height / 2;

        const isInsideSafeBand = centerY >= SAFE_VIEWPORT_TOP_PX && centerY <= safeBottom;

        const rawDistance = Math.abs(centerY - focusY);

        const adjustedDistance =
          nodeId === prevId && isInsideSafeBand
            ? Math.max(0, rawDistance - HYSTERESIS_PX)
            : rawDistance;

        if (isInsideSafeBand && adjustedDistance < bestInSafeBandDist) {
          bestInSafeBandDist = adjustedDistance;
          bestInSafeBandId = nodeId;
        }

        if (rawDistance < bestFallbackDist) {
          bestFallbackDist = rawDistance;
          bestFallbackId = nodeId;
        }
      });

      return bestInSafeBandId || bestFallbackId || (firstNode?.dataset.sealDock ?? '');
    });
  }, [journeyRef]);

  useEffect(() => {
    const container = journeyRef.current;

    if (!container) return;

    measureDocks();
    updateActiveDockFromViewport();

    let rafId = 0;

    const scheduleSync = () => {
      if (rafId !== 0) return;

      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        measureDocks();
        updateActiveDockFromViewport();
      });
    };

    const scheduleScrollUpdate = () => {
      if (rafId !== 0) return;

      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateActiveDockFromViewport();
      });
    };

    const resizeObserver = new ResizeObserver(scheduleSync);

    resizeObserver.observe(container);

    window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });

    const settleTimer = window.setTimeout(scheduleSync, 320);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleSync).catch(() => {});
    }

    return () => {
      window.clearTimeout(settleTimer);
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', scheduleScrollUpdate);
      window.removeEventListener('resize', scheduleSync);
    };
  }, [journeyRef, measureDocks, updateActiveDockFromViewport, contentVersion]);

  useEffect(() => {
    measureDocks();
  }, [activeDockId, measureDocks]);

  const activeDock = docks.find((dock) => dock.id === activeDockId) ?? docks[0];

  if (!activeDock) {
    return null;
  }

  const isDarkSurface = activeDock.tone === 'dark';

  const isSandSurface = activeDock.tone === 'sand';

  const medallionSurfaceClass = isDarkSurface
    ? 'bg-[#1D2B1D]/96 border-[#F0CCB3]/85 shadow-[0_18px_38px_-10px_rgba(0,0,0,0.58),0_0_26px_rgba(228,184,155,0.22),inset_0_1px_0_rgba(255,242,222,0.34)]'
    : isSandSurface
      ? 'bg-[#243324]/96 border-[#D5A688]/85 shadow-[0_18px_36px_-10px_rgba(24,32,24,0.44),inset_0_1px_0_rgba(255,242,222,0.3)]'
      : 'bg-[#263526]/95 border-[#D5A688]/80 shadow-[0_16px_34px_-10px_rgba(24,32,24,0.38),inset_0_1px_0_rgba(255,242,222,0.26)]';

  const auraClass = isDarkSurface
    ? 'opacity-75 bg-[radial-gradient(circle,rgba(240,204,179,0.38)_0%,rgba(174,194,174,0.16)_52%,transparent_74%)]'
    : 'opacity-55 bg-[radial-gradient(circle,rgba(213,166,136,0.42)_0%,rgba(94,118,94,0.16)_52%,transparent_74%)]';

  const outerTextColor = isDarkSurface ? '#F2D2BC' : '#6A3E24';

  const outerRingColor = isDarkSurface ? '#F0CCB3' : '#C69272';

  const innerRingColor = isDarkSurface ? '#FFF2DE' : '#5E765E';

  const reducedMotion = prefersReducedMotion ?? false;

  const buttonTransition: Transition = reducedMotion
    ? { duration: 0.2 }
    : {
        x: { type: 'spring', stiffness: 38, damping: 19, mass: 1.2 },
        y: { type: 'spring', stiffness: 54, damping: 22, mass: 1.1 },
        scale: { type: 'spring', stiffness: 180, damping: 22 },
      };

  return (
    <div className="pointer-events-none absolute inset-0 z-30">
      <motion.button
        type="button"
        onClick={onOpenBooking}
        aria-label="Agendar cita en Meraki Spa"
        title="Agendar cita"
        initial={false}
        animate={{
          x: activeDock.x,
          y: activeDock.y,
        }}
        transition={buttonTransition}
        whileHover={reducedMotion ? undefined : { scale: 1.07 }}
        whileTap={reducedMotion ? undefined : { scale: 0.96 }}
        className="pointer-events-auto group absolute top-0 left-0 -ml-[48px] -mt-[48px] sm:-ml-[56px] sm:-mt-[56px] lg:-ml-[69px] lg:-mt-[69px] w-[96px] h-[96px] sm:w-[112px] sm:h-[112px] lg:w-[138px] lg:h-[138px] rounded-full cursor-pointer flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D5A688] will-change-transform"
      >
        {/* Breathing outer atmospheric aura (CSS compositor loop) */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-3.5 rounded-full blur-xl transition-colors duration-500 meraki-seal-aura ${auraClass}`}
        />

        {/* Animated decorative compass ring ONLY (text stays completely static) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 180 180"
          fill="none"
          className="pointer-events-none absolute inset-0 w-full h-full meraki-seal-orbit"
        >
          <circle
            cx="90"
            cy="90"
            r="86"
            stroke={outerRingColor}
            strokeOpacity="0.58"
            strokeWidth="1.05"
            strokeDasharray="5 6"
          />

          <circle
            cx="90"
            cy="90"
            r="63"
            stroke={innerRingColor}
            strokeOpacity="0.36"
            strokeWidth="0.95"
          />

          {/* Cardinal botanical shimmer dots orbiting smoothly */}
          <circle cx="90" cy="4" r="2.6" fill={outerRingColor} fillOpacity="0.92" />
          <circle cx="90" cy="176" r="2.1" fill={outerRingColor} fillOpacity="0.65" />
          <circle cx="176" cy="90" r="2" fill={innerRingColor} fillOpacity="0.65" />
          <circle cx="4" cy="90" r="2" fill={innerRingColor} fillOpacity="0.65" />
        </svg>

        {/* Static circular typography — never rotates or moves */}
        <svg
          aria-hidden="true"
          viewBox="0 0 180 180"
          fill="none"
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          <defs>
            <path
              id="meraki-seal-orbit-text"
              d="M 90, 90 m -74, 0 a 74,74 0 1,1 148,0 a 74,74 0 1,1 -148,0"
            />
          </defs>

          <text
            fill={outerTextColor}
            fontSize="9.4"
            fontWeight="600"
            letterSpacing="3.4"
            className="uppercase font-['Montserrat',sans-serif] transition-colors duration-500"
          >
            <textPath href="#meraki-seal-orbit-text" startOffset="0%">
              AGENDAR CITA · MERAKI SPA · RESERVAR ·
            </textPath>
          </text>
        </svg>

        {/* Sculpted interactive inner circular medallion with living animated background */}
        <span
          className={`relative w-[64%] h-[64%] rounded-full overflow-hidden backdrop-blur-md border transition-all duration-500 flex flex-col items-center justify-center group-hover:border-[#FFF2DE] ${medallionSurfaceClass}`}
        >
          {/* Rotating conic botanical shimmer inside the circle */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 rounded-full meraki-seal-bg-spin bg-[conic-gradient(from_0deg,rgba(228,184,155,0.34)_0deg,rgba(49,67,49,0)_110deg,rgba(174,194,174,0.28)_210deg,rgba(49,67,49,0)_300deg,rgba(228,184,155,0.34)_360deg)]"
          />

          {/* Drifting warm terracotta-gold light cloud inside the circle */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 -left-2 w-[78%] h-[78%] rounded-full meraki-seal-orb-a bg-[radial-gradient(circle,rgba(240,204,179,0.52)_0%,transparent_72%)] blur-md"
          />

          {/* Counter-drifting botanical sage light cloud inside the circle */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-3 -right-2 w-[82%] h-[82%] rounded-full meraki-seal-orb-b bg-[radial-gradient(circle,rgba(174,194,174,0.42)_0%,transparent_74%)] blur-md"
          />

          {/* Living animated botanical sprig */}
          <MerakiBotanicalEmblem />

          {/* Static, crisp inner booking label */}
          <span className="relative z-10 mt-0.5 text-[7px] sm:text-[7.5px] lg:text-[8.5px] font-semibold uppercase tracking-[0.2em] text-[#FFF2DE]/95 group-hover:text-[#F2D2BC] transition-colors leading-none">
            Agendar
          </span>
        </span>

        {/* Refined desktop hover cue */}
        <span
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold tracking-[0.16em] uppercase px-2.5 py-1 rounded-full bg-[#1F2C1F]/95 text-[#FFF2DE] border border-[#E4B89B]/40 shadow-md opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all duration-300"
        >
          Reservar cita
        </span>
      </motion.button>
    </div>
  );
}

function MerakiBotanicalEmblem() {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 84" fill="none" className="relative z-10 w-[62%] h-[56%]">
      {/* Swaying botanical branch anchored at stem base */}
      <g className="meraki-plant-sway">
        {/* Sculpted curved botanical stem */}
        <path
          d="M50 74 C49 58, 50 38, 54 18"
          stroke="#E4B89B"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Left lower eucalyptus leaf breathing */}
        <path
          d="M49 60 C37 58, 29 51, 28 42 C38 43, 46 50, 49 60 Z"
          fill="#D5A688"
          fillOpacity="0.38"
          stroke="#FFF2DE"
          strokeWidth="1.35"
          strokeLinejoin="round"
          className="meraki-leaf-left"
        />

        {/* Right middle eucalyptus leaf counter-breathing */}
        <path
          d="M51 50 C63 47, 71 39, 73 29 C63 30, 54 39, 51 50 Z"
          fill="#E4B89B"
          fillOpacity="0.4"
          stroke="#FFF2DE"
          strokeWidth="1.35"
          strokeLinejoin="round"
          className="meraki-leaf-right"
        />

        {/* Left upper leaf fluttering lightly */}
        <path
          d="M51 37 C41 33, 34 25, 34 16 C43 18, 49 27, 51 37 Z"
          fill="#FFF2DE"
          fillOpacity="0.24"
          stroke="#E4B89B"
          strokeWidth="1.3"
          strokeLinejoin="round"
          className="meraki-leaf-top"
        />

        {/* Crown lotus petal blooming visibly at apex */}
        <path
          d="M54 20 C50 14, 52 7, 56 5 C60 9, 60 16, 54 20 Z"
          fill="#F5D7C2"
          className="meraki-lotus-bloom"
        />
      </g>

      {/* Delicate calligraphic arc echoing Meraki monogram */}
      <path
        d="M27 66 C39 74, 62 73, 73 59"
        stroke="#E4B89B"
        strokeOpacity="0.82"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}
