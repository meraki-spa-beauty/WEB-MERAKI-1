import { Fragment, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  MapPin,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { FloatingWhatsAppButton } from '../components/layout/FloatingWhatsAppButton';
import { EditorialHeroFeed } from '../components/sections/EditorialHeroFeed';
import { MerakiScrollCompanion, SealDock } from '../components/sections/MerakiScrollCompanion';
import { BookingStepArt } from '../components/ui/BookingStepArt';
import { CatalogImage } from '../components/ui/CatalogImage';
import { ScrollReveal, getStaggerDelay } from '../components/ui/ScrollReveal';
import { TESTIMONIALS } from '../data/spaData';
import { useBooking } from '../context/BookingContext';
import { useCatalog } from '../context/CatalogContext';
import type { ServiceCategory } from '../types';

interface SpecialtyVisualCard {
  id: ServiceCategory;
  label: string;
  description: string;
  count: number;
  coverImage: string;
  minPricePEN: number | null;
}

interface SpecialtyCardDesign {
  wrapperClass: string;
  cardClass: string;
  mediaWrapClass: string;
  overlayAlignClass: string;
  bodyClass: string;
  descriptionClass: string;
  footerClass: string;
  isHorizontalDesktop: boolean;
}

const CATEGORY_FALLBACK_PHOTOS: Record<ServiceCategory, string> = {
  manos: '/assets/catalog/manos-esmalte-gel.jpg',
  pies: '/assets/catalog/pies-gel.jpg',
  pestanas: '/assets/catalog/pestanas-lifting.jpg',
  depilacion: '/assets/catalog/depilacion-facial-cejas.jpg',
  masajes: '/assets/catalog/masaje-relajante.jpg',
  faciales: '/assets/catalog/facial-profundo.jpg',
};

const OPERATIONAL_POLICIES = [
  {
    title: 'Reserva con 40% de adelanto',
    detail: 'Asegura tu horario y traslado exclusivo mediante Yape al confirmar tu cita.',
  },
  {
    title: 'Movilidad según distrito',
    detail: 'Tarifas de catálogo claras; el costo de traslado en Lima se indica antes de confirmar.',
  },
  {
    title: 'Bioseguridad hospitalaria',
    detail: 'Instrumental esterilizado y material descartable en cada sesión, en estudio o domicilio.',
  },
  {
    title: 'Cambios con 24h de aviso',
    detail: 'Reprogramaciones o cancelaciones con mínimo 24 horas de anticipación.',
  },
];

const BRAND_STANDARDS = [
  {
    title: 'Aparatología portátil certificada',
    detail: 'Equipamiento profesional preparado para estudio y visitas a domicilio.',
  },
  {
    title: 'Material descartable y estéril',
    detail: 'Protocolo estricto de desinfección entre cada clienta.',
  },
  {
    title: 'Cosmética de alta gama',
    detail: 'Geles, aceites y activos dermatológicos de líneas profesionales.',
  },
  {
    title: 'Puntualidad y trato cercano',
    detail: 'Horarios coordinados de 06:00 a 20:00 sin esperas innecesarias.',
  },
];

// Sculpted architectural silhouettes & editorial text justification per specialty card
function getSpecialtyCardDesign(index: number): SpecialtyCardDesign {
  switch (index % 6) {
    case 0:
      return {
        wrapperClass: 'w-[94%] mr-auto md:w-full md:col-span-7',
        cardClass:
          'bg-[#FFFFFF] rounded-tl-[64px] rounded-tr-[20px] rounded-br-[48px] rounded-bl-[20px]',
        mediaWrapClass: 'aspect-[16/10] w-full',
        overlayAlignClass: 'items-end justify-between text-left',
        bodyClass: 'p-6 sm:p-7 text-left items-stretch',
        descriptionClass: 'text-justify',
        footerClass: 'flex-row justify-between',
        isHorizontalDesktop: false,
      };
    case 1:
      return {
        wrapperClass: 'w-[90%] mx-auto md:w-full md:col-span-5 md:mt-14',
        cardClass: 'bg-[#FFFDF9] rounded-t-[116px] rounded-b-[26px]',
        mediaWrapClass: 'aspect-[4/3] w-full',
        overlayAlignClass: 'items-end justify-center text-center',
        bodyClass: 'p-6 sm:p-7 text-center items-center',
        descriptionClass: 'text-center max-w-[32ch] mx-auto',
        footerClass: 'flex-row justify-center gap-3',
        isHorizontalDesktop: false,
      };
    case 2:
      return {
        wrapperClass: 'w-[94%] ml-auto md:w-full md:col-span-5',
        cardClass:
          'bg-[#FFFFFF] rounded-tr-[64px] rounded-bl-[64px] rounded-tl-[18px] rounded-br-[18px]',
        mediaWrapClass: 'aspect-[4/3] w-full',
        overlayAlignClass: 'items-end justify-between flex-row-reverse text-right',
        bodyClass: 'p-6 sm:p-7 text-right items-end',
        descriptionClass: 'text-right',
        footerClass: 'flex-row-reverse justify-between w-full',
        isHorizontalDesktop: false,
      };
    case 3:
      return {
        wrapperClass: 'w-[94%] mr-auto md:w-full md:col-span-7 md:mt-10',
        cardClass:
          'bg-[#FFFDF9] rounded-tl-[20px] rounded-tr-[60px] rounded-br-[20px] rounded-bl-[60px] lg:flex-row',
        mediaWrapClass: 'aspect-[16/10] lg:aspect-auto lg:w-[54%] shrink-0',
        overlayAlignClass: 'items-end justify-between text-left',
        bodyClass: 'p-6 sm:p-7 lg:w-[46%] text-left justify-between',
        descriptionClass: 'text-justify',
        footerClass: 'flex-row justify-between w-full',
        isHorizontalDesktop: true,
      };
    case 4:
      return {
        wrapperClass: 'w-[94%] mr-auto md:w-full md:col-span-7',
        cardClass: 'bg-[#FFFBF4] rounded-tl-[76px] rounded-tr-[76px] rounded-b-[26px]',
        mediaWrapClass: 'aspect-[16/10] w-full',
        overlayAlignClass: 'items-end justify-between text-left',
        bodyClass: 'p-6 sm:p-7 text-left items-stretch',
        descriptionClass: 'text-justify',
        footerClass: 'flex-row justify-between',
        isHorizontalDesktop: false,
      };
    default:
      return {
        wrapperClass: 'w-[92%] ml-auto md:w-full md:col-span-5 md:mt-12',
        cardClass:
          'bg-[#FFFFFF] rounded-tl-[52px] rounded-br-[52px] rounded-tr-[18px] rounded-bl-[18px] border-r-[3px] border-r-[#D5A688]/80',
        mediaWrapClass: 'aspect-[4/3] w-full',
        overlayAlignClass: 'items-end justify-between flex-row-reverse text-right',
        bodyClass: 'p-6 sm:p-7 text-right items-end',
        descriptionClass: 'text-right',
        footerClass: 'flex-row-reverse justify-between w-full',
        isHorizontalDesktop: false,
      };
  }
}

export function Home() {
  const { openBooking } = useBooking();
  const { activeServices, categories } = useCatalog();
  const journeyRef = useRef<HTMLDivElement | null>(null);

  const specialtyCards = useMemo<SpecialtyVisualCard[]>(() => {
    const minPriceByCategory = new Map<ServiceCategory, number>();
    const coverByCategory = new Map<ServiceCategory, string>();
    const popularCoverByCategory = new Map<ServiceCategory, string>();

    for (const srv of activeServices) {
      let lowestPrice: number | null = null;

      if (srv.priceOptions && srv.priceOptions.length > 0) {
        for (const opt of srv.priceOptions) {
          if (opt.pricePEN > 0 && (lowestPrice === null || opt.pricePEN < lowestPrice)) {
            lowestPrice = opt.pricePEN;
          }
        }
      } else if (srv.pricePEN !== undefined && srv.pricePEN > 0) {
        lowestPrice = srv.pricePEN;
      }

      if (lowestPrice !== null) {
        const currentMin = minPriceByCategory.get(srv.category);

        if (currentMin === undefined || lowestPrice < currentMin) {
          minPriceByCategory.set(srv.category, lowestPrice);
        }
      }

      const trimmedImage = (srv.image || '').trim();

      if (trimmedImage) {
        if (!coverByCategory.has(srv.category)) {
          coverByCategory.set(srv.category, trimmedImage);
        }

        if (srv.popular && !popularCoverByCategory.has(srv.category)) {
          popularCoverByCategory.set(srv.category, trimmedImage);
        }
      }
    }

    const cards: SpecialtyVisualCard[] = [];

    for (const cat of categories) {
      if (cat.id === 'todos') continue;

      const coverImage =
        popularCoverByCategory.get(cat.id) ||
        coverByCategory.get(cat.id) ||
        CATEGORY_FALLBACK_PHOTOS[cat.id];

      cards.push({
        id: cat.id,
        label: cat.label,
        description: cat.description,
        count: cat.count,
        coverImage,
        minPricePEN: minPriceByCategory.get(cat.id) ?? null,
      });
    }

    return cards;
  }, [activeServices, categories]);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#FAF7F2] text-[#181C18] font-['Montserrat',sans-serif] flex flex-col selection:bg-[#2B3A2B] selection:text-[#FFF2DE]">
      <Header />

      <main className="flex-1">
        {/* 1. HERO SUPERIOR — SE CONSERVA ÍNTEGRO */}
        <EditorialHeroFeed onOpenBooking={() => openBooking()} />

        {/* RECORRIDO COREOGRÁFICO CON PUNTOS INVISIBLES DE ANCLAJE: ESPECIALIDADES → ANA MARIA DÍAZ */}
        <div ref={journeyRef} className="relative overflow-x-clip">
          {/* Sello botánico interactivo que se ancla con intención a cada punto estratégico */}
          <MerakiScrollCompanion
            journeyRef={journeyRef}
            onOpenBooking={() => openBooking()}
            contentVersion={activeServices.length}
          />

          {/* 2. MENÚ VISUAL DE ESPECIALIDADES (SILUETAS ORGÁNICAS + INTERLUDIOS DE ANCLAJE) */}
          <section
            aria-labelledby="home-specialties-heading"
            className="relative z-10 py-16 sm:py-20 lg:py-24 bg-[#FAF7F2] border-b border-[#2B3A2B]/10 text-left"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="pb-10 mb-12 border-b border-[#2B3A2B]/12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <ScrollReveal className="max-w-2xl space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-wide text-[#7E4829]">
                    <span>Catálogo Oficial</span>
                    <span aria-hidden="true">·</span>
                    <span>Estudio Pueblo Libre y a Domicilio</span>
                  </div>
                  <h2
                    id="home-specialties-heading"
                    className="font-['Cormorant_Garamond',serif] text-4xl sm:text-5xl font-semibold text-[#181C18] leading-[1.08] text-balance"
                  >
                    Elige tu especialidad y conoce nuestras tarifas
                  </h2>
                </ScrollReveal>

                {/* Fila de acción separada visualmente del sello de reserva directa */}
                <div className="flex items-center justify-between lg:justify-end gap-4 sm:gap-6 shrink-0">
                  <div className="flex flex-col items-start lg:items-end gap-3">
                    <span className="text-sm text-[#4A524A] tabular-nums">
                      {activeServices.length} tratamientos disponibles
                    </span>
                    <Link
                      to="/catalogo"
                      className="inline-flex items-center gap-2.5 bg-[#2B3A2B] hover:bg-[#1E2A1E] text-[#FFF2DE] px-5 sm:px-6 py-3 rounded-full text-xs font-semibold tracking-wider transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A2B]"
                    >
                      <BookOpen className="w-4 h-4 text-[#D5A688] shrink-0" />
                      <span>Ver catálogo completo</span>
                    </Link>
                  </div>

                  <span
                    aria-hidden="true"
                    className="w-px h-14 bg-[#2B3A2B]/14 shrink-0"
                  />

                  <SealDock id="specialties-header" tone="light" />
                </div>
              </div>

              {/* Composición editorial asimétrica con formas variadas y puntos invisibles de descanso */}
              <div className="flex flex-col gap-9 md:grid md:grid-cols-12 md:gap-x-10 md:gap-y-12 items-start">
                {specialtyCards.map((cat, idx) => {
                  const design = getSpecialtyCardDesign(idx);

                  return (
                    <Fragment key={cat.id}>
                      <ScrollReveal
                        delay={getStaggerDelay(idx)}
                        className={design.wrapperClass}
                      >
                        <Link
                          to={`/catalogo?cat=${cat.id}`}
                          className={`group flex flex-col overflow-hidden border border-[#2B3A2B]/14 shadow-[0_12px_30px_-16px_rgba(24,28,24,0.2)] hover:shadow-[0_22px_44px_-14px_rgba(24,28,24,0.28)] hover:-translate-y-1 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A2B] ${design.cardClass}`}
                        >
                          <div
                            className={`${design.mediaWrapClass} relative overflow-hidden bg-[#263326]`}
                          >
                            <CatalogImage
                              src={cat.coverImage}
                              alt={`Especialidad ${cat.label} en Meraki Spa`}
                              loading="lazy"
                              variant="dark"
                              containerClassName="w-full h-full"
                              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            >
                              <div
                                aria-hidden="true"
                                className="absolute inset-0 bg-gradient-to-t from-[#161E16]/92 via-[#161E16]/32 to-transparent pointer-events-none"
                              />

                              <div
                                className={`absolute inset-x-0 bottom-0 p-5 sm:p-6 flex gap-3 ${design.overlayAlignClass}`}
                              >
                                <div className="min-w-0">
                                  <span className="block text-[11px] font-medium text-[#E8C5AE] tracking-wide tabular-nums mb-0.5">
                                    {cat.count} {cat.count === 1 ? 'servicio' : 'servicios'}
                                  </span>
                                  <h3 className="font-['Cormorant_Garamond',serif] text-2xl sm:text-[28px] font-semibold text-white leading-tight truncate">
                                    {cat.label}
                                  </h3>
                                </div>

                                {cat.minPricePEN !== null && idx % 6 !== 1 && (
                                  <div
                                    className={`shrink-0 ${idx % 6 === 2 || idx % 6 === 5 ? 'text-left' : 'text-right'}`}
                                  >
                                    <span className="block text-[10px] text-white/75 leading-none mb-1">
                                      Desde
                                    </span>
                                    <span className="text-sm font-semibold text-[#FFF2DE] tabular-nums">
                                      S/ {cat.minPricePEN}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </CatalogImage>
                          </div>

                          <div className={`flex flex-col gap-5 ${design.bodyClass}`}>
                            {idx % 6 === 1 && cat.minPricePEN !== null && (
                              <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#7E4829]">
                                <span className="w-6 h-px bg-[#D5A688]" aria-hidden="true" />
                                <span className="tabular-nums">Desde S/ {cat.minPricePEN}</span>
                                <span className="w-6 h-px bg-[#D5A688]" aria-hidden="true" />
                              </div>
                            )}

                            <p
                              className={`text-[13.5px] sm:text-sm text-[#353C35] leading-relaxed ${design.descriptionClass}`}
                            >
                              {cat.description}
                            </p>

                            <div
                              className={`pt-4 border-t border-[#2B3A2B]/10 flex items-center text-xs font-semibold text-[#2B3A2B] ${design.footerClass} ${design.isHorizontalDesktop ? 'mt-auto' : 'w-full'}`}
                            >
                              <span className="group-hover:text-[#7E4829] transition-colors">
                                Explorar tarifas y fotos
                              </span>
                              <span className="w-8 h-8 rounded-full bg-[#EDF2EC] group-hover:bg-[#2B3A2B] text-[#2B3A2B] group-hover:text-[#FFF2DE] flex items-center justify-center transition-colors duration-200 shrink-0">
                                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                              </span>
                            </div>
                          </div>
                        </Link>
                      </ScrollReveal>

                      {/* Pausa móvil #1 (Izquierda) tras tarjeta 1 */}
                      {idx === 0 && (
                        <div className="md:hidden w-full flex items-center justify-between gap-4 py-1">
                          <SealDock id="specialties-after-0" tone="light" />
                          <div className="flex-1 h-px bg-[#2B3A2B]/14" aria-hidden="true" />
                          <span className="text-[11px] font-medium italic font-['Cormorant_Garamond',serif] text-[#2B3A2B] text-right">
                            Manos &amp; pies con detalle
                          </span>
                        </div>
                      )}

                      {/* Punto estratégico (Derecha en móvil / Izquierda en escritorio) entre primer y segundo bloque */}
                      {idx === 1 && (
                        <div className="w-full md:col-span-12 flex flex-row-reverse md:flex-row items-center justify-between gap-5 sm:gap-8 py-1.5">
                          <SealDock id="specialties-interlude-left" tone="light" />
                          <div className="flex-1 h-px bg-[#2B3A2B]/14" aria-hidden="true" />
                          <div className="text-left md:text-right max-w-[210px] sm:max-w-xs">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7E4829]">
                              Atención a medida
                            </p>
                            <p className="font-['Cormorant_Garamond',serif] text-lg sm:text-xl italic text-[#2B3A2B] leading-snug">
                              Cada ritual se adapta a tu tiempo y estilo
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Pausa móvil #2 (Izquierda) tras tarjeta 3 */}
                      {idx === 2 && (
                        <div className="md:hidden w-full flex items-center justify-between gap-4 py-1">
                          <SealDock id="specialties-after-2" tone="light" />
                          <div className="flex-1 h-px bg-[#2B3A2B]/14" aria-hidden="true" />
                          <span className="text-[11px] font-medium italic font-['Cormorant_Garamond',serif] text-[#2B3A2B] text-right">
                            Mirada &amp; suavidad
                          </span>
                        </div>
                      )}

                      {/* Punto estratégico (Derecha en móvil y escritorio) entre segundo y tercer bloque */}
                      {idx === 3 && (
                        <div className="w-full md:col-span-12 flex items-center justify-between gap-5 sm:gap-8 py-1.5">
                          <div className="text-left max-w-[210px] sm:max-w-xs">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7E4829]">
                              Bienestar integral
                            </p>
                            <p className="font-['Cormorant_Garamond',serif] text-lg sm:text-xl italic text-[#2B3A2B] leading-snug">
                              Protocolos de calma para cuerpo y rostro
                            </p>
                          </div>
                          <div className="flex-1 h-px bg-[#2B3A2B]/14" aria-hidden="true" />
                          <SealDock id="specialties-interlude-right" tone="light" />
                        </div>
                      )}

                      {/* Pausa móvil #3 (Izquierda) tras tarjeta 5 */}
                      {idx === 4 && (
                        <div className="md:hidden w-full flex items-center justify-between gap-4 py-1">
                          <SealDock id="specialties-after-4" tone="light" />
                          <div className="flex-1 h-px bg-[#2B3A2B]/14" aria-hidden="true" />
                          <span className="text-[11px] font-medium italic font-['Cormorant_Garamond',serif] text-[#2B3A2B] text-right">
                            Estética facial &amp; relax
                          </span>
                        </div>
                      )}

                      {/* Puente móvil (Derecha) cerrando especialidades hacia los pasos de reserva */}
                      {idx === 5 && (
                        <div className="md:hidden w-full flex items-center justify-between gap-4 pt-2">
                          <span className="text-[11px] font-medium italic font-['Cormorant_Garamond',serif] text-[#2B3A2B] text-left">
                            ¿Lista para tu sesión?
                          </span>
                          <div className="flex-1 h-px bg-[#2B3A2B]/14" aria-hidden="true" />
                          <SealDock id="specialties-after-5" tone="light" />
                        </div>
                      )}
                    </Fragment>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3. RECORRIDO GUIADO EN 3 PASOS ESCULTÓRICOS + POLÍTICAS CLARAS (VERDE BOTÁNICO PROFUNDO) */}
          <section
            aria-labelledby="home-journey-heading"
            className="relative z-10 py-16 sm:py-20 lg:py-24 bg-[#263526] text-[#FFF2DE] text-left"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <ScrollReveal>
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
                  <div className="max-w-2xl space-y-3">
                    <p className="text-xs font-medium tracking-wide text-[#E4B89B]">
                      Cómo reservar tu sesión
                    </p>
                    <h2
                      id="home-journey-heading"
                      className="font-['Cormorant_Garamond',serif] text-4xl sm:text-5xl font-semibold text-white leading-[1.08] text-balance"
                    >
                      De tu elección a tu cita confirmada en tres pasos simples
                    </h2>
                  </div>
                  <p className="text-sm text-[#FFF2DE]/80 max-w-md leading-relaxed lg:text-right">
                    Atención personalizada con reserva previa de 06:00 a 20:00 en nuestro estudio de Pueblo Libre o en la comodidad de tu casa u oficina.
                  </p>
                </div>
              </ScrollReveal>

              {/* Pasos con arquitectura editorial en dos zonas: escenario ilustrado animado + columna tipográfica */}
              <div className="flex flex-col gap-9 sm:gap-12">
                {/* Paso 01 (Izquierda) + Punto estratégico del sello (Derecha) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-10">
                  <ScrollReveal delay={0} className="lg:col-span-8">
                    <article className="overflow-hidden rounded-tr-[56px] rounded-bl-[44px] rounded-tl-[20px] rounded-br-[20px] bg-[#314331] border border-white/14 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.52)] grid grid-cols-1 sm:grid-cols-12">
                      <div className="sm:col-span-5 border-b sm:border-b-0 sm:border-r border-white/10">
                        <BookingStepArt step="select" />
                      </div>

                      <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6 text-left">
                        <div className="space-y-4">
                          <div className="flex items-center gap-3 pb-3 border-b border-white/12">
                            <span className="font-['Cormorant_Garamond',serif] text-3xl sm:text-4xl font-semibold text-[#E4B89B] tabular-nums leading-none">
                              01
                            </span>
                            <span className="w-6 h-px bg-[#E4B89B]/45" aria-hidden="true" />
                            <span className="text-[11px] uppercase tracking-[0.18em] text-[#FFF2DE]/78 font-semibold">
                              Selección
                            </span>
                          </div>

                          <h3 className="font-['Cormorant_Garamond',serif] text-2xl sm:text-[30px] font-semibold text-white leading-[1.15]">
                            Elige tus tratamientos
                          </h3>

                          <p className="text-sm text-[#FFF2DE]/84 leading-relaxed text-justify sm:text-left">
                            Revisa fotografías reales, duración, detalles incluidos y precios transparentes en nuestro catálogo oficial.
                          </p>
                        </div>

                        <div className="pt-4 border-t border-white/10">
                          <Link
                            to="/catalogo"
                            className="inline-flex items-center gap-2 text-xs font-semibold text-[#E4B89B] hover:text-white transition-colors w-fit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4B89B]"
                          >
                            <span>Explorar el catálogo</span>
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  </ScrollReveal>

                  <div className="lg:col-span-4 flex flex-row-reverse lg:flex-row items-center justify-between lg:justify-center gap-5 px-1">
                    <div className="text-left lg:text-right max-w-[190px] sm:max-w-[210px]">
                      <span className="block text-[10px] uppercase tracking-[0.18em] text-[#E4B89B] font-semibold">
                        Acceso directo
                      </span>
                      <p className="font-['Cormorant_Garamond',serif] text-lg italic text-[#FFF2DE]/90 leading-snug">
                        Toca el sello en cualquier momento para agendar
                      </p>
                    </div>
                    <SealDock id="journey-step-right" tone="dark" />
                  </div>
                </div>

                {/* Punto estratégico del sello (Izquierda) + Paso 02 (Derecha, escenario invertido) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-10">
                  <ScrollReveal delay={100} className="lg:col-span-8 lg:order-2">
                    <article className="overflow-hidden rounded-tl-[56px] rounded-br-[44px] rounded-tr-[20px] rounded-bl-[20px] bg-[#314331] border border-white/14 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.52)] grid grid-cols-1 sm:grid-cols-12">
                      <div className="sm:col-span-5 sm:order-2 border-b sm:border-b-0 sm:border-l border-white/10">
                        <BookingStepArt step="schedule" />
                      </div>

                      <div className="sm:col-span-7 sm:order-1 p-6 sm:p-8 flex flex-col justify-between gap-6 text-left sm:text-right sm:items-end">
                        <div className="space-y-4 w-full">
                          <div className="flex items-center sm:flex-row-reverse gap-3 pb-3 border-b border-white/12">
                            <span className="font-['Cormorant_Garamond',serif] text-3xl sm:text-4xl font-semibold text-[#E4B89B] tabular-nums leading-none">
                              02
                            </span>
                            <span className="w-6 h-px bg-[#E4B89B]/45" aria-hidden="true" />
                            <span className="text-[11px] uppercase tracking-[0.18em] text-[#FFF2DE]/78 font-semibold">
                              Agenda online
                            </span>
                          </div>

                          <h3 className="font-['Cormorant_Garamond',serif] text-2xl sm:text-[30px] font-semibold text-white leading-[1.15]">
                            Reserva fecha y horario
                          </h3>

                          <p className="text-sm text-[#FFF2DE]/84 leading-relaxed text-justify sm:text-right">
                            Escoge estudio o domicilio, bloquea tu hora disponible y confirma con el 40% de adelanto por Yape vía WhatsApp.
                          </p>
                        </div>

                        <div className="pt-4 border-t border-white/10 w-full flex sm:justify-end">
                          <button
                            type="button"
                            onClick={() => openBooking()}
                            className="inline-flex items-center gap-2 text-xs font-semibold text-[#E4B89B] hover:text-white transition-colors w-fit cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4B89B]"
                          >
                            <span>Consultar horarios ahora</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </article>
                  </ScrollReveal>

                  <div className="lg:col-span-4 lg:order-1 flex flex-row-reverse lg:flex-row items-center justify-between lg:justify-center gap-5 px-1">
                    <SealDock id="journey-step-left" tone="dark" />
                    <div className="text-right lg:text-left max-w-[190px] sm:max-w-[210px]">
                      <span className="block text-[10px] uppercase tracking-[0.18em] text-[#E4B89B] font-semibold">
                        06:00 a 20:00
                      </span>
                      <p className="font-['Cormorant_Garamond',serif] text-lg italic text-[#FFF2DE]/90 leading-snug">
                        Horarios pensados para tu agenda real
                      </p>
                    </div>
                  </div>
                </div>

                {/* Paso 03: Arco editorial con escena de relajación + Punto puente */}
                <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-10">
                  <ScrollReveal delay={180} className="lg:col-span-8">
                    <article className="overflow-hidden rounded-t-[52px] rounded-b-[24px] bg-[#314331] border border-white/14 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.52)] grid grid-cols-1 sm:grid-cols-12">
                      <div className="sm:col-span-5 border-b sm:border-b-0 sm:border-r border-white/10">
                        <BookingStepArt step="relax" />
                      </div>

                      <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6 text-left">
                        <div className="space-y-4">
                          <div className="flex items-center gap-3 pb-3 border-b border-white/12">
                            <span className="font-['Cormorant_Garamond',serif] text-3xl sm:text-4xl font-semibold text-[#E4B89B] tabular-nums leading-none">
                              03
                            </span>
                            <span className="w-6 h-px bg-[#E4B89B]/45" aria-hidden="true" />
                            <span className="text-[11px] uppercase tracking-[0.18em] text-[#FFF2DE]/78 font-semibold">
                              Sesión Meraki
                            </span>
                          </div>

                          <h3 className="font-['Cormorant_Garamond',serif] text-2xl sm:text-[30px] font-semibold text-white leading-[1.15]">
                            Disfruta sin contratiempos
                          </h3>

                          <p className="text-sm text-[#FFF2DE]/84 leading-relaxed text-justify sm:text-left">
                            Te esperamos en Calle Agustín Gamarra 515 (Pueblo Libre) o llegamos puntualmente a tu dirección con equipo esterilizado.
                          </p>
                        </div>

                        <div className="pt-4 border-t border-white/10">
                          <Link
                            to="/como-reservar"
                            className="inline-flex items-center gap-2 text-xs font-semibold text-[#E4B89B] hover:text-white transition-colors w-fit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4B89B]"
                          >
                            <span>Ver guía completa de reserva</span>
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  </ScrollReveal>

                  <div className="lg:col-span-4 flex flex-row-reverse lg:flex-row items-center justify-between lg:justify-center gap-5 px-1">
                    <div className="text-left lg:text-right max-w-[185px]">
                      <span className="block text-[10px] uppercase tracking-[0.18em] text-[#E4B89B] font-semibold">
                        Reserva segura
                      </span>
                      <p className="font-['Cormorant_Garamond',serif] text-lg italic text-[#FFF2DE]/90 leading-snug">
                        Confirmación rápida por WhatsApp
                      </p>
                    </div>
                    <SealDock id="journey-step-3" tone="dark" />
                  </div>
                </div>
              </div>

              {/* Franja integrada de condiciones clave */}
              <ScrollReveal delay={100}>
                <div className="mt-14 pt-10 border-t border-white/15">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-7">
                    <div className="flex items-center gap-2.5 text-white">
                      <ShieldCheck className="w-5 h-5 text-[#E4B89B] shrink-0" />
                      <h3 className="font-['Cormorant_Garamond',serif] text-2xl font-semibold">
                        Condiciones claras antes de tu primera cita
                      </h3>
                    </div>
                    <Link
                      to="/como-reservar"
                      className="text-xs font-medium text-[#E4B89B] hover:text-white underline underline-offset-4 transition-colors"
                    >
                      Leer políticas completas
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {OPERATIONAL_POLICIES.map((policy) => (
                      <div key={policy.title} className="space-y-1.5">
                        <h4 className="text-sm font-semibold text-white">
                          {policy.title}
                        </h4>
                        <p className="text-xs text-[#FFF2DE]/78 leading-relaxed">
                          {policy.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </section>

          {/* 4. DESTINO FINAL DEL SELLO VIAJERO: FUNDADORA ANA MARIA DÍAZ */}
          <section
            aria-labelledby="home-founder-heading"
            className="relative z-10 py-16 sm:py-20 lg:py-24 bg-[#F1E5D3] border-b border-[#2B3A2B]/12 text-left"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {/* Entrada móvil (Derecha) acompañando el retrato de Ana Maria */}
              <div className="lg:hidden flex items-center justify-between gap-4 pb-6">
                <div className="text-left">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7E4829]">
                    Especialista principal
                  </p>
                  <p className="font-['Cormorant_Garamond',serif] text-xl italic text-[#2B3A2B] leading-snug">
                    Conoce a Ana Maria Díaz
                  </p>
                </div>
                <SealDock id="founder-portrait" tone="sand" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                {/* Tarjeta editorial de retrato — conserva el retrato centrado 345px de Ana Maria */}
                <ScrollReveal variant="soft-scale" className="lg:col-span-5">
                  <div className="bg-[#FFFDF9] rounded-tl-[52px] rounded-tr-[22px] rounded-br-[52px] rounded-bl-[22px] p-6 sm:p-7 border border-[#2B3A2B]/14 shadow-[0_14px_34px_-16px_rgba(24,28,24,0.22)]">
                    <div
                      style={{ width: '100%', height: '345px' }}
                      className="rounded-tl-[36px] rounded-tr-[16px] rounded-br-[16px] rounded-bl-[16px] overflow-hidden bg-[#2B3A2B] flex items-center justify-center mb-6 border border-[#2B3A2B]/12"
                    >
                      <img
                        src="/assets/aistudio/1030391_6813bec7.jpg"
                        alt="Ana Maria Díaz, fundadora de Meraki Spa"
                        referrerPolicy="no-referrer"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          objectPosition: 'center 25%',
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-[#7E4829] tracking-wide">
                        Fundadora y Especialista Principal
                      </p>
                      <h3 className="font-['Cormorant_Garamond',serif] text-3xl font-semibold text-[#181C18]">
                        Ana Maria Díaz
                      </h3>
                      <p className="text-xs font-medium text-[#2B3A2B]">
                        Más de 10 años de trayectoria en estética integral
                      </p>
                    </div>

                    <p className="text-sm text-[#353C35] leading-relaxed text-justify mt-4 mb-6">
                      Especialista en cuidado de uñas, pestañas, masoterapia y tratamientos faciales, dedicada a transformar cada sesión en un espacio real de calma y bienestar.
                    </p>

                    <div className="pt-4 border-t border-[#2B3A2B]/12 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-[#4A524A]">
                        <MapPin className="w-3.5 h-3.5 text-[#7E4829] shrink-0" />
                        <span>Pueblo Libre y a domicilio</span>
                      </span>
                      <Link
                        to="/nosotros"
                        className="inline-flex items-center gap-1 font-semibold text-[#2B3A2B] hover:text-[#7E4829] transition-colors"
                      >
                        <span>Conoce nuestra historia</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </ScrollReveal>

                {/* Manifiesto + Sello final de firma & reserva */}
                <div className="lg:col-span-7 space-y-6 lg:pl-6">
                  <div className="flex flex-row-reverse lg:flex-row items-center justify-between gap-4 pb-2 border-b border-[#2B3A2B]/14">
                    <div className="space-y-1 text-right lg:text-left">
                      <p className="text-xs font-semibold tracking-wide text-[#7E4829]">
                        Propósito de Marca
                      </p>
                      <p className="font-['Cormorant_Garamond',serif] text-base sm:text-lg italic text-[#2B3A2B]">
                        Atención directa de Ana Maria Díaz
                      </p>
                    </div>
                    <SealDock id="founder-signature" tone="sand" />
                  </div>

                  <ScrollReveal delay={100} className="space-y-6">
                    <h2
                      id="home-founder-heading"
                      className="font-['Cormorant_Garamond',serif] text-3xl sm:text-4xl lg:text-[46px] font-semibold text-[#181C18] leading-[1.1] text-balance"
                    >
                      “Tenemos como principal objetivo que te sientas feliz y empoderada”
                    </h2>

                    <div className="space-y-4 text-[15px] text-[#2B312B] leading-relaxed max-w-2xl text-justify">
                      <p>
                        Sabemos lo valioso que es tu tiempo. Entre el tráfico de Lima, el trabajo y la rutina diaria, reservar horas para trasladarte a un spa tradicional suele quedar postergado.
                      </p>
                      <p>
                        Por eso creamos Meraki: para acercar una atención estética de nivel profesional —con protocolos hospitalarios de higiene y cosmética seleccionada— a nuestro estudio en Pueblo Libre o directamente a la puerta de tu hogar u oficina.
                      </p>
                    </div>

                    <div className="pt-6 border-t border-[#2B3A2B]/18 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                      {BRAND_STANDARDS.map((item) => (
                        <div key={item.title} className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-full bg-[#2B3A2B] text-[#FFF2DE] flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3.5 h-3.5 text-[#E4B89B]" />
                          </span>
                          <div>
                            <h3 className="text-sm font-semibold text-[#181C18]">
                              {item.title}
                            </h3>
                            <p className="text-xs text-[#434B43] leading-relaxed mt-0.5">
                              {item.detail}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollReveal>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* 5. TESTIMONIOS REALES */}
        <section
          aria-labelledby="home-testimonials-heading"
          className="py-16 sm:py-20 lg:py-24 bg-[#FFFDF9] text-left"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
                <div className="space-y-2 max-w-xl">
                  <p className="text-xs font-semibold tracking-wide text-[#7E4829]">
                    Opiniones de Nuestras Clientas
                  </p>
                  <h2
                    id="home-testimonials-heading"
                    className="font-['Cormorant_Garamond',serif] text-4xl sm:text-5xl font-semibold text-[#181C18] leading-[1.08] text-balance"
                  >
                    La confianza de cuidarte con calma
                  </h2>
                </div>
                <p className="text-sm text-[#4A524A] max-w-sm">
                  Experiencias reales de clientas atendidas en estudio y a domicilio en Lima.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
              {TESTIMONIALS.map((t, idx) => (
                <ScrollReveal key={t.id} delay={getStaggerDelay(idx)} className="h-full">
                  <article className="h-full rounded-2xl bg-[#F6EFE4] border border-[#2B3A2B]/14 p-7 sm:p-8 flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                      <div
                        className="flex items-center gap-1 text-[#8A4F2E]"
                        aria-label={`Calificación ${t.rating} de 5 estrellas`}
                      >
                        {[...Array(t.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-current" />
                        ))}
                      </div>
                      <p className="font-['Cormorant_Garamond',serif] text-xl sm:text-[22px] text-[#181C18] italic leading-relaxed">
                        “{t.comment}”
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#2B3A2B]/14 space-y-0.5">
                      <span className="font-semibold text-sm text-[#181C18] block">
                        {t.author}
                      </span>
                      <span className="text-xs font-medium text-[#2B3A2B] block">
                        {t.role} · {t.location}
                      </span>
                      <span className="text-xs text-[#555E55] block pt-0.5">
                        Tratamiento: {t.service}
                      </span>
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* 6. CIERRE Y RESERVA DIRECTA */}
        <section
          aria-labelledby="home-cta-heading"
          className="py-16 sm:py-20 bg-[#1F2C1F] text-[#FFF2DE] border-t border-[#D5A688]/30"
        >
          <ScrollReveal variant="soft-scale">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#E4B89B]">
                Agenda Online · Horario 06:00 a 20:00
              </p>

              <h2
                id="home-cta-heading"
                className="font-['Cormorant_Garamond',serif] text-4xl sm:text-5xl lg:text-[54px] font-semibold text-white leading-[1.08] max-w-3xl mx-auto text-balance"
              >
                Reserva tu momento Meraki en estudio o a domicilio
              </h2>

              <p className="text-sm sm:text-base text-[#FFF2DE]/82 max-w-xl mx-auto leading-relaxed">
                Elige tu tratamiento, verifica los horarios disponibles del día y asegura tu atención personalizada con Ana Maria Díaz.
              </p>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => openBooking()}
                  className="w-full sm:w-auto bg-[#D5A688] hover:bg-[#E1B89D] text-[#181C18] px-8 py-4 rounded-full text-xs font-bold uppercase tracking-[0.14em] shadow-lg transition-colors duration-200 inline-flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFF2DE]"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Agendar cita ahora</span>
                </button>

                <Link
                  to="/catalogo"
                  className="w-full sm:w-auto bg-transparent hover:bg-white/10 text-[#FFF2DE] border border-[#FFF2DE]/35 px-8 py-4 rounded-full text-xs font-semibold uppercase tracking-[0.14em] transition-colors duration-200 inline-flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4B89B]"
                >
                  <span>Explorar catálogo</span>
                  <ArrowRight className="w-4 h-4 text-[#E4B89B]" />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <Footer />
      <FloatingWhatsAppButton />
    </div>
  );
}
