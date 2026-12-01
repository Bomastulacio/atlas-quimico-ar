import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  LayoutGrid,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import type { Producto } from '@/schemas';
import type { ChainCardSummary, ProcesoCompleto } from '@/data';
import { getCategoryAccent } from '@/lib/categoryAccent';
import { getCategoryMedia } from '@/lib/categoryMedia';
import { ProductIcon } from './ProductIcon';

interface ProcessDeckPreviewProps {
  productos: Producto[];
  procesosVerificados: ProcesoCompleto[];
  chainSummaries: ChainCardSummary[];
  esEjemplo: boolean;
}

const EASE = [0.22, 1, 0.36, 1] as const;

const SPRING_TAB = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
  mass: 0.85,
};

const SPRING_CARD = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 30,
};

const CATEGORIA_ORDER: Producto['categoria'][] = [
  'metalurgia',
  'mineria_quimica',
  'fertilizantes',
  'agroindustria',
  'petroquimica',
  'bioenergia',
];

const CATEGORIA_META: Record<
  Producto['categoria'],
  { label: string; pantone: string; subtitle: string }
> = {
  metalurgia: {
    label: 'Metalurgia',
    pantone: 'Pantone 2194 C · Cerúleo',
    subtitle: 'Electrólisis de aluminio, oro-plata doré y galvanizado industrial',
  },
  mineria_quimica: {
    label: 'Minería química',
    pantone: 'Pantone 3285 C · Jade',
    subtitle: 'Litio en salares, soda Solvay, cal industrial, cemento y sal refinada',
  },
  fertilizantes: {
    label: 'Fertilizantes',
    pantone: 'Pantone 285 C · Cobalto',
    subtitle: 'Síntesis Haber-Bosch de amoníaco y granulación de urea en Bahía Blanca',
  },
  agroindustria: {
    label: 'Agroindustria',
    pantone: 'Pantone 1675 C · Terracota',
    subtitle: 'Up-River oleaginoso, celulosa Kraft, algodón, taninos y bioactivos',
  },
  petroquimica: {
    label: 'Petroquímica',
    pantone: 'Pantone 1795 C · Carmín',
    subtitle: 'Steam cracking, etileno, polietilenos, PVC, metanol, polipropileno y GLP',
  },
  bioenergia: {
    label: 'Bioenergía',
    pantone: 'Pantone 3395 C · Esmeralda',
    subtitle: 'Biodiésel FAME santafesino y bioetanol anhidro de maíz y caña de azúcar',
  },
};

interface ChainEditorialCardProps {
  item: ChainCardSummary;
  index: number;
  className?: string;
}

const ChainEditorialCard = memo(function ChainEditorialCard({
  item,
  index,
  className = '',
}: ChainEditorialCardProps) {
  const { producto } = item;
  const accent = getCategoryAccent(producto.categoria);
  const media = getCategoryMedia(producto.categoria);
  const meta = CATEGORIA_META[producto.categoria];
  const numLabel = String(index + 1).padStart(2, '0');

  return (
    <a
      href={`/productos/${producto.producto_id}`}
      className={`bencho-press group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-rule bg-white shadow-[0_12px_30px_-20px_rgba(12,29,51,0.16)] transition-colors duration-150 hover:border-cobalt/65 hover:shadow-[0_20px_42px_-20px_rgba(14,107,168,0.28)] ${className}`}
    >
      {/* Filete cromático superior Pantone */}
      <span
        className="absolute inset-x-0 top-0 z-20 h-1"
        style={{ backgroundColor: accent }}
        aria-hidden="true"
      />

      {/* Cabecera fotográfica editorial sin personas fundida hacia blanco porcelana */}
      <div>
        <div className="relative h-40 w-full overflow-hidden bg-stone-subtle">
          <picture className="pointer-events-none block h-full w-full">
            <source srcSet={media.webp} type="image/webp" />
            <img
              src={media.jpg}
              alt={media.alt}
              width={media.width}
              height={media.height}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
            />
          </picture>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white via-white/35 to-[#0C1D33]/20"
          />
          <span className="absolute left-3.5 top-3.5 z-10 rounded-full border border-white/80 bg-white/92 px-2.5 py-0.5 text-[11px] font-medium text-ink tabular-nums shadow-2xs backdrop-blur-xs">
            {numLabel} · {meta.label}
          </span>
          {producto.formula_quimica && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1 right-4 z-10 select-none font-display text-[34px] font-medium leading-none tracking-[-0.04em] text-ink/[0.13] tabular-nums"
            >
              {producto.formula_quimica}
            </span>
          )}
        </div>

        <div className="px-5 pt-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-stone-bg text-ink transition-colors duration-150 group-hover:bg-[var(--card-accent)] group-hover:text-white"
                style={{ ['--card-accent' as string]: accent }}
              >
                <ProductIcon iconId={producto.icono_id} size={17} />
              </span>
              <span className="truncate text-[12px] font-medium text-ink-muted">
                {item.jurisdicciones}
              </span>
            </div>
            {producto.formula_quimica && (
              <span className="shrink-0 rounded-md bg-stone-bg px-2 py-0.5 text-[12px] font-medium text-ink-muted tabular-nums">
                {producto.formula_quimica}
              </span>
            )}
          </div>

          <h3 className="mt-3.5 font-display text-[17px] font-medium leading-snug tracking-[-0.015em] text-ink group-hover:text-cobalt">
            {producto.nombre}
          </h3>

          <p className="mt-2 line-clamp-3 text-[13.5px] font-normal leading-relaxed text-ink-muted">
            {producto.descripcion_corta}
          </p>
        </div>
      </div>

      <div className="mx-5 mb-5 mt-5 border-t border-rule/80 pt-3.5">
        <div className="flex items-end justify-between gap-3 tabular-nums">
          <div>
            <p className="text-[11.5px] text-ink-muted">{item.metricaLabel}</p>
            <p className="mt-0.5 font-display text-[18px] font-medium leading-tight tracking-[-0.015em] text-ink">
              {item.metricaValor}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-stone-bg px-2.5 py-1 text-[12px] font-medium text-cobalt transition-colors duration-150 group-hover:bg-ochre-metal group-hover:text-white">
            <span>Ficha y PFD</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </a>
  );
});

export function ProcessDeckPreview({
  productos,
  procesosVerificados,
  chainSummaries,
}: ProcessDeckPreviewProps) {
  const [activeView, setActiveView] = useState<'cadenas' | 'proceso'>('cadenas');
  const [layoutMode, setLayoutMode] = useState<'carousel' | 'grid'>('carousel');
  const [selectedCategory, setSelectedCategory] = useState<Producto['categoria'] | 'todas'>('todas');
  const [hoveredCategory, setHoveredCategory] = useState<Producto['categoria'] | null>(null);
  const [carouselPage, setCarouselPage] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(3);
  const [selectedProcesoId, setSelectedProcesoId] = useState<string>(
    procesosVerificados[0]?.proceso.proceso_id ?? ''
  );
  const [selectedStepByProcess, setSelectedStepByProcess] = useState<Record<string, string>>({});

  const prefersReduced = useReducedMotion() ?? false;
  const mobileTrackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const updateCardsPerView = () => {
      const w = window.innerWidth;
      if (w >= 1280) setCardsPerView(3);
      else if (w >= 768) setCardsPerView(2);
      else setCardsPerView(1);
    };
    updateCardsPerView();
    window.addEventListener('resize', updateCardsPerView);
    return () => window.removeEventListener('resize', updateCardsPerView);
  }, []);

  const categoryCounts = useMemo(() => {
    const counts = new Map<Producto['categoria'], number>();
    for (const item of chainSummaries) {
      const cat = item.producto.categoria;
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return counts;
  }, [chainSummaries]);

  const filteredChains = useMemo(() => {
    if (selectedCategory === 'todas') return chainSummaries;
    return chainSummaries.filter((item) => item.producto.categoria === selectedCategory);
  }, [chainSummaries, selectedCategory]);

  const accordionFocusedCategory: Producto['categoria'] =
    hoveredCategory ?? (selectedCategory !== 'todas' ? selectedCategory : 'metalurgia');

  const totalPages = Math.max(1, Math.ceil(filteredChains.length / cardsPerView));
  const safePage = Math.min(carouselPage, totalPages - 1);

  const visibleCarouselSlice = useMemo(() => {
    const start = safePage * cardsPerView;
    return filteredChains.slice(start, start + cardsPerView);
  }, [filteredChains, safePage, cardsPerView]);

  const handleSelectCategory = useCallback((cat: Producto['categoria'] | 'todas') => {
    setSelectedCategory((prev) => (prev === cat ? 'todas' : cat));
    setCarouselPage(0);
    if (mobileTrackRef.current) {
      mobileTrackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  }, []);

  const handleStepPage = useCallback(
    (delta: number) => {
      setCarouselPage((prev) => {
        const next = prev + delta;
        if (next < 0) return totalPages - 1;
        if (next >= totalPages) return 0;
        return next;
      });
    },
    [totalPages]
  );

  // Explorador paso a paso (Bencho Card Swap)
  const activeBundle =
    procesosVerificados.find((b) => b.proceso.proceso_id === selectedProcesoId) ??
    procesosVerificados[0] ??
    null;

  const pasosActivos = activeBundle?.pasos ?? [];
  const activeProcessId = activeBundle?.proceso.proceso_id ?? '';
  const defaultStep =
    pasosActivos.find((p) => p.tipo_paso === 'reaccion') ?? pasosActivos[0] ?? null;

  const selectedStepId = selectedStepByProcess[activeProcessId] ?? defaultStep?.paso_id ?? '';
  const selectedStepIdx = Math.max(
    0,
    pasosActivos.findIndex((p) => p.paso_id === selectedStepId)
  );
  const selectedStep = pasosActivos[selectedStepIdx] ?? defaultStep ?? null;

  const stackedSteps = useMemo(() => {
    if (pasosActivos.length === 0) return [];
    const ordered: Array<{ paso: (typeof pasosActivos)[number]; depth: number }> = [];
    const maxVisible = Math.min(4, pasosActivos.length);
    for (let d = 0; d < maxVisible; d++) {
      const idx = (selectedStepIdx + d) % pasosActivos.length;
      ordered.push({ paso: pasosActivos[idx]!, depth: d });
    }
    return ordered;
  }, [pasosActivos, selectedStepIdx]);

  const handleAdvanceStepCard = useCallback(() => {
    if (pasosActivos.length <= 1 || !activeProcessId) return;
    const nextIdx = (selectedStepIdx + 1) % pasosActivos.length;
    const nextPaso = pasosActivos[nextIdx];
    if (!nextPaso) return;
    setSelectedStepByProcess((prev) => ({
      ...prev,
      [activeProcessId]: nextPaso.paso_id,
    }));
  }, [pasosActivos, activeProcessId, selectedStepIdx]);

  const energiaText =
    activeBundle?.proceso.energia_especifica.estado === 'dato'
      ? `${activeBundle.proceso.energia_especifica.valor.toLocaleString('es-AR', { minimumFractionDigits: 2 })} ${activeBundle.proceso.energia_especifica.unidad}`
      : 'Sin datos';

  const recicloCount =
    activeBundle?.conexiones.filter((c) => c.tipo_corriente === 'reciclo').length ?? 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-6">
        {/* Cabecera Pantone celeste + switcher segmentado */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5">
          <div className="max-w-2xl">
            <h2 className="font-display text-[24px] font-medium leading-[1.15] tracking-[-0.022em] text-ink">
              Cadenas industriales y procesos químicos
            </h2>
            <p className="mt-2 text-[15px] font-normal text-ink-muted">
              Explorá los 6 grandes rubros sin perderte en el scroll: filtrá por complejo industrial
              o recorré las reacciones etapa por etapa.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {activeView === 'cadenas' && (
              <button
                type="button"
                onClick={() =>
                  setLayoutMode((m) => (m === 'carousel' ? 'grid' : 'carousel'))
                }
                className="bencho-press inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rule bg-white px-3.5 py-1.5 text-[13px] font-medium text-ink shadow-2xs transition-colors duration-150 hover:border-cobalt hover:text-cobalt"
              >
                {layoutMode === 'carousel' ? (
                  <>
                    <LayoutGrid className="h-3.5 w-3.5 text-cobalt" />
                    <span>Ver las {filteredChains.length} en grilla</span>
                  </>
                ) : (
                  <>
                    <SlidersHorizontal className="h-3.5 w-3.5 text-cobalt" />
                    <span>Vista carrusel interactivo</span>
                  </>
                )}
              </button>
            )}

            <div
              role="tablist"
              aria-label="Vista de cadenas y procesos"
              className="inline-flex rounded-full border border-rule bg-stone-subtle p-1 text-[13px]"
            >
              {(
                [
                  { id: 'cadenas', label: `Las ${productos.length} cadenas` },
                  { id: 'proceso', label: 'Explorador paso a paso' },
                ] as const
              ).map((tab) => {
                const isActive = activeView === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={isActive}
                    type="button"
                    onClick={() => setActiveView(tab.id)}
                    className={`relative cursor-pointer rounded-full px-4 py-1.5 font-medium transition-colors duration-150 ${
                      isActive ? 'text-white' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="process-section-tab"
                        transition={SPRING_TAB}
                        className="absolute inset-0 rounded-full bg-cobalt shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeView === 'cadenas' && (
            <motion.div
              key="cadenas-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE }}
              className="space-y-6"
            >
              {/* Bloque 1 estilo Bencho Image Accordion: 6 rubros industriales en fotografía */}
              <div className="rounded-2xl border border-rule bg-white p-4 shadow-[0_16px_40px_-24px_rgba(12,29,51,0.14)] sm:p-5">
                <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[13px]">
                    <Layers className="h-4 w-4 text-cobalt" />
                    <span className="font-medium text-ink">
                      Elegí un rubro para enfocar sus cadenas
                    </span>
                    <span className="hidden text-ink-muted sm:inline">
                      ({selectedCategory === 'todas'
                        ? `Mostrando todas las ${chainSummaries.length} cadenas`
                        : `${CATEGORIA_META[selectedCategory].label} · ${filteredChains.length} cadenas`})
                    </span>
                  </div>

                  {selectedCategory !== 'todas' && (
                    <button
                      type="button"
                      onClick={() => handleSelectCategory('todas')}
                      className="bencho-press cursor-pointer rounded-full border border-cobalt/35 bg-[#EBF4FC] px-3 py-1 text-[12px] font-medium text-cobalt hover:bg-cobalt hover:text-white"
                    >
                      Mostrar las {chainSummaries.length} cadenas
                    </button>
                  )}
                </div>

                {/* Desktop Image Accordion (expandible fluido al hover y click) */}
                <div
                  className="hidden h-[230px] gap-2.5 md:flex"
                  onMouseLeave={() => setHoveredCategory(null)}
                >
                  {CATEGORIA_ORDER.map((cat) => {
                    const meta = CATEGORIA_META[cat];
                    const media = getCategoryMedia(cat);
                    const accent = getCategoryAccent(cat);
                    const count = categoryCounts.get(cat) ?? 0;
                    const isSelected = selectedCategory === cat;
                    const isExpanded = accordionFocusedCategory === cat;

                    return (
                      <button
                        key={cat}
                        type="button"
                        onMouseEnter={() => setHoveredCategory(cat)}
                        onFocus={() => setHoveredCategory(cat)}
                        onClick={() => handleSelectCategory(cat)}
                        aria-pressed={isSelected}
                        style={{
                          flexGrow: isExpanded ? 3.2 : 1,
                          flexBasis: 0,
                        }}
                        className={`group relative flex min-w-[74px] cursor-pointer flex-col justify-end overflow-hidden rounded-xl border text-left transition-[flex-grow,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isSelected
                            ? 'border-cobalt ring-2 ring-cobalt/35 shadow-[0_18px_36px_-16px_rgba(14,107,168,0.45)]'
                            : 'border-rule/70 hover:border-cobalt/50'
                        }`}
                      >
                        <picture className="pointer-events-none absolute inset-0 h-full w-full">
                          <source srcSet={media.webp} type="image/webp" />
                          <img
                            src={media.jpg}
                            alt={meta.label}
                            width={media.width}
                            height={media.height}
                            loading="lazy"
                            decoding="async"
                            className={`h-full w-full object-cover object-center transition-transform duration-700 ${
                              isExpanded ? 'scale-105' : 'scale-100 opacity-85'
                            }`}
                          />
                        </picture>
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                            isExpanded
                              ? 'bg-gradient-to-t from-[#081A2E]/92 via-[#081A2E]/42 to-transparent'
                              : 'bg-gradient-to-t from-[#081A2E]/90 via-[#081A2E]/55 to-[#081A2E]/25'
                          }`}
                        />

                        {/* Etiqueta Pantone superior */}
                        <div className="relative z-10 flex w-full flex-col p-3.5 text-white">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="inline-flex items-center gap-1.5 rounded-full bg-white/92 px-2 py-0.5 text-[11px] font-medium text-ink tabular-nums backdrop-blur-xs"
                            >
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: accent }}
                              />
                              <span>{count}</span>
                            </span>
                            {isSelected && (
                              <span className="rounded-full bg-ochre-metal px-2 py-0.5 text-[10.5px] font-medium text-white">
                                Activo
                              </span>
                            )}
                          </div>

                          <div className="mt-2.5">
                            <p className="font-display text-[15px] font-medium leading-tight tracking-[-0.015em] text-white">
                              {meta.label}
                            </p>
                            {isExpanded && (
                              <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-white/82">
                                {meta.subtitle}
                              </p>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Mobile strip con miniaturas */}
                <div className="atlas-no-scrollbar flex gap-2 overflow-x-auto pb-1 md:hidden">
                  {CATEGORIA_ORDER.map((cat) => {
                    const meta = CATEGORIA_META[cat];
                    const accent = getCategoryAccent(cat);
                    const count = categoryCounts.get(cat) ?? 0;
                    const isSelected = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleSelectCategory(cat)}
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                          isSelected
                            ? 'border-cobalt bg-cobalt text-white'
                            : 'border-rule bg-stone-bg text-ink'
                        }`}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: isSelected ? '#FFFFFF' : accent }}
                        />
                        <span>
                          {meta.label} ({count})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bloque 2: Bencho Spring Carousel o Grilla Completa */}
              {layoutMode === 'carousel' ? (
                <div className="atlas-topo-bg overflow-hidden rounded-2xl border border-rule p-4 shadow-[0_16px_40px_-24px_rgba(12,29,51,0.14)] sm:p-6">
                  {/* Barra superior del carrusel */}
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-[13px]">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor:
                            selectedCategory === 'todas'
                              ? '#0E6BA8'
                              : getCategoryAccent(selectedCategory),
                        }}
                      />
                      <span className="font-medium text-ink">
                        {selectedCategory === 'todas'
                          ? 'Todas las cadenas verificadas'
                          : CATEGORIA_META[selectedCategory].label}
                      </span>
                      <span className="text-ink-muted tabular-nums">
                        · {filteredChains.length} {filteredChains.length === 1 ? 'cadena' : 'cadenas'}
                      </span>
                    </div>

                    <div className="hidden items-center gap-2 md:flex">
                      <span className="mr-1 text-[12.5px] font-medium text-ink-muted tabular-nums">
                        Página {safePage + 1} de {totalPages}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleStepPage(-1)}
                        disabled={totalPages <= 1}
                        aria-label="Página anterior de cadenas"
                        className="bencho-press inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-rule bg-white text-ink shadow-2xs transition-colors hover:border-cobalt hover:text-cobalt disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStepPage(1)}
                        disabled={totalPages <= 1}
                        aria-label="Página siguiente de cadenas"
                        className="bencho-press inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-rule bg-white text-ink shadow-2xs transition-colors hover:border-cobalt hover:text-cobalt disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                    <span className="text-[12px] font-medium text-ink-muted md:hidden">
                      Deslizá horizontalmente →
                    </span>
                  </div>

                  {/* Desktop/Tablet Spring Carousel paginado + Mobile snap carousel */}
                  <div className="hidden md:block">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${selectedCategory}-${safePage}-${cardsPerView}`}
                        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -24 }}
                        transition={SPRING_CARD}
                        drag={!prefersReduced && totalPages > 1 ? 'x' : false}
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.14}
                        onDragEnd={(_, info) => {
                          if (info.offset.x < -55) handleStepPage(1);
                          else if (info.offset.x > 55) handleStepPage(-1);
                        }}
                        className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
                      >
                        {visibleCarouselSlice.map((item) => {
                          const globalIdx = chainSummaries.findIndex(
                            (c) => c.producto.producto_id === item.producto.producto_id
                          );
                          return (
                            <ChainEditorialCard
                              key={item.producto.producto_id}
                              item={item}
                              index={globalIdx >= 0 ? globalIdx : 0}
                              className="h-full"
                            />
                          );
                        })}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <div
                    ref={mobileTrackRef}
                    className="atlas-no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:hidden"
                  >
                    {filteredChains.map((item) => {
                      const globalIdx = chainSummaries.findIndex(
                        (c) => c.producto.producto_id === item.producto.producto_id
                      );
                      return (
                        <div
                          key={item.producto.producto_id}
                          className="w-[82vw] max-w-[335px] shrink-0 snap-start"
                        >
                          <ChainEditorialCard
                            item={item}
                            index={globalIdx >= 0 ? globalIdx : 0}
                            className="h-full"
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Paginador inferior interactivo (desktop) + link a vista grilla */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-rule/80 pt-4">
                    <div className="hidden flex-wrap items-center gap-1.5 md:flex">
                      {Array.from({ length: totalPages }).map((_, idx) => {
                        const active = idx === safePage;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setCarouselPage(idx)}
                            aria-label={`Ir a página ${idx + 1}`}
                            className={`h-2 cursor-pointer rounded-full transition-all duration-200 ${
                              active ? 'w-7 bg-cobalt' : 'w-2 bg-rule-strong/25 hover:bg-cobalt/50'
                            }`}
                          />
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setLayoutMode('grid')}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-cobalt hover:underline"
                    >
                      <LayoutGrid className="h-3.5 w-3.5" />
                      <span>Desplegar las {filteredChains.length} tarjetas juntas</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {filteredChains.map((item) => {
                    const globalIdx = chainSummaries.findIndex(
                      (c) => c.producto.producto_id === item.producto.producto_id
                    );
                    return (
                      <ChainEditorialCard
                        key={item.producto.producto_id}
                        item={item}
                        index={globalIdx >= 0 ? globalIdx : 0}
                        className="h-full"
                      />
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* Vista 2: Explorador interactivo paso a paso con Bencho 3D Card Swap */}
          {activeView === 'proceso' && activeBundle && (
            <motion.div
              key="proceso"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE }}
              className="space-y-4"
            >
              {/* Dock táctil horizontal de procesos verificados */}
              <div className="relative overflow-hidden rounded-xl border border-rule bg-white shadow-2xs">
                <div
                  role="tablist"
                  aria-label="Seleccionar proceso químico verificado"
                  className="atlas-no-scrollbar flex max-w-full items-center overflow-x-auto p-1.5 pr-10 text-[13px]"
                >
                  {procesosVerificados.map((bundle) => {
                    const prod = productos.find(
                      (p) => p.producto_id === bundle.proceso.producto_id
                    );
                    const isSelected = bundle.proceso.proceso_id === activeProcessId;
                    const accent = prod ? getCategoryAccent(prod.categoria) : '#0E6BA8';
                    return (
                      <button
                        key={bundle.proceso.proceso_id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setSelectedProcesoId(bundle.proceso.proceso_id)}
                        className={`relative inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3.5 py-1.5 font-medium transition-colors duration-150 ${
                          isSelected ? 'text-white' : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="verified-process-switcher"
                            transition={SPRING_TAB}
                            style={{ backgroundColor: accent }}
                            className="absolute inset-0 rounded-lg shadow-xs"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          {prod && <ProductIcon iconId={prod.icono_id} size={14} />}
                          <span>{prod?.nombre.split(' ')[0] ?? bundle.proceso.producto_id}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 right-0 top-0 w-10 bg-gradient-to-l from-white to-transparent"
                />
              </div>

              <div className="grid overflow-hidden rounded-2xl border border-rule bg-white shadow-[0_18px_42px_-24px_rgba(12,29,51,0.16)] lg:grid-cols-12">
                {/* Izquierda: Secuencia interactiva de etapas */}
                <div className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-7 lg:border-r lg:border-rule">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-display text-[20px] font-medium tracking-[-0.018em] text-ink">
                        {activeBundle.proceso.nombre}
                      </h3>
                      {activeBundle.proceso.reaccion_global && (
                        <span className="rounded-lg border border-cobalt/25 bg-[#EBF4FC] px-3 py-1 text-[13px] font-medium text-cobalt tabular-nums">
                          {activeBundle.proceso.reaccion_global}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 max-w-[65ch] text-[14px] font-normal text-ink-muted">
                      {activeBundle.proceso.ruta_tecnologica}
                    </p>

                    <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {pasosActivos.map((paso, index) => {
                        const isSelected = selectedStep?.paso_id === paso.paso_id;
                        return (
                          <motion.button
                            key={paso.paso_id}
                            type="button"
                            whileHover={prefersReduced ? undefined : { y: -2 }}
                            whileTap={prefersReduced ? undefined : { scale: 0.985 }}
                            transition={SPRING_CARD}
                            onClick={() =>
                              setSelectedStepByProcess((prev) => ({
                                ...prev,
                                [activeProcessId]: paso.paso_id,
                              }))
                            }
                            className={`group flex cursor-pointer flex-col justify-between rounded-xl border p-3.5 text-left transition-colors duration-150 ${
                              isSelected
                                ? 'border-cobalt bg-cobalt text-white shadow-[0_12px_24px_-14px_rgba(14,107,168,0.65)]'
                                : 'border-rule bg-[#F6FAFE] text-ink hover:border-cobalt/55 hover:bg-white'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[12.5px]">
                              <span
                                className={
                                  isSelected
                                    ? 'font-medium text-white/85 tabular-nums'
                                    : 'text-ink-muted tabular-nums'
                                }
                              >
                                Paso {paso.orden}
                              </span>
                              {index < pasosActivos.length - 1 && (
                                <ArrowRight
                                  className={`h-3.5 w-3.5 ${
                                    isSelected ? 'text-white/85' : 'text-cobalt/70'
                                  }`}
                                />
                              )}
                            </div>
                            <p className="mt-2.5 text-[14px] font-medium leading-snug">
                              {paso.nombre}
                            </p>
                            <p
                              className={`mt-3 text-[12.5px] tabular-nums ${
                                isSelected ? 'text-white/90' : 'text-ink-muted'
                              }`}
                            >
                              {paso.temperatura_c ? `${paso.temperatura_c} °C` : 'Sin datos de T'}
                            </p>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-8 border-t border-rule pt-5">
                    <dl className="grid grid-cols-3 gap-4 tabular-nums">
                      <div>
                        <dt className="text-[12px] text-ink-muted">Etapas modeladas</dt>
                        <dd className="mt-1 font-display text-[20px] font-medium tracking-[-0.015em] text-ink">
                          {pasosActivos.length} pasos
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[12px] text-ink-muted">Energía específica</dt>
                        <dd className="mt-1 font-display text-[20px] font-medium tracking-[-0.015em] text-cobalt">
                          {energiaText}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[12px] text-ink-muted">Corrientes y reciclos</dt>
                        <dd className="mt-1 font-display text-[20px] font-medium tracking-[-0.015em] text-emerald-react">
                          {activeBundle.conexiones.length} ({recicloCount} rec.)
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-5">
                      <a
                        href={`/productos/${activeBundle.proceso.producto_id}`}
                        className="bencho-press inline-flex items-center gap-2 rounded-full bg-ochre-metal px-4.5 py-2 text-[13px] font-medium text-white shadow-xs transition-colors duration-150 hover:bg-[#B84C1C]"
                      >
                        <span>Abrir diagrama 3D, PFD y ficha completa</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Derecha: Bencho Card Swap 3D interactivo de los pasos */}
                <div className="atlas-topo-bg flex flex-col justify-between p-6 sm:p-7 lg:col-span-5">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-medium text-ink-muted tabular-nums">
                      Mazo interactivo · {selectedStepIdx + 1} / {pasosActivos.length}
                    </span>
                    <button
                      type="button"
                      onClick={handleAdvanceStepCard}
                      disabled={pasosActivos.length <= 1}
                      className="bencho-press inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rule bg-white px-3 py-1 text-[12px] font-medium text-cobalt shadow-2xs hover:border-cobalt disabled:opacity-45"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Siguiente paso</span>
                    </button>
                  </div>

                  {/* Pila 3D estilo Card Swap */}
                  <div className="relative pt-12 pb-2">
                    {stackedSteps
                      .slice()
                      .reverse()
                      .map(({ paso, depth }) => {
                        const isFront = depth === 0;
                        return (
                          <motion.div
                            key={paso.paso_id}
                            layout
                            animate={
                              prefersReduced
                                ? { opacity: isFront ? 1 : 0 }
                                : {
                                    y: -depth * 15,
                                    scale: 1 - depth * 0.04,
                                    opacity: isFront ? 1 : Math.max(0.6, 1 - depth * 0.18),
                                  }
                            }
                            transition={SPRING_CARD}
                            style={{ zIndex: 30 - depth }}
                            onClick={
                              !isFront
                                ? () =>
                                    setSelectedStepByProcess((prev) => ({
                                      ...prev,
                                      [activeProcessId]: paso.paso_id,
                                    }))
                                : undefined
                            }
                            className={`rounded-2xl border p-5 transition-colors ${
                              isFront
                                ? 'relative border-cobalt/35 bg-white shadow-[0_24px_48px_-20px_rgba(12,29,51,0.24)]'
                                : 'absolute inset-x-0 top-12 cursor-pointer border-rule bg-[#E9F2FA] shadow-xs hover:border-cobalt/50'
                            }`}
                          >
                            {isFront ? (
                              <div className="space-y-4">
                                <div>
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="rounded-full bg-[#EBF4FC] px-2.5 py-0.5 text-[12px] font-medium text-cobalt">
                                      Paso {paso.orden} · {paso.tipo_paso.replace('_', ' ')}
                                    </span>
                                    <span className="text-[12px] font-medium text-emerald-react capitalize">
                                      Confianza {paso.procedencia.confianza}
                                    </span>
                                  </div>
                                  <h4 className="mt-2.5 font-display text-[19px] font-medium leading-snug tracking-[-0.015em] text-ink">
                                    {paso.nombre}
                                  </h4>
                                  <p className="mt-1.5 text-[13.5px] font-normal leading-relaxed text-ink-muted">
                                    {paso.descripcion}
                                  </p>
                                </div>

                                <dl className="grid grid-cols-2 gap-3 rounded-xl border border-rule/80 bg-[#F6FAFE] p-3.5 text-[14px] tabular-nums">
                                  <div>
                                    <dt className="text-[12px] text-ink-muted">Temperatura</dt>
                                    <dd className="font-medium text-ink">
                                      {paso.temperatura_c ? `${paso.temperatura_c} °C` : 'Sin datos'}
                                    </dd>
                                  </div>
                                  <div>
                                    <dt className="text-[12px] text-ink-muted">Presión</dt>
                                    <dd className="font-medium text-ink">
                                      {paso.presion_bar ? `${paso.presion_bar} bar` : 'Sin datos'}
                                    </dd>
                                  </div>
                                  <div>
                                    <dt className="text-[12px] text-ink-muted">Consumo energético</dt>
                                    <dd className="font-medium text-ink">
                                      {paso.energia.estado === 'dato'
                                        ? `${paso.energia.valor.toLocaleString('es-AR', { minimumFractionDigits: 2 })} ${paso.energia.unidad}`
                                        : 'Sin datos'}
                                    </dd>
                                  </div>
                                  <div>
                                    <dt className="text-[12px] text-ink-muted">Año fuente</dt>
                                    <dd className="font-medium text-ink">
                                      {paso.procedencia.anio}
                                    </dd>
                                  </div>
                                </dl>

                                {paso.reaccion_balanceada && (
                                  <div className="rounded-xl border border-cobalt/20 bg-[#F2F8FD] px-3.5 py-2.5">
                                    <p className="text-[11.5px] text-ink-muted">
                                      Reacción balanceada
                                    </p>
                                    <p className="mt-0.5 text-[14px] font-medium text-ink tabular-nums">
                                      {paso.reaccion_balanceada}
                                    </p>
                                  </div>
                                )}

                                <p className="border-t border-rule/80 pt-3 text-[12px] text-ink-muted tabular-nums">
                                  Cita verificada ({paso.procedencia.anio}):{' '}
                                  {paso.procedencia.cita_ubicacion}
                                </p>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between text-[12.5px] text-ink-muted">
                                <span className="truncate font-medium text-ink">
                                  Paso {paso.orden} · {paso.nombre}
                                </span>
                                <span className="shrink-0 tabular-nums">
                                  {paso.temperatura_c ? `${paso.temperatura_c} °C` : ''}
                                </span>
                              </div>
                            )}
                          </motion.div>
                        );
                      })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
