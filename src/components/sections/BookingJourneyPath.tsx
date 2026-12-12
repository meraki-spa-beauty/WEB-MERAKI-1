import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { ScrollReveal } from '../ui/ScrollReveal';
import { DiagonalWaveTransition } from './DiagonalWaveTransition';
import { SealDock } from './MerakiScrollCompanion';
import { scheduleWhenIdle } from '../../utils/idleSchedule';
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

interface JourneyStepDefinition {
  number: string;
  eyebrow: string;
  title: string;
  description: string;
  sceneType: BookingStepKind;
  sealId: string;
  sealLabel: string;
  sealNote: string;
  ctaLabel: string;
  ctaHref?: string;
  nodePositionClass: string;
  textBoxClass: string;
  alignRight?: boolean;
}

const JOURNEY_STEPS: JourneyStepDefinition[] = [
  {
    number: '01',
    eyebrow: 'Selección',
    title: 'Elige tus tratamientos',
    description:
      'Revisa fotografías reales, duración, detalles incluidos y precios transparentes en nuestro catálogo oficial.',
    sceneType: 'select',
    sealId: 'journey-step-right',
    sealLabel: 'Acceso directo',
    sealNote: 'Toca el sello en cualquier momento para agendar',
    ctaLabel: 'Explorar el catálogo',
    ctaHref: '/catalogo',
    nodePositionClass: 'left-[25%] top-[26.2%] -translate-x-1/2 -translate-y-1/2',
    textBoxClass: 'left-[45%] right-[2%] top-[19%] text-left',
    alignRight: false,
  },
  {
    number: '02',
    eyebrow: 'Agenda online',
    title: 'Reserva fecha y horario',
    description:
      'Escoge estudio o domicilio, bloquea tu hora disponible y confirma con el 40% de adelanto por Yape vía WhatsApp.',
    sceneType: 'schedule',
    sealId: 'journey-step-left',
    sealLabel: '06:00 a 20:00',
    sealNote: 'Horarios pensados para tu agenda real',
    ctaLabel: 'Consultar horarios ahora',
    nodePositionClass: 'left-[74.5%] top-[50.5%] -translate-x-1/2 -translate-y-1/2',
    textBoxClass: 'left-[2%] right-[44%] top-[43.5%] text-right',
    alignRight: true,
  },
  {
    number: '03',
    eyebrow: 'Sesión Meraki',
    title: 'Disfruta sin contratiempos',
    description:
      'Te esperamos en Calle Agustín Gamarra 515 (Pueblo Libre) o llegamos puntualmente a tu dirección con equipo esterilizado.',
    sceneType: 'relax',
    sealId: 'journey-step-3',
    sealLabel: 'Reserva segura',
    sealNote: 'Confirmación rápida por WhatsApp',
    ctaLabel: 'Ver guía completa de reserva',
    ctaHref: '/como-reservar',
    nodePositionClass: 'left-[50.5%] top-[67%] -translate-x-1/2 -translate-y-1/2',
    textBoxClass: 'left-[64%] right-[1%] top-[61%] text-left',
    alignRight: false,
  },
];

function useIsDesktopViewport(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;

    return window.matchMedia('(min-width: 768px)').matches;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)');

    setIsDesktop(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setIsDesktop(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  return isDesktop;
}

function CompactSceneFallback({ stepNumber }: { stepNumber: string }) {
  return (
    <div
      aria-hidden="true"
      className="w-full h-full bg-[#1C291C] flex items-center justify-center"
    >
      <div className="w-16 h-16 rounded-full border border-[#E4B89B]/35 bg-[#2A3C2A] flex items-center justify-center shadow-inner">
        <span className="font-['Cormorant_Garamond',serif] text-2xl font-semibold text-[#E4B89B]/90 tabular-nums">
          {stepNumber}
        </span>
      </div>
    </div>
  );
}

export function BookingJourneyPath({ onOpenBooking, policies }: BookingJourneyPathProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isDesktop = useIsDesktopViewport();
  const [shouldHydrate3D, setShouldHydrate3D] = useState<boolean>(false);
  const [hydratedCount, setHydratedCount] = useState<number>(0);

  // Defer 3D WebGL bundle & context initialization until user nears this section or main thread is idle
  useEffect(() => {
    if (shouldHydrate3D) return;

    const sectionEl = sectionRef.current;

    const triggerHydration = () => {
      setShouldHydrate3D(true);
    };

    let observer: IntersectionObserver | null = null;

    if (sectionEl && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              triggerHydration();
              observer?.disconnect();
              break;
            }
          }
        },
        { rootMargin: '500px 0px 500px 0px', threshold: 0.01 },
      );

      observer.observe(sectionEl);
    }

    const cancelIdle = scheduleWhenIdle(triggerHydration, 1400);

    return () => {
      observer?.disconnect();
      cancelIdle();
    };
  }, [shouldHydrate3D]);

  // Stagger the 3 WebGL scenes across frames so main-thread never experiences a long task
  useEffect(() => {
    if (!shouldHydrate3D || hydratedCount >= JOURNEY_STEPS.length) {
      return;
    }

    const delay = hydratedCount === 0 ? 0 : 75;

    const timer = window.setTimeout(() => {
      setHydratedCount((prev) => Math.min(prev + 1, JOURNEY_STEPS.length));
    }, delay);

    return () => {
      window.clearTimeout(timer);
    };
  }, [shouldHydrate3D, hydratedCount]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="home-journey-heading"
      className="relative z-10 bg-transparent text-[#FFF2DE] text-left overflow-x-clip -mt-[104px] sm:-mt-[134px] md:-mt-[155px] lg:-mt-[212px] xl:-mt-[248px]"
    >
      {/* Transición superior en olas onduladas en diagonal (~30°), inspirada en la transición entre interfaces */}
      <DiagonalWaveTransition />

      <div className="relative flow-root bg-[#283526]">
        {/* Transición de fondo full-bleed para acompañar el camino hasta el tono arena inferior (#F1E5D3) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-b from-[#283526]/0 via-[#283526]/20 to-[#F1E5D3]"
        />

        {isDesktop ? (
          /* =====================================================================
             VISTA DESKTOP / TABLET (md+): Camino ilustrado 9:16 con elementos colocados sobre sus curvas
             ===================================================================== */
          <div className="relative z-20 md:-mt-[100px] lg:-mt-[132px] xl:-mt-[155px]">
            <div className="relative mx-auto w-full max-w-[900px] aspect-[768/1376]">
              {/* Imagen de fondo alargada del camino difuminada suavemente bajo la ola diagonal y bordes laterales */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden [clip-path:polygon(0_2%,100%_15%,100%_100%,0_100%)] [mask-image:linear-gradient(to_right,transparent_0%,black_8%,black_92%,transparent_100%)]"
              >
                <div className="w-full h-full [mask-image:linear-gradient(to_bottom,transparent_0%,transparent_7%,black_20%,black_100%)]">
                  <img
                    src="/assets/aistudio/booking-pathway-bg.webp"
                    alt=""
                    loading="eager"
                    fetchPriority="low"
                    decoding="async"
                    width={768}
                    height={1376}
                    className="w-full h-full object-cover object-top select-none"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[#F1E5D3]" />
              </div>

              {/* Encabezado superior acompañando la pendiente diagonal de las olas */}
              <ScrollReveal>
                <div className="absolute inset-x-0 top-[2.2%] z-20 flex items-start justify-between px-4 lg:px-2 pointer-events-auto">
                  <div className="w-[36%] lg:w-[37%] space-y-2.5">
                    <p className="text-xs font-medium tracking-wide text-[#E4B89B]">
                      Cómo reservar tu sesión
                    </p>
                    <h2
                      id="home-journey-heading"
                      className="font-['Cormorant_Garamond',serif] text-3xl lg:text-[44px] font-semibold text-white leading-[1.06] text-balance drop-shadow-[0_2px_10px_rgba(18,28,18,0.65)]"
                    >
                      De tu elección a tu cita confirmada en tres pasos simples
                    </h2>
                  </div>

                  <div className="w-[36%] lg:w-[37%] text-right pt-28 lg:pt-32 xl:pt-36">
                    <p className="text-sm text-[#FFF2DE]/88 leading-relaxed drop-shadow-[0_2px_10px_rgba(18,28,18,0.65)]">
                      Atención personalizada con reserva previa de 06:00 a 20:00 en nuestro estudio de Pueblo Libre o en la comodidad de tu casa u oficina.
                    </p>
                  </div>
                </div>
              </ScrollReveal>

            {/* 3 Estaciones sobre el camino + textos descriptivos libres a un costado */}
            <ol className="relative w-full h-full list-none m-0 p-0">
              {JOURNEY_STEPS.map((step, index) => (
                <li key={step.number} className="contents">
                  {/* Nodo circular 3D posado sobre la curva del camino */}
                  <div
                    className={`group/node absolute z-20 ${step.nodePositionClass} w-[166px] h-[166px] lg:w-[196px] lg:h-[196px] rounded-full transition-transform duration-500 ease-out hover:scale-[1.04]`}
                  >
                    <span
                      aria-hidden="true"
                      className="meraki-journey-ring pointer-events-none -inset-3 rounded-full border border-[#E4B89B]/40 bg-[radial-gradient(circle,rgba(228,184,155,0.22)_0%,transparent_70%)] absolute"
                    />
                    <div className="relative w-full h-full rounded-full overflow-hidden border-2 border-[#E4B89B]/80 ring-[6px] ring-[#283526]/85 bg-[#1C291C] shadow-[0_16px_38px_-12px_rgba(0,0,0,0.75)]">
                      {hydratedCount > index ? (
                        <Suspense fallback={<CompactSceneFallback stepNumber={step.number} />}>
                          <BookingStepScene3D type={step.sceneType} compact />
                        </Suspense>
                      ) : (
                        <CompactSceneFallback stepNumber={step.number} />
                      )}
                    </div>
                  </div>

                  {/* Texto descriptivo limpio sobre el espacio verde junto al camino */}
                  <div className={`absolute z-20 ${step.textBoxClass}`}>
                    <ScrollReveal delay={index * 60} className="space-y-3">
                      <div
                        className={
                          step.alignRight
                            ? 'flex flex-row-reverse items-center gap-3 pb-2 border-b border-white/16'
                            : 'flex items-center gap-3 pb-2 border-b border-white/16'
                        }
                      >
                        <span className="font-['Cormorant_Garamond',serif] text-3xl lg:text-4xl font-semibold text-[#E4B89B] tabular-nums leading-none">
                          {step.number}
                        </span>
                        <span className="w-6 h-px bg-[#E4B89B]/50" aria-hidden="true" />
                        <span className="text-[11px] uppercase tracking-[0.18em] text-[#FFF2DE]/82 font-semibold">
                          {step.eyebrow}
                        </span>
                      </div>

                      <h3 className="font-['Cormorant_Garamond',serif] text-2xl lg:text-[31px] font-semibold text-white leading-[1.12] text-balance drop-shadow-[0_2px_10px_rgba(18,28,18,0.7)]">
                        {step.title}
                      </h3>

                      <p
                        className={
                          step.alignRight
                            ? 'text-xs lg:text-sm text-[#FFF2DE]/90 leading-relaxed max-w-sm ml-auto drop-shadow-[0_1px_6px_rgba(18,28,18,0.85)]'
                            : 'text-xs lg:text-sm text-[#FFF2DE]/90 leading-relaxed max-w-sm drop-shadow-[0_1px_6px_rgba(18,28,18,0.85)]'
                        }
                      >
                        {step.description}
                      </p>

                      <div
                        className={
                          step.alignRight
                            ? 'pt-1.5 flex flex-row-reverse flex-wrap items-center justify-between gap-3'
                            : 'pt-1.5 flex flex-wrap items-center justify-between gap-3'
                        }
                      >
                        {step.ctaHref ? (
                          <Link
                            to={step.ctaHref}
                            className="group/cta inline-flex items-center gap-2 text-xs font-semibold text-[#E4B89B] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4B89B]"
                          >
                            <span>{step.ctaLabel}</span>
                            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/cta:translate-x-1" />
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={onOpenBooking}
                            className="group/cta inline-flex items-center gap-2 text-xs font-semibold text-[#E4B89B] hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4B89B]"
                          >
                            <span>{step.ctaLabel}</span>
                            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/cta:translate-x-1" />
                          </button>
                        )}

                        <div className="hidden lg:flex items-center gap-3">
                          <SealDock id={step.sealId} tone="dark" />
                        </div>
                      </div>
                    </ScrollReveal>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      ) : (
        /* =====================================================================
           VISTA MÓVIL (< md): Camino continuo como atmósfera de fondo detrás de pasos alternados
           ===================================================================== */
        <div className="relative z-20 flow-root pb-8 px-4 sm:px-6">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <img
              src="/assets/aistudio/booking-pathway-bg.webp"
              alt=""
              loading="eager"
              fetchPriority="low"
              decoding="async"
              width={768}
              height={1376}
              className="w-full h-full object-cover object-top opacity-45 select-none"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#283526] via-[#283526]/48 to-[#F1E5D3]" />
          </div>

          <div className="relative z-10 -mt-[78px] sm:-mt-[96px] space-y-9">
            <ScrollReveal>
              <header className="space-y-3 max-w-md">
                <p className="text-xs font-medium tracking-wide text-[#E4B89B] max-w-[64%] sm:max-w-none">
                  Cómo reservar tu sesión
                </p>
                <h2
                  id="home-journey-heading"
                  className="font-['Cormorant_Garamond',serif] text-3xl sm:text-4xl font-semibold text-white leading-[1.08] text-balance max-w-[74%] sm:max-w-[78%] drop-shadow-[0_2px_10px_rgba(18,28,18,0.8)]"
                >
                  De tu elección a tu cita confirmada en tres pasos simples
                </h2>
                <p className="text-sm text-[#FFF2DE]/88 leading-relaxed drop-shadow-[0_2px_8px_rgba(18,28,18,0.85)]">
                  Atención personalizada con reserva previa de 06:00 a 20:00 en estudio (Pueblo Libre) o a domicilio.
                </p>
              </header>
            </ScrollReveal>

            <ol className="flex flex-col gap-10 list-none m-0 p-0">
              {JOURNEY_STEPS.map((step, index) => {
                const isLeftNode = index !== 1;

                return (
                  <li
                    key={step.number}
                    className={
                      isLeftNode
                        ? 'grid grid-cols-[140px_1fr] items-center gap-4'
                        : 'grid grid-cols-[1fr_140px] items-center gap-4'
                    }
                  >
                    <div className={isLeftNode ? 'flex justify-center' : 'order-2 flex justify-center'}>
                      <div className="relative w-[140px] h-[140px] rounded-full">
                        <span
                          aria-hidden="true"
                          className="meraki-journey-ring pointer-events-none absolute -inset-2 rounded-full border border-[#E4B89B]/35 bg-[radial-gradient(circle,rgba(228,184,155,0.18)_0%,transparent_70%)]"
                        />
                        <div className="relative w-full h-full rounded-full overflow-hidden border-2 border-[#E4B89B]/75 ring-4 ring-[#283526]/80 bg-[#1C291C] shadow-[0_12px_28px_-10px_rgba(0,0,0,0.75)]">
                          {hydratedCount > index ? (
                            <Suspense fallback={<CompactSceneFallback stepNumber={step.number} />}>
                              <BookingStepScene3D type={step.sceneType} compact />
                            </Suspense>
                          ) : (
                            <CompactSceneFallback stepNumber={step.number} />
                          )}
                        </div>
                      </div>
                    </div>

                    <ScrollReveal
                      delay={index * 60}
                      className={
                        isLeftNode
                          ? 'text-left space-y-2'
                          : 'order-1 text-right space-y-2'
                      }
                    >
                      <div
                        className={
                          isLeftNode
                            ? 'flex items-center gap-2 pb-1.5 border-b border-white/18'
                            : 'flex flex-row-reverse items-center gap-2 pb-1.5 border-b border-white/18'
                        }
                      >
                        <span className="font-['Cormorant_Garamond',serif] text-2xl font-semibold text-[#E4B89B] tabular-nums leading-none">
                          {step.number}
                        </span>
                        <span className="text-[10px] uppercase tracking-[0.16em] text-[#FFF2DE]/85 font-semibold">
                          {step.eyebrow}
                        </span>
                      </div>

                      <h3 className="font-['Cormorant_Garamond',serif] text-xl font-semibold text-white leading-tight drop-shadow-[0_2px_8px_rgba(18,28,18,0.85)]">
                        {step.title}
                      </h3>

                      <p className="text-xs text-[#FFF2DE]/92 leading-relaxed drop-shadow-[0_1px_6px_rgba(18,28,18,0.9)]">
                        {step.description}
                      </p>

                      <div className={isLeftNode ? 'pt-1' : 'pt-1 flex justify-end'}>
                        {step.ctaHref ? (
                          <Link
                            to={step.ctaHref}
                            className="group/cta inline-flex items-center gap-1.5 text-xs font-semibold text-[#E4B89B] hover:text-white transition-colors"
                          >
                            <span>{step.ctaLabel}</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/cta:translate-x-1" />
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={onOpenBooking}
                            className="group/cta inline-flex items-center gap-1.5 text-xs font-semibold text-[#E4B89B] hover:text-white transition-colors cursor-pointer"
                          >
                            <span>{step.ctaLabel}</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/cta:translate-x-1" />
                          </button>
                        )}
                      </div>
                    </ScrollReveal>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      )}

      {/* =====================================================================
          UMBRAL INFERIOR DE ARENA (#F1E5D3) DANDO PASO A LA SIGUIENTE SECCIÓN
          ===================================================================== */}
      <div className="relative z-10 bg-[#F1E5D3] text-[#181C18]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12 sm:pb-16 border-b border-[#2B3A2B]/12">
          <ScrollReveal delay={60}>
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
              {policies.map((policy, idx) => (
                <ScrollReveal key={policy.title} delay={idx * 55}>
                  <div className="space-y-1.5 pt-2 border-t border-[#7E4829]/15 transition-transform duration-300 hover:-translate-y-0.5">
                    <h4 className="text-sm font-semibold text-[#181C18]">
                      {policy.title}
                    </h4>
                    <p className="text-xs text-[#2B312B]/85 leading-relaxed">
                      {policy.detail}
                    </p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </div>
      </div>
    </section>
  );
}
