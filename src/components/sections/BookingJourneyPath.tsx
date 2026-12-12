import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { ScrollReveal } from '../ui/ScrollReveal';
import { SealDock } from './MerakiScrollCompanion';
import type { BookingStepKind } from '../ui/booking3d/buildBookingObjects';

const BookingStepScene3D = lazy(() =>
  import('../ui/BookingStepScene3D').then((mod) => ({ default: mod.BookingStepScene3D })),
);

export interface OperationalPolicyItem {
  title: string;
  detail: string;
}

interface BookingJourneyPathProps {
  onOpenBooking: () => void;
  policies: OperationalPolicyItem[];
}

interface Point2D {
  x: number;
  y: number;
}

interface NodeMeasurement {
  center: Point2D;
  radius: number;
}

interface PathwayLayoutMetrics {
  width: number;
  height: number;
  entry: Point2D;
  nodes: [NodeMeasurement, NodeMeasurement, NodeMeasurement];
  flareNeckY: number;
  flareFullOpenY: number;
}

interface ContinuousRoadGeometry {
  centerlinePath: string;
  leftBankPolygonPath: string;
  rightBankPolygonPath: string;
  leftMarginStrokePath: string;
  rightMarginStrokePath: string;
}

interface JourneyStepDefinition {
  number: string;
  eyebrow: string;
  title: string;
  description: string;
  sceneType: BookingStepKind;
  bendSide: 'left' | 'right';
  sealId: string;
  sealLabel: string;
  sealNote: string;
  ctaLabel: string;
  ctaHref?: string;
}

const JOURNEY_STEPS: JourneyStepDefinition[] = [
  {
    number: '01',
    eyebrow: 'Selección',
    title: 'Elige tus tratamientos',
    description:
      'Revisa fotografías reales, duración, detalles incluidos y precios transparentes en nuestro catálogo oficial.',
    sceneType: 'select',
    bendSide: 'left',
    sealId: 'journey-step-right',
    sealLabel: 'Acceso directo',
    sealNote: 'Toca el sello en cualquier momento para agendar',
    ctaLabel: 'Explorar el catálogo',
    ctaHref: '/catalogo',
  },
  {
    number: '02',
    eyebrow: 'Agenda online',
    title: 'Reserva fecha y horario',
    description:
      'Escoge estudio o domicilio, bloquea tu hora disponible y confirma con el 40% de adelanto por Yape vía WhatsApp.',
    sceneType: 'schedule',
    bendSide: 'right',
    sealId: 'journey-step-left',
    sealLabel: '06:00 a 20:00',
    sealNote: 'Horarios pensados para tu agenda real',
    ctaLabel: 'Consultar horarios ahora',
  },
  {
    number: '03',
    eyebrow: 'Sesión Meraki',
    title: 'Disfruta sin contratiempos',
    description:
      'Te esperamos en Calle Agustín Gamarra 515 (Pueblo Libre) o llegamos puntualmente a tu dirección con equipo esterilizado.',
    sceneType: 'relax',
    bendSide: 'left',
    sealId: 'journey-step-3',
    sealLabel: 'Reserva segura',
    sealNote: 'Confirmación rápida por WhatsApp',
    ctaLabel: 'Ver guía completa de reserva',
    ctaHref: '/como-reservar',
  },
];

function CompactSceneFallback() {
  return (
    <div
      aria-hidden="true"
      className="w-full h-full bg-[#1C291C] flex items-center justify-center"
    >
      <div className="w-16 h-16 rounded-full border border-[#E4B89B]/30 bg-[#2A3C2A] flex items-center justify-center">
        <span className="font-['Cormorant_Garamond',serif] text-2xl font-semibold text-[#E4B89B]/85">
          M
        </span>
      </div>
    </div>
  );
}

function sampleCubicSegment(
  p0: Point2D,
  c1: Point2D,
  c2: Point2D,
  p3: Point2D,
  steps: number,
  includeEnd: boolean,
): Point2D[] {
  const result: Point2D[] = [];

  const limit = includeEnd ? steps : steps - 1;

  for (let i = 0; i <= limit; i++) {
    const t = i / steps;

    const mt = 1 - t;

    const mt2 = mt * mt;

    const t2 = t * t;

    const x =
      mt2 * mt * p0.x + 3 * mt2 * t * c1.x + 3 * mt * t2 * c2.x + t2 * t * p3.x;

    const y =
      mt2 * mt * p0.y + 3 * mt2 * t * c1.y + 3 * mt * t2 * c2.y + t2 * t * p3.y;

    result.push({ x, y });
  }

  return result;
}

function pointsToCatmullRomSvgPath(points: Point2D[]): string {
  if (points.length < 2) {
    return '';
  }

  const cmds: string[] = [`M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`];

  for (let i = 0; i < points.length - 1; i++) {
    const pPrev = points[Math.max(i - 1, 0)];

    const pCurr = points[i];

    const pNext = points[i + 1];

    const pAfter = points[Math.min(i + 2, points.length - 1)];

    const cp1x = pCurr.x + (pNext.x - pPrev.x) / 6;

    const cp1y = pCurr.y + (pNext.y - pPrev.y) / 6;

    const cp2x = pNext.x - (pAfter.x - pCurr.x) / 6;

    const cp2y = pNext.y - (pAfter.y - pCurr.y) / 6;

    cmds.push(
      `C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${pNext.x.toFixed(1)} ${pNext.y.toFixed(1)}`,
    );
  }

  return cmds.join(' ');
}

function buildContinuousRoadGeometry(metrics: PathwayLayoutMetrics): ContinuousRoadGeometry {
  const { width, entry, nodes, flareNeckY, flareFullOpenY } = metrics;

  const [n0, n1, n2] = nodes;

  const centerX = width * 0.5;

  const topY = -28;

  const roadHalfWidth = width >= 1024 ? 50 : width >= 640 ? 40 : 32;

  const anchors: Point2D[] = [
    { x: entry.x, y: topY },
    n0.center,
    n1.center,
    n2.center,
    { x: centerX, y: flareNeckY },
  ];

  const spineSamples: Point2D[] = [];

  for (let s = 0; s < anchors.length - 1; s++) {
    const a = anchors[s];

    const b = anchors[s + 1];

    const dy = Math.max(40, (b.y - a.y) * 0.52);

    const segPoints = sampleCubicSegment(
      a,
      { x: a.x, y: a.y + dy },
      { x: b.x, y: b.y - dy },
      b,
      24,
      s === anchors.length - 2,
    );

    spineSamples.push(...segPoints);
  }

  const centerlinePath = pointsToCatmullRomSvgPath(spineSamples);

  const leftEdgePoints: Point2D[] = [];

  const rightEdgePoints: Point2D[] = [];

  for (let i = 0; i < spineSamples.length; i++) {
    const prev = spineSamples[Math.max(i - 1, 0)];

    const next = spineSamples[Math.min(i + 1, spineSamples.length - 1)];

    const curr = spineSamples[i];

    const rawTx = next.x - prev.x;

    const rawTy = Math.max(next.y - prev.y, 0.01);

    const len = Math.hypot(rawTx, rawTy) || 1;

    const tx = rawTx / len;

    const ty = rawTy / len;

    const leftNormalX = -ty;

    const leftNormalY = tx;

    const topProgress = Math.max(0, 1 - Math.max(0, curr.y - topY) / 56);

    const topExtra = 26 * topProgress * topProgress;

    let swell = 0;

    for (const node of nodes) {
      const dx = curr.x - node.center.x;

      const dy = curr.y - node.center.y;

      const distSq = dx * dx + dy * dy;

      const targetRadius = node.radius + 14;

      const extraHalf = Math.max(0, targetRadius - roadHalfWidth);

      const sigma = node.radius * 1.1;

      const candidate = extraHalf * Math.exp(-distSq / (2 * sigma * sigma));

      if (candidate > swell) {
        swell = candidate;
      }
    }

    const halfWidth = roadHalfWidth + Math.max(topExtra, swell);

    leftEdgePoints.push({
      x: curr.x + leftNormalX * halfWidth,
      y: curr.y + leftNormalY * halfWidth,
    });

    rightEdgePoints.push({
      x: curr.x - leftNormalX * halfWidth,
      y: curr.y - leftNormalY * halfWidth,
    });
  }

  // Continuación natural de los márgenes abriéndose hacia afuera de ambos bordes de la pantalla
  const offscreenLeftX = -180;

  const offscreenRightX = width + 180;

  const lastLeft = leftEdgePoints[leftEdgePoints.length - 1];

  const lastRight = rightEdgePoints[rightEdgePoints.length - 1];

  const flareSpanY = Math.max(flareFullOpenY - flareNeckY, 96);

  leftEdgePoints.push(
    {
      x: lastLeft.x - width * 0.09,
      y: lastLeft.y + flareSpanY * 0.34,
    },
    {
      x: width * 0.14,
      y: flareFullOpenY - flareSpanY * 0.16,
    },
    {
      x: offscreenLeftX,
      y: flareFullOpenY,
    },
  );

  rightEdgePoints.push(
    {
      x: lastRight.x + width * 0.09,
      y: lastRight.y + flareSpanY * 0.34,
    },
    {
      x: width * 0.86,
      y: flareFullOpenY - flareSpanY * 0.16,
    },
    {
      x: offscreenRightX,
      y: flareFullOpenY,
    },
  );

  const leftMarginStrokePath = pointsToCatmullRomSvgPath(leftEdgePoints);

  const rightMarginStrokePath = pointsToCatmullRomSvgPath(rightEdgePoints);

  const leftBankPolygonPath = `${leftMarginStrokePath} L ${offscreenLeftX} ${topY} Z`;

  const rightBankPolygonPath = `${rightMarginStrokePath} L ${offscreenRightX} ${topY} Z`;

  return {
    centerlinePath,
    leftBankPolygonPath,
    rightBankPolygonPath,
    leftMarginStrokePath,
    rightMarginStrokePath,
  };
}

export function BookingJourneyPath({ onOpenBooking, policies }: BookingJourneyPathProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  const nodeRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);

  const thresholdRef = useRef<HTMLDivElement | null>(null);

  const [metrics, setMetrics] = useState<PathwayLayoutMetrics | null>(null);

  const measureLayout = useCallback(() => {
    const sectionEl = sectionRef.current;

    const thresholdEl = thresholdRef.current;

    const n0 = nodeRefs.current[0];

    const n1 = nodeRefs.current[1];

    const n2 = nodeRefs.current[2];

    if (!sectionEl || !thresholdEl || !n0 || !n1 || !n2) {
      return;
    }

    const sectionRect = sectionEl.getBoundingClientRect();

    if (sectionRect.width < 120 || sectionRect.height < 200) {
      return;
    }

    const measureNode = (el: HTMLDivElement): NodeMeasurement => {
      const rect = el.getBoundingClientRect();

      return {
        center: {
          x: rect.left - sectionRect.left + rect.width * 0.5,
          y: rect.top - sectionRect.top + rect.height * 0.5,
        },
        radius: rect.width * 0.5,
      };
    };

    const m0 = measureNode(n0);

    const m1 = measureNode(n1);

    const m2 = measureNode(n2);

    const thresholdRect = thresholdEl.getBoundingClientRect();

    const thresholdTop = thresholdRect.top - sectionRect.top;

    const isWideViewport = sectionRect.width >= 1024;

    const entryX = isWideViewport
      ? Math.min(sectionRect.width * 0.76, m1.center.x)
      : Math.max(sectionRect.width - 52, sectionRect.width * 0.84);

    const flareNeckY = Math.max(m2.center.y + m2.radius + 30, thresholdTop - 138);

    const flareFullOpenY = Math.max(flareNeckY + 108, thresholdTop - 12);

    setMetrics({
      width: sectionRect.width,
      height: sectionRect.height,
      entry: { x: entryX, y: 0 },
      nodes: [m0, m1, m2],
      flareNeckY,
      flareFullOpenY,
    });
  }, []);

  useEffect(() => {
    const sectionEl = sectionRef.current;

    if (!sectionEl) {
      return;
    }

    let rafId = 0;

    const scheduleMeasure = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(measureLayout);
    };

    scheduleMeasure();

    const observer = new ResizeObserver(scheduleMeasure);

    observer.observe(sectionEl);

    if (thresholdRef.current) {
      observer.observe(thresholdRef.current);
    }

    for (const el of nodeRefs.current) {
      if (el) {
        observer.observe(el);
      }
    }

    window.addEventListener('load', scheduleMeasure);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('load', scheduleMeasure);
    };
  }, [measureLayout]);

  const roadGeometry = metrics ? buildContinuousRoadGeometry(metrics) : null;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="home-journey-heading"
      className="relative z-10 pt-16 sm:pt-20 lg:pt-24 pb-0 bg-[#263526] text-[#FFF2DE] text-left overflow-x-clip"
    >
      {/* Camino continuo en 2 bancos laterales que nacen arriba y se abren fuera de la pantalla abajo */}
      {metrics && roadGeometry && (
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${metrics.width} ${metrics.height}`}
          className="pointer-events-none absolute inset-0 w-full h-full overflow-visible select-none"
        >
          <defs>
            <linearGradient
              id="meraki-opening-sand"
              x1="0"
              y1={metrics.flareNeckY - 12}
              x2="0"
              y2={metrics.flareFullOpenY}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#1C291C" />
              <stop offset="18%" stopColor="#263426" />
              <stop offset="68%" stopColor="#DFD0B9" />
              <stop offset="100%" stopColor="#F1E5D3" />
            </linearGradient>

            <linearGradient
              id="meraki-trail-fade"
              x1="0"
              y1={metrics.flareNeckY - 130}
              x2="0"
              y2={metrics.flareNeckY}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#E4B89B" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#E4B89B" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Calzada interior del camino + transición hacia el arena #F1E5D3 en la zona abierta */}
          <rect
            x="-180"
            y="-28"
            width={metrics.width + 360}
            height={metrics.height + 56}
            fill="#1C291C"
          />
          <rect
            x="-180"
            y={metrics.flareNeckY - 12}
            width={metrics.width + 360}
            height={metrics.height - (metrics.flareNeckY - 12) + 40}
            fill="url(#meraki-opening-sand)"
          />

          {/* Guía central punteada continua que se desvanece suavemente al abrirse el camino */}
          <path
            d={roadGeometry.centerlinePath}
            fill="none"
            stroke="url(#meraki-trail-fade)"
            strokeWidth="1.5"
            strokeDasharray="6 9"
            strokeLinecap="round"
          />

          {/* Banco izquierdo continuo (forma cerrada hasta fuera del borde izquierdo) */}
          <path d={roadGeometry.leftBankPolygonPath} fill="#263526" />

          {/* Banco derecho continuo (forma cerrada hasta fuera del borde derecho) */}
          <path d={roadGeometry.rightBankPolygonPath} fill="#263526" />

          {/* Líneas continuas de margen izquierdo y derecho terminando fuera de pantalla */}
          <path
            d={roadGeometry.leftMarginStrokePath}
            fill="none"
            stroke="#E4B89B"
            strokeOpacity="0.64"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d={roadGeometry.rightMarginStrokePath}
            fill="none"
            stroke="#E4B89B"
            strokeOpacity="0.64"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <header className="max-w-[72%] sm:max-w-[60%] lg:max-w-[54%] pb-12 sm:pb-16 lg:pb-20 space-y-4">
            <p className="text-xs font-medium tracking-wide text-[#E4B89B]">
              Cómo reservar tu sesión
            </p>
            <h2
              id="home-journey-heading"
              className="font-['Cormorant_Garamond',serif] text-4xl sm:text-5xl font-semibold text-white leading-[1.08] text-balance"
            >
              De tu elección a tu cita confirmada en tres pasos simples
            </h2>
            <p className="text-sm text-[#FFF2DE]/82 max-w-lg leading-relaxed">
              Atención personalizada con reserva previa de 06:00 a 20:00 en nuestro estudio de Pueblo Libre o en la comodidad de tu casa u oficina.
            </p>
          </header>
        </ScrollReveal>

        <ol className="flex flex-col gap-16 sm:gap-24 lg:gap-28 py-4 sm:py-6">
          {JOURNEY_STEPS.map((step, index) => {
            const isLeftBend = step.bendSide === 'left';

            return (
              <li
                key={step.number}
                className={
                  isLeftBend
                    ? 'grid grid-cols-[156px_1fr] sm:grid-cols-[188px_1fr] lg:grid-cols-12 items-center gap-5 sm:gap-9 lg:gap-10'
                    : 'grid grid-cols-[1fr_156px] sm:grid-cols-[1fr_188px] lg:grid-cols-12 items-center gap-5 sm:gap-9 lg:gap-10'
                }
              >
                {/* Nodo circular integrado dentro de la curva del camino */}
                <div
                  className={
                    isLeftBend
                      ? 'flex justify-center lg:col-span-5 lg:justify-center'
                      : 'order-2 flex justify-center lg:col-span-5 lg:col-start-8 lg:justify-center'
                  }
                >
                  <div
                    ref={(el) => {
                      nodeRefs.current[index] = el;
                    }}
                    className="relative w-[156px] h-[156px] sm:w-[188px] sm:h-[188px] lg:w-[214px] lg:h-[214px] rounded-full overflow-hidden border border-[#E4B89B]/65 bg-[#1C291C] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.7)]"
                  >
                    <Suspense fallback={<CompactSceneFallback />}>
                      <BookingStepScene3D type={step.sceneType} compact />
                    </Suspense>
                  </div>
                </div>

                {/* Texto descriptivo editorial al lado del camino */}
                <ScrollReveal
                  delay={index * 80}
                  className={
                    isLeftBend
                      ? 'lg:col-span-7 text-left space-y-3.5 sm:space-y-4 lg:pr-8'
                      : 'order-1 lg:col-span-6 lg:col-start-1 text-right space-y-3.5 sm:space-y-4 lg:pl-4'
                  }
                >
                  <div
                    className={
                      isLeftBend
                        ? 'flex items-center gap-3 pb-2 border-b border-white/14'
                        : 'flex flex-row-reverse items-center gap-3 pb-2 border-b border-white/14'
                    }
                  >
                    <span className="font-['Cormorant_Garamond',serif] text-3xl sm:text-4xl font-semibold text-[#E4B89B] tabular-nums leading-none">
                      {step.number}
                    </span>
                    <span className="w-6 h-px bg-[#E4B89B]/45" aria-hidden="true" />
                    <span className="text-[11px] uppercase tracking-[0.18em] text-[#FFF2DE]/78 font-semibold">
                      {step.eyebrow}
                    </span>
                  </div>

                  <h3 className="font-['Cormorant_Garamond',serif] text-2xl sm:text-[32px] font-semibold text-white leading-[1.12] text-balance">
                    {step.title}
                  </h3>

                  <p
                    className={
                      isLeftBend
                        ? 'text-sm text-[#FFF2DE]/85 leading-relaxed max-w-lg'
                        : 'text-sm text-[#FFF2DE]/85 leading-relaxed max-w-lg ml-auto'
                    }
                  >
                    {step.description}
                  </p>

                  <div
                    className={
                      isLeftBend
                        ? 'pt-2 flex flex-wrap items-center justify-between gap-4'
                        : 'pt-2 flex flex-row-reverse flex-wrap items-center justify-between gap-4'
                    }
                  >
                    {step.ctaHref ? (
                      <Link
                        to={step.ctaHref}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-[#E4B89B] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4B89B]"
                      >
                        <span>{step.ctaLabel}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={onOpenBooking}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-[#E4B89B] hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4B89B]"
                      >
                        <span>{step.ctaLabel}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}

                    <div className="hidden lg:flex items-center gap-4">
                      {isLeftBend && (
                        <div className="text-right max-w-[180px]">
                          <span className="block text-[10px] uppercase tracking-[0.16em] text-[#E4B89B] font-semibold">
                            {step.sealLabel}
                          </span>
                          <p className="font-['Cormorant_Garamond',serif] text-base italic text-[#FFF2DE]/85 leading-snug">
                            {step.sealNote}
                          </p>
                        </div>
                      )}
                      <SealDock id={step.sealId} tone="dark" />
                      {!isLeftBend && (
                        <div className="text-left max-w-[180px]">
                          <span className="block text-[10px] uppercase tracking-[0.16em] text-[#E4B89B] font-semibold">
                            {step.sealLabel}
                          </span>
                          <p className="font-['Cormorant_Garamond',serif] text-base italic text-[#FFF2DE]/85 leading-snug">
                            {step.sealNote}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </ScrollReveal>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Umbral abierto del camino hacia la siguiente sección (#F1E5D3) */}
      <div className="relative z-10 mt-14 sm:mt-20 pt-32 sm:pt-40 lg:pt-48">
        <div
          ref={thresholdRef}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 sm:pb-16 border-b border-[#2B3A2B]/12"
        >
          <ScrollReveal delay={80}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-7 pb-4 border-b border-[#2B3A2B]/14">
              <div className="flex items-center gap-2.5 text-[#181C18]">
                <ShieldCheck className="w-5 h-5 text-[#7E4829] shrink-0" />
                <h3 className="font-['Cormorant_Garamond',serif] text-2xl sm:text-[26px] font-semibold">
                  Condiciones claras antes de tu primera cita
                </h3>
              </div>
              <Link
                to="/como-reservar"
                className="text-xs font-semibold text-[#2B3A2B] hover:text-[#7E4829] underline underline-offset-4 transition-colors w-fit"
              >
                Leer políticas completas
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {policies.map((policy) => (
                <div key={policy.title} className="space-y-1.5">
                  <h4 className="text-sm font-semibold text-[#181C18]">
                    {policy.title}
                  </h4>
                  <p className="text-xs text-[#2B312B]/85 leading-relaxed">
                    {policy.detail}
                  </p>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
