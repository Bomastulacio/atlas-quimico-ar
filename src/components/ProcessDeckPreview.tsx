import { memo, useCallback, useMemo, useRef, useState } from 'react';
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
import { CATEGORIA_LABEL, CATEGORIA_ORDER, shortChainLabel } from '@/lib/chainLabels';
import { InteractiveCardCarousel } from './InteractiveCardCarousel';
import { ProductIcon } from './ProductIcon';

interface ProcessDeckPreviewProps {
  productos: Producto[];
  procesosVerificados: ProcesoCompleto[];
  chainSummaries: ChainCardSummary[];
  esEjemplo: boolean;
}

const EASE = [0.23, 1, 0.32, 1] as const;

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

const CATEGORIA_META: Record<
  Producto['categoria'],
  { label: string; subtitle: string }
> = {
  metalurgia: {
    label: CATEGORIA_LABEL.metalurgia,
    subtitle: 'Electrólisis de aluminio, oro-plata doré y galvanizado industrial',
  },
  mineria_quimica: {
    label: CATEGORIA_LABEL.mineria_quimica,
    subtitle: 'Litio en salares, soda Solvay, cal industrial, cemento y sal refinada',
  },
  fertilizantes: {
    label: CATEGORIA_LABEL.fertilizantes,
    subtitle: 'Síntesis Haber-Bosch de amoníaco y granulación de urea en Bahía Blanca',
  },
  agroindustria: {
    label: CATEGORIA_LABEL.agroindustria,
    subtitle: 'Up-River oleaginoso, celulosa Kraft, algodón, taninos y bioactivos',
  },
  petroquimica: {
    label: CATEGORIA_LABEL.petroquimica,
    subtitle: 'Steam cracking, etileno, polietilenos, PVC, metanol, polipropileno y GLP',
  },
  bioenergia: {
    label: CATEGORIA_LABEL.bioenergia,
    subtitle: 'Biodiésel FAME santafesino y bioetanol anhidro de maíz y caña de azúcar',
  },
};

interface ChainEditorialCardProps {
  item: ChainCardSummary;
  className?: string;
}

const ChainEditorialCard = memo(function ChainEditorialCard({
  item,
  className = '',
}: ChainEditorialCardProps) {
  const { producto } = item;
  const accent = getCategoryAccent(producto.categoria);
  const media = getCategoryMedia(producto.categoria);
  const meta = CATEGORIA_META[producto.categoria];

  return (
    <a
      href={`/productos/${producto.producto_id}`}
      className={`atlas-surface-interactive group relative flex h-[416px] flex-col justify-between overflow-hidden rounded-[20px] ${className}`}
    >
      {/* Cabecera fotográfica editorial sin personas fundida hacia blanco porcelana */}
      <div>
        <div className="relative h-40 w-full shrink-0 overflow-hidden bg-stone-subtle">
          <picture className="pointer-events-none block h-full w-full">
            <source srcSet={media.webp} type="image/webp" />
            <img
              src={media.jpg}
              alt={media.alt}
              width={media.width}
              height={media.height}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-center transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-[1.03]"
            />
          </picture>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white via-white/35 to-[#0C1D33]/20"
          />
          <span className="absolute left-3.5 top-3.5 z-10 rounded-full border border-white/80 bg-white/92 px-2.5 py-0.5 text-[11px] font-medium text-ink shadow-2xs backdrop-blur-xs">
            {meta.label}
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

          <h3 className="mt-3.5 line-clamp-2 min-h-[44px] font-display text-[17px] font-medium leading-snug tracking-[-0.015em] text-ink group-hover:text-cobalt">
            {producto.nombre}
          </h3>

          <p className="mt-2 line-clamp-3 min-h-[62px] text-[13.5px] font-normal leading-relaxed text-ink-muted">
            {producto.descripcion_corta}
          </p>
        </div>
      </div>

      <div className="mx-5 mb-5 mt-4 border-t border-rule/80 pt-3.5">
        <div className="flex items-end justify-between gap-3 tabular-nums">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11.5px] text-ink-muted">{item.metricaLabel}</p>
            <p className="mt-0.5 truncate font-display text-[18px] font-medium leading-tight tracking-[-0.015em] text-ink">
              {item.metricaValor}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-stone-bg px-2.5 py-1 text-[12px] font-medium text-cobalt transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:bg-ochre-metal group-hover:text-white">
            <span>Ficha y PFD</span>
            <ArrowRight className="atlas-arrow-nudge h-3.5 w-3.5" />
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
  const [selectedProcesoId, setSelectedProcesoId] = useState<string>(
    procesosVerificados[0]?.proceso.proceso_id ?? ''
  );
  const [selectedStepByProcess, setSelectedStepByProcess] = useState<Record<string, string>>({});

  const prefersReduced = useReducedMotion() ?? false;
  const processDockRef = useRef<HTMLDivElement | null>(null);
  const chainsTopRef = useRef<HTMLDivElement | null>(null);

  const chainsByCategory = useMemo(() => {
    const grouped = new Map<Producto['categoria'], string[]>();
    for (const cat of CATEGORIA_ORDER) grouped.set(cat, []);
    for (const item of chainSummaries) {
      grouped.get(item.producto.categoria)?.push(shortChainLabel(item.producto));
    }
    return grouped;
  }, [chainSummaries]);

  const filteredChains = useMemo(() => {
    if (selectedCategory === 'todas') return chainSummaries;
    return chainSummaries.filter((item) => item.producto.categoria === selectedCategory);
  }, [chainSummaries, selectedCategory]);

  const accordionFocusedCategory: Producto['categoria'] =
    hoveredCategory ?? (selectedCategory !== 'todas' ? selectedCategory : 'metalurgia');

  const handleSelectCategory = useCallback((cat: Producto['categoria'] | 'todas') => {
    setSelectedCategory((prev) => (prev === cat ? 'todas' : cat));
  }, []);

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
                    <span className="sm:hidden">Ver lista completa ({filteredChains.length})</span>
                    <span className="hidden sm:inline">Ver las {filteredChains.length} en grilla</span>
                  </>
                ) : (
                  <>
                    <SlidersHorizontal className="h-3.5 w-3.5 text-cobalt" />
                    <span className="sm:hidden">Vista carrusel</span>
                    <span className="hidden sm:inline">Vista carrusel interactivo</span>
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

        <AnimatePresence mode="wait" initial={false}>
          {activeView === 'cadenas' && (
            <motion.div
              ref={chainsTopRef}
              key="cadenas-view"
              initial={{ opacity: 0, y: 5, filter: 'blur(2px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -4, filter: 'blur(2px)' }}
              transition={{ duration: 0.18, ease: EASE }}
              className="scroll-mt-20 space-y-6"
            >
              {/* Bloque 1 estilo Bencho Image Accordion con radios concéntricos */}
              <div className="atlas-surface rounded-[20px] p-4 sm:p-5">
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

                {/* Desktop Image Accordion (expandible fluido al hover y click mostrando nombres reales) */}
                <div
                  className="hidden h-[240px] gap-2.5 md:flex"
                  onMouseLeave={() => setHoveredCategory(null)}
                >
                  {CATEGORIA_ORDER.map((cat) => {
                    const meta = CATEGORIA_META[cat];
                    const media = getCategoryMedia(cat);
                    const chainNames = chainsByCategory.get(cat) ?? [];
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
                        className={`group relative flex min-w-[88px] cursor-pointer flex-col justify-end overflow-hidden rounded-[14px] border text-left transition-[flex-grow,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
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
                            className={`h-full w-full object-cover object-center transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                              isExpanded ? 'scale-[1.03]' : 'scale-100 opacity-85'
                            }`}
                          />
                        </picture>
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${
                            isExpanded
                              ? 'bg-gradient-to-t from-[#081A2E]/94 via-[#081A2E]/50 to-transparent'
                              : 'bg-gradient-to-t from-[#081A2E]/92 via-[#081A2E]/60 to-[#081A2E]/25'
                          }`}
                        />

                        <div className="relative z-10 flex w-full flex-col p-3.5 text-white">
                          {isSelected && (
                            <span className="mb-2 w-fit rounded-full bg-ochre-metal px-2.5 py-0.5 text-[10.5px] font-medium text-white">
                              Rubro seleccionado
                            </span>
                          )}

                          <p className="font-display text-[15.5px] font-medium leading-tight tracking-[-0.015em] text-white">
                            {meta.label}
                          </p>

                          {isExpanded ? (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {chainNames.map((name) => (
                                <span
                                  key={name}
                                  className="rounded-md border border-white/25 bg-white/14 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs"
                                >
                                  {name}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-white/80">
                              {chainNames.slice(0, 2).join(', ')}
                              {chainNames.length > 2 ? '…' : ''}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Mobile strip con botón Todas al principio y nombres reales de rubro */}
                <div className="space-y-2 md:hidden">
                  <div className="atlas-no-scrollbar flex gap-2 overflow-x-auto pb-1">
                    <button
                      type="button"
                      onClick={() => handleSelectCategory('todas')}
                      className={`bencho-press inline-flex shrink-0 cursor-pointer items-center rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium tabular-nums transition-colors ${
                        selectedCategory === 'todas'
                          ? 'border-cobalt bg-cobalt text-white'
                          : 'border-rule bg-stone-bg text-ink'
                      }`}
                    >
                      Todas ({chainSummaries.length})
                    </button>
                    {CATEGORIA_ORDER.map((cat) => {
                      const meta = CATEGORIA_META[cat];
                      const isSelected = selectedCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => handleSelectCategory(cat)}
                          className={`bencho-press inline-flex shrink-0 cursor-pointer items-center rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                            isSelected
                              ? 'border-cobalt bg-cobalt text-white'
                              : 'border-rule bg-stone-bg text-ink'
                          }`}
                        >
                          {meta.label}
                        </button>
                      );
                    })}
                  </div>
                  {selectedCategory !== 'todas' && (
                    <p className="text-[12px] text-ink-muted">
                      {(chainsByCategory.get(selectedCategory) ?? []).join(' · ')}
                    </p>
                  )}
                </div>
              </div>

              {/* Bloque 2: Carrusel táctil unificado con efecto de profundidad o Grilla Completa */}
              {layoutMode === 'carousel' ? (
                <div className="atlas-topo-bg overflow-hidden rounded-2xl border border-rule p-4 shadow-[0_16px_40px_-24px_rgba(12,29,51,0.14)] sm:p-6">
                  <InteractiveCardCarousel
                    ariaLabel="Cadenas productivas verificadas"
                    desktopCols={3}
                    resetKey={selectedCategory}
                    title={
                      <div className="flex items-center gap-2 text-[13px]">
                        <span className="font-medium text-ink">
                          {selectedCategory === 'todas'
                            ? 'Todas las cadenas verificadas'
                            : CATEGORIA_META[selectedCategory].label}
                        </span>
                        <span className="text-ink-muted tabular-nums">
                          · {filteredChains.length} {filteredChains.length === 1 ? 'cadena' : 'cadenas'}
                        </span>
                      </div>
                    }
                    slides={filteredChains.map((item) => (
                      <ChainEditorialCard key={item.producto.producto_id} item={item} />
                    ))}
                    slideKeys={filteredChains.map((item) => item.producto.producto_id)}
                    footerRight={
                      <button
                        type="button"
                        onClick={() => setLayoutMode('grid')}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-cobalt hover:underline"
                      >
                        <LayoutGrid className="h-3.5 w-3.5" />
                        <span className="sm:hidden">Ver lista compacta ({filteredChains.length})</span>
                        <span className="hidden sm:inline">Desplegar las {filteredChains.length} tarjetas juntas</span>
                      </button>
                    }
                  />
                </div>
              ) : (
                <>
                  {/* Directorio compacto en mobile (~5x más corto que apilar 24 cards de 416px) */}
                  <div className="atlas-surface rounded-[20px] sm:hidden">
                    <div className="sticky top-16 z-20 flex items-center justify-between gap-2 rounded-t-[20px] border-b border-rule/80 bg-white/95 px-4 py-2.5 backdrop-blur-sm">
                      <span className="text-[12.5px] font-medium text-ink tabular-nums">
                        {filteredChains.length} {filteredChains.length === 1 ? 'cadena' : 'cadenas'} ·
                        Índice compacto
                      </span>
                      <button
                        type="button"
                        onClick={() => setLayoutMode('carousel')}
                        className="bencho-press shrink-0 cursor-pointer rounded-full border border-cobalt/30 bg-[#EBF4FC] px-3 py-1 text-[12px] font-medium text-cobalt"
                      >
                        Volver a carrusel
                      </button>
                    </div>
                    <ul className="divide-y divide-rule/75">
                      {filteredChains.map((item) => {
                        const { producto } = item;
                        const media = getCategoryMedia(producto.categoria);
                        return (
                          <li key={producto.producto_id}>
                            <a
                              href={`/productos/${producto.producto_id}`}
                              className="bencho-press flex items-center gap-3 px-3.5 py-2.5 transition-colors active:bg-stone-bg"
                            >
                              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-black/8 bg-stone-subtle">
                                <picture className="pointer-events-none block h-full w-full">
                                  <source srcSet={media.webp} type="image/webp" />
                                  <img
                                    src={media.jpg}
                                    alt=""
                                    width={media.width}
                                    height={media.height}
                                    loading="lazy"
                                    decoding="async"
                                    className="h-full w-full object-cover object-center"
                                  />
                                </picture>
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate font-display text-[14px] font-medium leading-snug text-ink">
                                    {producto.nombre}
                                  </span>
                                  {producto.formula_quimica && (
                                    <span className="shrink-0 rounded bg-stone-bg px-1.5 py-0.5 text-[10.5px] font-medium text-ink-muted tabular-nums">
                                      {producto.formula_quimica}
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-ink-muted tabular-nums">
                                  <span className="truncate">{item.jurisdicciones}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="shrink-0 font-medium text-ink">
                                    {item.metricaValor}
                                  </span>
                                </p>
                              </div>
                              <ArrowRight className="h-4 w-4 shrink-0 text-cobalt/80" />
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                    <div className="rounded-b-[20px] border-t border-rule/75 bg-stone-bg/50 px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          setLayoutMode('carousel');
                          requestAnimationFrame(() => {
                            const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                            chainsTopRef.current?.scrollIntoView({
                              behavior: reduced ? 'auto' : 'smooth',
                              block: 'start',
                            });
                          });
                        }}
                        className="bencho-press cursor-pointer text-[12.5px] font-medium text-cobalt hover:underline"
                      >
                        Volver a vista carrusel ↑
                      </button>
                    </div>
                  </div>

                  {/* Grilla completa en tablet y desktop */}
                  <div className="hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredChains.map((item) => (
                      <ChainEditorialCard
                        key={item.producto.producto_id}
                        item={item}
                        className="h-full"
                      />
                    ))}
                  </div>
                </>
              )}
            </motion.div>
          )}

          {/* Vista 2: Explorador interactivo paso a paso con Bencho 3D Card Swap */}
          {activeView === 'proceso' && activeBundle && (
            <motion.div
              key="proceso"
              initial={{ opacity: 0, y: 5, filter: 'blur(2px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -4, filter: 'blur(2px)' }}
              transition={{ duration: 0.18, ease: EASE }}
              className="space-y-4"
            >
              {/* Dock táctil horizontal de procesos verificados con flechas navegables */}
              <div className="atlas-surface relative flex items-center gap-1 rounded-[16px] p-1.5">
                <button
                  type="button"
                  onClick={() => processDockRef.current?.scrollBy({ left: -240, behavior: 'smooth' })}
                  aria-label="Desplazar procesos a la izquierda"
                  className="bencho-press hidden h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-rule bg-stone-bg text-ink hover:border-cobalt hover:text-cobalt sm:inline-flex"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <div
                  ref={processDockRef}
                  role="tablist"
                  aria-label="Seleccionar proceso químico verificado"
                  className="atlas-no-scrollbar flex max-w-full flex-1 items-center gap-0.5 overflow-x-auto text-[13px]"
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
                        className={`relative inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3.5 py-1.5 font-medium whitespace-nowrap transition-colors duration-150 ${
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
                          <span>{prod ? shortChainLabel(prod) : bundle.proceso.producto_id}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => processDockRef.current?.scrollBy({ left: 240, behavior: 'smooth' })}
                  aria-label="Desplazar procesos a la derecha"
                  className="bencho-press hidden h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-rule bg-stone-bg text-ink hover:border-cobalt hover:text-cobalt sm:inline-flex"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="atlas-surface grid overflow-hidden rounded-[20px] lg:grid-cols-12">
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
