import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CatalogImage } from '../ui/CatalogImage';
import { ScrollReveal } from '../ui/ScrollReveal';
import { SealDock } from './MerakiScrollCompanion';
import type { ServiceCategory } from '../../types';

export interface SpecialtyArcItem {
  id: ServiceCategory;
  label: string;
  count: number;
  coverImage: string;
  minPricePEN: number | null;
}

type ArcOpenSide = 'left' | 'right';

interface SpecialtyPairDefinition {
  id: string;
  indexLabel: string;
  kicker: string;
  heading: string;
  description: string;
  openSide: ArcOpenSide;
  categoryIds: [ServiceCategory, ServiceCategory];
}

interface SpecialtyArcPairsProps {
  cards: SpecialtyArcItem[];
}

const STAGE_WIDTH = 296;

const STAGE_HEIGHT = 440;

const OUTER_RADIUS = 210;

const INNER_RADIUS = 84;

const CORNER_RADIUS = 18;

const SPECIALTY_PAIR_DEFINITIONS: SpecialtyPairDefinition[] = [
  {
    id: 'manos-pies',
    indexLabel: '01',
    kicker: 'Cuidado de Extremidades',
    heading: 'Manos & Pies',
    description:
      'Eleva cada gesto con manos y pies impecables. Un ritual de cuidado, suavidad y estilo pensado para consentirte sin prisas.',
    openSide: 'right',
    categoryIds: ['manos', 'pies'],
  },
  {
    id: 'pestanas-depilacion',
    indexLabel: '02',
    kicker: 'Mirada & Suavidad',
    heading: 'Pestañas & Depilación',
    description:
      'Despierta tu mirada natural y disfruta una piel luminosa y suave. Detalles sutiles que realzan tu confianza todos los días.',
    openSide: 'left',
    categoryIds: ['pestanas', 'depilacion'],
  },
  {
    id: 'masajes-faciales',
    indexLabel: '03',
    kicker: 'Bienestar & Piel',
    heading: 'Masajes & Faciales',
    description:
      'Una pausa serena donde el tiempo se detiene para devolverle luz a tu rostro, calma a tu mente y nueva energía a tu cuerpo.',
    openSide: 'right',
    categoryIds: ['masajes', 'faciales'],
  },
];

interface Point2D {
  x: number;
  y: number;
}

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number): Point2D {
  const rad = (angleDeg * Math.PI) / 180;

  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function fmt(value: number): string {
  return value.toFixed(4);
}

/**
 * Generates an SVG path for a rounded annular sector spanning [startDeg, endDeg]
 * clockwise in screen coordinates. When `normalizeToUnitBox` is true, X/Y values
 * are normalized by STAGE_WIDTH / STAGE_HEIGHT for `clipPathUnits="objectBoundingBox"`.
 */
function buildRoundedAnnularSectorPath(
  cx: number,
  cy: number,
  rIn: number,
  rOut: number,
  startDeg: number,
  endDeg: number,
  cornerRadius: number,
  normalizeToUnitBox: boolean,
): string {
  const sx = normalizeToUnitBox ? 1 / STAGE_WIDTH : 1;

  const sy = normalizeToUnitBox ? 1 / STAGE_HEIGHT : 1;

  const dOut = (cornerRadius / rOut) * (180 / Math.PI);

  const dIn = (cornerRadius / rIn) * (180 / Math.PI);

  const sweepDeg = endDeg - startDeg;

  const largeArc = sweepDeg > 180 ? 1 : 0;

  const pOuterStart = polarToCartesian(cx, cy, rOut, startDeg + dOut);

  const pOuterEnd = polarToCartesian(cx, cy, rOut, endDeg - dOut);

  const cOuterEnd = polarToCartesian(cx, cy, rOut, endDeg);

  const pEndRadialTop = polarToCartesian(cx, cy, rOut - cornerRadius, endDeg);

  const pEndRadialBottom = polarToCartesian(cx, cy, rIn + cornerRadius, endDeg);

  const cInnerEnd = polarToCartesian(cx, cy, rIn, endDeg);

  const pInnerEnd = polarToCartesian(cx, cy, rIn, endDeg - dIn);

  const pInnerStart = polarToCartesian(cx, cy, rIn, startDeg + dIn);

  const cInnerStart = polarToCartesian(cx, cy, rIn, startDeg);

  const pStartRadialBottom = polarToCartesian(cx, cy, rIn + cornerRadius, startDeg);

  const pStartRadialTop = polarToCartesian(cx, cy, rOut - cornerRadius, startDeg);

  const cOuterStart = polarToCartesian(cx, cy, rOut, startDeg);

  const rOutX = rOut * sx;

  const rOutY = rOut * sy;

  const rInX = rIn * sx;

  const rInY = rIn * sy;

  return [
    `M ${fmt(pOuterStart.x * sx)} ${fmt(pOuterStart.y * sy)}`,
    `A ${fmt(rOutX)} ${fmt(rOutY)} 0 ${largeArc} 1 ${fmt(pOuterEnd.x * sx)} ${fmt(pOuterEnd.y * sy)}`,
    `Q ${fmt(cOuterEnd.x * sx)} ${fmt(cOuterEnd.y * sy)} ${fmt(pEndRadialTop.x * sx)} ${fmt(pEndRadialTop.y * sy)}`,
    `L ${fmt(pEndRadialBottom.x * sx)} ${fmt(pEndRadialBottom.y * sy)}`,
    `Q ${fmt(cInnerEnd.x * sx)} ${fmt(cInnerEnd.y * sy)} ${fmt(pInnerEnd.x * sx)} ${fmt(pInnerEnd.y * sy)}`,
    `A ${fmt(rInX)} ${fmt(rInY)} 0 ${largeArc} 0 ${fmt(pInnerStart.x * sx)} ${fmt(pInnerStart.y * sy)}`,
    `Q ${fmt(cInnerStart.x * sx)} ${fmt(cInnerStart.y * sy)} ${fmt(pStartRadialBottom.x * sx)} ${fmt(pStartRadialBottom.y * sy)}`,
    `L ${fmt(pStartRadialTop.x * sx)} ${fmt(pStartRadialTop.y * sy)}`,
    `Q ${fmt(cOuterStart.x * sx)} ${fmt(cOuterStart.y * sy)} ${fmt(pOuterStart.x * sx)} ${fmt(pOuterStart.y * sy)}`,
    'Z',
  ].join(' ');
}

interface ArcWedgeGeometry {
  clipId: string;
  clipPathNormalized: string;
  borderPathSvg: string;
  imageBoxClass: string;
  labelPositionClass: string;
  vignetteClass: string;
}

interface PairGeometry {
  cx: number;
  cy: number;
  dockPositionClass: string;
  topWedge: ArcWedgeGeometry;
  bottomWedge: ArcWedgeGeometry;
}

function buildPairGeometry(pairId: string, openSide: ArcOpenSide): PairGeometry {
  const isOpenRight = openSide === 'right';

  const cx = isOpenRight ? 218 : STAGE_WIDTH - 218;

  const cy = STAGE_HEIGHT / 2;

  // Each wedge spans exactly 100° with a 6° harmonic separation along the horizontal spine (~206° total)
  const topStart = isOpenRight ? 183 : 257;

  const topEnd = isOpenRight ? 283 : 357;

  const bottomStart = isOpenRight ? 77 : 3;

  const bottomEnd = isOpenRight ? 177 : 103;

  return {
    cx,
    cy,
    dockPositionClass: isOpenRight
      ? 'left-[73.65%] top-1/2 -translate-x-1/2 -translate-y-1/2'
      : 'left-[26.35%] top-1/2 -translate-x-1/2 -translate-y-1/2',
    topWedge: {
      clipId: `meraki-arc-${pairId}-top`,
      clipPathNormalized: buildRoundedAnnularSectorPath(
        cx,
        cy,
        INNER_RADIUS,
        OUTER_RADIUS,
        topStart,
        topEnd,
        CORNER_RADIUS,
        true,
      ),
      borderPathSvg: buildRoundedAnnularSectorPath(
        cx,
        cy,
        INNER_RADIUS,
        OUTER_RADIUS,
        topStart,
        topEnd,
        CORNER_RADIUS,
        false,
      ),
      imageBoxClass: isOpenRight
        ? 'top-[1%] left-[1%] w-[90%] h-[50%]'
        : 'top-[1%] right-[1%] w-[90%] h-[50%]',
      labelPositionClass: isOpenRight
        ? 'left-[44%] top-[23.5%] -translate-x-1/2 -translate-y-1/2'
        : 'left-[56%] top-[23.5%] -translate-x-1/2 -translate-y-1/2',
      vignetteClass: isOpenRight
        ? 'bg-[radial-gradient(circle_at_44%_24%,rgba(16,24,16,0.82)_0%,rgba(16,24,16,0.48)_48%,rgba(16,24,16,0.22)_100%)]'
        : 'bg-[radial-gradient(circle_at_56%_24%,rgba(16,24,16,0.82)_0%,rgba(16,24,16,0.48)_48%,rgba(16,24,16,0.22)_100%)]',
    },
    bottomWedge: {
      clipId: `meraki-arc-${pairId}-bottom`,
      clipPathNormalized: buildRoundedAnnularSectorPath(
        cx,
        cy,
        INNER_RADIUS,
        OUTER_RADIUS,
        bottomStart,
        bottomEnd,
        CORNER_RADIUS,
        true,
      ),
      borderPathSvg: buildRoundedAnnularSectorPath(
        cx,
        cy,
        INNER_RADIUS,
        OUTER_RADIUS,
        bottomStart,
        bottomEnd,
        CORNER_RADIUS,
        false,
      ),
      imageBoxClass: isOpenRight
        ? 'bottom-[1%] left-[1%] w-[90%] h-[50%]'
        : 'bottom-[1%] right-[1%] w-[90%] h-[50%]',
      labelPositionClass: isOpenRight
        ? 'left-[44%] top-[76.5%] -translate-x-1/2 -translate-y-1/2'
        : 'left-[56%] top-[76.5%] -translate-x-1/2 -translate-y-1/2',
      vignetteClass: isOpenRight
        ? 'bg-[radial-gradient(circle_at_44%_76%,rgba(16,24,16,0.82)_0%,rgba(16,24,16,0.48)_48%,rgba(16,24,16,0.22)_100%)]'
        : 'bg-[radial-gradient(circle_at_56%_76%,rgba(16,24,16,0.82)_0%,rgba(16,24,16,0.48)_48%,rgba(16,24,16,0.22)_100%)]',
    },
  };
}

interface ArcWedgeCardProps {
  item: SpecialtyArcItem;
  wedge: ArcWedgeGeometry;
  loading: 'eager' | 'lazy';
  fetchPriority: 'high' | 'low' | 'auto';
}

function ArcWedgeCard({ item, wedge, loading, fetchPriority }: ArcWedgeCardProps) {
  return (
    <Link
      to={`/catalogo?cat=${item.id}`}
      style={{ clipPath: `url(#${wedge.clipId})` }}
      aria-label={`Ver especialidad ${item.label}${item.minPricePEN !== null ? `, desde S/ ${item.minPricePEN}` : ''}`}
      className="group absolute inset-0 block bg-[#243324] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A2B]"
    >
      {/* Photo framed specifically to this 100° sector's bounding region */}
      <div className={`absolute overflow-hidden ${wedge.imageBoxClass}`}>
        <CatalogImage
          src={item.coverImage}
          alt={`Especialidad ${item.label} en Meraki Spa`}
          loading={loading}
          fetchPriority={fetchPriority}
          showSpinner={false}
          variant="dark"
          containerClassName="w-full h-full"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.08]"
        />
      </div>

      {/* Focused botanical contrast veil centered on the curved wedge */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 group-hover:opacity-90 ${wedge.vignetteClass}`}
      />

      {/* Minimal label — zero descriptions, pure count + specialty title + starting tariff */}
      <div
        className={`pointer-events-none absolute w-[50%] px-1 text-center flex flex-col items-center justify-center ${wedge.labelPositionClass}`}
      >
        <span className="text-[9.5px] sm:text-[11px] font-medium tracking-[0.14em] uppercase text-[#F0CCB3] tabular-nums mb-0.5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
          {item.count} {item.count === 1 ? 'servicio' : 'servicios'}
        </span>

        <h3 className="font-['Cormorant_Garamond',serif] text-[21px] sm:text-[27px] lg:text-[31px] font-semibold text-white leading-[1.02] drop-shadow-[0_2px_10px_rgba(0,0,0,0.72)]">
          {item.label}
        </h3>

        <div className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] sm:text-xs font-semibold text-[#FFF2DE] tabular-nums drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]">
          {item.minPricePEN !== null ? (
            <span>Desde S/ {item.minPricePEN}</span>
          ) : (
            <span>Ver tarifas</span>
          )}
          <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#E4B89B] transition-transform duration-300 group-hover:translate-x-1" />
        </div>
      </div>
    </Link>
  );
}

export function SpecialtyArcPairs({ cards }: SpecialtyArcPairsProps) {
  const cardById = new Map<ServiceCategory, SpecialtyArcItem>();

  for (const card of cards) {
    cardById.set(card.id, card);
  }

  return (
    <div className="flex flex-col">
      {SPECIALTY_PAIR_DEFINITIONS.map((pair, idx) => {
        const firstCard = cardById.get(pair.categoryIds[0]);

        const secondCard = cardById.get(pair.categoryIds[1]);

        if (!firstCard || !secondCard) {
          return null;
        }

        const geometry = buildPairGeometry(pair.id, pair.openSide);

        const isOpenRight = pair.openSide === 'right';

        const verticalCadenceClass =
          idx === 0 ? '' : 'mt-5 sm:-mt-10 lg:-mt-28 xl:-mt-32';

        const pairPriority: 'high' | 'low' = idx === 0 ? 'high' : 'low';

        return (
          <ScrollReveal
            key={pair.id}
            variant="soft-scale"
            immediate={idx === 0}
            delay={idx === 0 ? 0 : idx * 55}
            className={`relative w-full sm:w-[620px] lg:w-[750px] ${
              isOpenRight ? 'sm:ml-auto' : 'sm:mr-auto'
            } ${verticalCadenceClass}`}
          >
            {/* Single-line editorial pair heading positioned over the upper shoulder of its semicircle */}
            <div
              className={`relative z-20 pointer-events-none select-none px-3 sm:px-0 mb-1.5 sm:pt-[78px] sm:-mb-[144px] lg:pt-[112px] lg:-mb-[188px] ${
                isOpenRight
                  ? 'text-left sm:text-right sm:pr-[348px] lg:pr-[424px]'
                  : 'text-right sm:text-left sm:pl-[348px] lg:pl-[424px]'
              }`}
            >
              <div
                className={`flex items-center gap-2.5 mb-1 sm:mb-1.5 ${
                  isOpenRight
                    ? 'justify-start sm:justify-end'
                    : 'justify-end sm:justify-start'
                }`}
              >
                <span className="font-['Cormorant_Garamond',serif] text-xl sm:text-2xl lg:text-3xl font-semibold text-[#7E4829] tabular-nums leading-none">
                  {pair.indexLabel}
                </span>
                <span className="w-6 sm:w-7 h-px bg-[#D5A688]" aria-hidden="true" />
                <span className="text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A524A]">
                  {pair.kicker}
                </span>
              </div>

              <h3 className="font-['Cormorant_Garamond',serif] text-[26px] sm:text-[31px] lg:text-[38px] font-semibold text-[#181C18] leading-[1.06] whitespace-nowrap">
                {pair.heading}
              </h3>
            </div>

            {/* Flow container where the justified aspirational description wraps natively around the circular arc */}
            <div className="flow-root">
              {/* Edge-hugging ~200° two-card annular semicircle with CSS shape-outside contour */}
              <div
                className={`relative w-[min(300px,84vw)] sm:w-[370px] lg:w-[452px] aspect-[296/440] ${
                  isOpenRight ? 'meraki-arc-shape-right' : 'meraki-arc-shape-left'
                }`}
              >
                {/* Hidden normalized SVG clipPaths (must stay rendered, not display:none) */}
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute w-0 h-0 overflow-hidden"
                >
                  <defs>
                    <clipPath id={geometry.topWedge.clipId} clipPathUnits="objectBoundingBox">
                      <path d={geometry.topWedge.clipPathNormalized} />
                    </clipPath>
                    <clipPath id={geometry.bottomWedge.clipId} clipPathUnits="objectBoundingBox">
                      <path d={geometry.bottomWedge.clipPathNormalized} />
                    </clipPath>
                  </defs>
                </svg>

                {/* Two 100° curved specialty cards forming the ~200° open semicircle */}
                <ArcWedgeCard
                  item={firstCard}
                  wedge={geometry.topWedge}
                  loading="eager"
                  fetchPriority={pairPriority}
                />
                <ArcWedgeCard
                  item={secondCard}
                  wedge={geometry.bottomWedge}
                  loading="eager"
                  fetchPriority={pairPriority}
                />

                {/* Sculptural architectural hairlines framing both curved sectors & seal harbor */}
                <svg
                  aria-hidden="true"
                  viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`}
                  fill="none"
                  className="pointer-events-none absolute inset-0 w-full h-full z-20"
                >
                  <path
                    d={geometry.topWedge.borderPathSvg}
                    stroke="#D5A688"
                    strokeOpacity="0.65"
                    strokeWidth="1.4"
                  />
                  <path
                    d={geometry.bottomWedge.borderPathSvg}
                    stroke="#D5A688"
                    strokeOpacity="0.65"
                    strokeWidth="1.4"
                  />
                  {/* Delicate orbital seat hairline inside the central seal hollow */}
                  <circle
                    cx={geometry.cx}
                    cy={geometry.cy}
                    r={INNER_RADIUS - 11}
                    stroke="#2B3A2B"
                    strokeOpacity="0.14"
                    strokeWidth="1"
                    strokeDasharray="3 5"
                  />
                </svg>

                {/* Strategic scroll checkpoint positioned at the geometric heart of the 200° arc */}
                <div className={`absolute z-10 ${geometry.dockPositionClass}`}>
                  <SealDock id={`specialty-pair-${pair.id}`} tone="light" />
                </div>
              </div>

              {/* Aspirational description justified natively against the exact circular curve */}
              <p
                className={`text-[12px] sm:text-[13.5px] lg:text-[14.5px] text-[#434B43] leading-[1.52] sm:leading-[1.62] text-justify pt-1 sm:pt-[154px] lg:pt-[200px] ${
                  isOpenRight
                    ? 'pl-3 sm:pl-0 [text-align-last:left] sm:[text-align-last:right]'
                    : 'pr-3 sm:pr-0 [text-align-last:right] sm:[text-align-last:left]'
                }`}
              >
                {pair.description}
              </p>
            </div>
          </ScrollReveal>
        );
      })}
    </div>
  );
}
