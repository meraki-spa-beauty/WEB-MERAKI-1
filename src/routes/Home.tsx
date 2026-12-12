import { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  MapPin,
  Star,
} from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { FloatingWhatsAppButton } from '../components/layout/FloatingWhatsAppButton';
import { EditorialHeroFeed } from '../components/sections/EditorialHeroFeed';
import { BookingJourneyPath } from '../components/sections/BookingJourneyPath';
import { MerakiScrollCompanion, SealDock } from '../components/sections/MerakiScrollCompanion';
import {
  SpecialtyArcPairs,
  type SpecialtyArcItem,
} from '../components/sections/SpecialtyArcPairs';
import { ScrollReveal, getStaggerDelay } from '../components/ui/ScrollReveal';
import { TESTIMONIALS } from '../data/spaData';
import { useBooking } from '../context/BookingContext';
import { useCatalog } from '../context/CatalogContext';
import type { ServiceCategory } from '../types';

const CATEGORY_FALLBACK_PHOTOS: Record<ServiceCategory, string> = {
  manos: '/assets/catalog/manos-esmalte-gel.webp',
  pies: '/assets/catalog/pies-gel.webp',
  pestanas: '/assets/catalog/pestanas-lifting.webp',
  depilacion: '/assets/catalog/depilacion-facial-cejas.webp',
  masajes: '/assets/catalog/masaje-relajante.webp',
  faciales: '/assets/catalog/facial-profundo.webp',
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

export function Home() {
  const { openBooking } = useBooking();
  const { activeServices, categories } = useCatalog();
  const journeyRef = useRef<HTMLDivElement | null>(null);

  const specialtyCards = useMemo<SpecialtyArcItem[]>(() => {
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

    const cards: SpecialtyArcItem[] = [];

    for (const cat of categories) {
      if (cat.id === 'todos') continue;

      const coverImage =
        popularCoverByCategory.get(cat.id) ||
        coverByCategory.get(cat.id) ||
        CATEGORY_FALLBACK_PHOTOS[cat.id];

      cards.push({
        id: cat.id,
        label: cat.label,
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
        <div ref={journeyRef} className="relative overflow-x-clip bg-[#FAF7F2]">
          {/* Sello botánico interactivo que se ancla con intención a cada punto estratégico */}
          <MerakiScrollCompanion
            journeyRef={journeyRef}
            onOpenBooking={() => openBooking()}
            contentVersion={activeServices.length}
          />

          {/* 2. MENÚ VISUAL DE ESPECIALIDADES (SILUETAS ORGÁNICAS + INTERLUDIOS DE ANCLAJE) */}
          <section
            aria-labelledby="home-specialties-heading"
            className="relative z-20 pt-16 sm:pt-20 lg:pt-24 pb-6 sm:pb-8 lg:pb-10 bg-transparent text-left"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="pb-10 mb-12 border-b border-[#2B3A2B]/12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="max-w-2xl space-y-3 meraki-animate-enter">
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
                </div>

                {/* Fila de acción separada visualmente del sello de reserva directa */}
                <div className="flex items-center justify-between lg:justify-end gap-4 sm:gap-6 shrink-0 meraki-animate-enter">
                  <div className="flex flex-col items-start lg:items-end gap-3">
                    <span className="text-sm text-[#4A524A] tabular-nums">
                      {activeServices.length} tratamientos disponibles
                    </span>
                    <Link
                      to="/catalogo"
                      className="meraki-btn-fluid group inline-flex items-center gap-2.5 bg-[#2B3A2B] hover:bg-[#1E2A1E] text-[#FFF2DE] px-5 sm:px-6 py-3 rounded-full text-xs font-semibold tracking-wider shadow-sm hover:shadow-md whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A2B]"
                    >
                      <BookOpen className="w-4 h-4 text-[#D5A688] shrink-0 transition-transform duration-300 group-hover:scale-110" />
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
            </div>

            {/* Pares temáticos en semicírculos de ~200° cercanos a los bordes laterales de la pantalla */}
            <div className="max-w-[1440px] mx-auto px-1.5 sm:px-3 lg:px-4">
              <SpecialtyArcPairs cards={specialtyCards} />
            </div>
          </section>

          {/* 3. RECORRIDO GUIADO EN CAMINO ZIGZAGUEANTE SIN TARJETAS + APERTURA INFERIOR */}
          <BookingJourneyPath onOpenBooking={() => openBooking()} policies={OPERATIONAL_POLICIES} />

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
                  <div className="group bg-[#FFFDF9] rounded-tl-[52px] rounded-tr-[22px] rounded-br-[52px] rounded-bl-[22px] p-6 sm:p-7 border border-[#2B3A2B]/14 shadow-[0_14px_34px_-16px_rgba(24,28,24,0.22)] transition-all duration-300 hover:shadow-[0_20px_42px_-16px_rgba(24,28,24,0.28)]">
                    <div
                      style={{ width: '100%', height: '345px' }}
                      className="rounded-tl-[36px] rounded-tr-[16px] rounded-br-[16px] rounded-bl-[16px] overflow-hidden bg-[#2B3A2B] flex items-center justify-center mb-6 border border-[#2B3A2B]/12"
                    >
                      <img
                        src="/assets/aistudio/1030391_6813bec7.webp"
                        alt="Ana Maria Díaz, fundadora de Meraki Spa"
                        loading="eager"
                        fetchPriority="low"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          objectPosition: 'center 36%',
                        }}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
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
                        className="group/link inline-flex items-center gap-1 font-semibold text-[#2B3A2B] hover:text-[#7E4829] transition-colors"
                      >
                        <span>Conoce nuestra historia</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/link:translate-x-1" />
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
                      {BRAND_STANDARDS.map((item, idx) => (
                        <ScrollReveal key={item.title} delay={idx * 70}>
                          <div className="group flex items-start gap-3">
                            <span className="w-6 h-6 rounded-full bg-[#2B3A2B] text-[#FFF2DE] flex items-center justify-center shrink-0 mt-0.5 transition-transform duration-300 group-hover:scale-110">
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
                        </ScrollReveal>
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
          className="meraki-cv-auto py-16 sm:py-20 lg:py-24 bg-[#FFFDF9] text-left"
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
                  <article className="meraki-cream-card group h-full rounded-2xl bg-[#F6EFE4] border border-[#2B3A2B]/14 p-7 sm:p-8 flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                      <div
                        className="flex items-center gap-1 text-[#8A4F2E] transition-transform duration-300 origin-left group-hover:scale-105"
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
          className="meraki-cv-auto py-16 sm:py-20 bg-[#1F2C1F] text-[#FFF2DE] border-t border-[#D5A688]/30"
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
                  className="meraki-btn-fluid group w-full sm:w-auto bg-[#D5A688] hover:bg-[#E1B89D] text-[#181C18] px-8 py-4 rounded-full text-xs font-bold uppercase tracking-[0.14em] shadow-lg inline-flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFF2DE]"
                >
                  <Calendar className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
                  <span>Agendar cita ahora</span>
                </button>

                <Link
                  to="/catalogo"
                  className="meraki-btn-fluid group w-full sm:w-auto bg-transparent hover:bg-white/10 text-[#FFF2DE] border border-[#FFF2DE]/35 px-8 py-4 rounded-full text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4B89B]"
                >
                  <span>Explorar catálogo</span>
                  <ArrowRight className="w-4 h-4 text-[#E4B89B] transition-transform duration-300 group-hover:translate-x-1" />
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
