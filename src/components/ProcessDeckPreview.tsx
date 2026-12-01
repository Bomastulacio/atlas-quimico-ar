import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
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
  stiffness: 380,
  damping: 30,
};

const CATEGORIA_LABEL: Record<Producto['categoria'], string> = {
  metalurgia: 'Metalurgia',
  mineria_quimica: 'Minería química',
  fertilizantes: 'Fertilizantes',
  agroindustria: 'Agroindustria',
  petroquimica: 'Petroquímica',
  bioenergia: 'Bioenergía',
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
  const numLabel = String(index + 1).padStart(2, '0');

  return (
    <a
      href={`/productos/${producto.producto_id}`}
      className={`bencho-press group relative flex flex-col justify-between overflow-hidden border border-rule bg-stone-surface transition-colors duration-150 hover:border-ink ${className}`}
    >
      {/* Filete superior de rubro */}
      <span
        className="absolute inset-x-0 top-0 z-20 h-[3px]"
        style={{ backgroundColor: accent }}
        aria-hidden="true"
      />

      {/* Cabecera fotográfica editorial sin personas fundida hacia la superficie */}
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
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-surface via-stone-surface/35 to-black/15"
          />
          <span className="absolute left-4 top-4 z-10 border border-rule/80 bg-stone-surface/92 px-2 py-0.5 text-[11px] font-medium text-ink tabular-nums backdrop-blur-xs">
            {numLabel}
          </span>
          {producto.formula_quimica && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1 right-4 z-10 select-none font-display text-[36px] font-medium leading-none tracking-[-0.04em] text-ink/[0.12] tabular-nums"
            >
              {producto.formula_quimica}
            </span>
          )}
        </div>

        <div className="px-5 pt-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center bg-stone-bg text-ink transition-colors duration-150 group-hover:bg-[var(--card-accent)] group-hover:text-white"
                style={{ ['--card-accent' as string]: accent }}
              >
                <ProductIcon iconId={producto.icono_id} size={17} />
              </span>
              <span className="text-[12px] font-medium text-ink-muted">
                {CATEGORIA_LABEL[producto.categoria]} · {item.jurisdicciones}
              </span>
            </div>
            {producto.formula_quimica && (
              <span className="text-[12.5px] font-medium text-ink-muted tabular-nums">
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

      <div className="mx-5 mb-5 mt-5 border-t border-rule pt-3.5">
        <div className="flex items-end justify-between gap-3 tabular-nums">
          <div>
            <p className="text-[11.5px] text-ink-muted">{item.metricaLabel}</p>
            <p className="mt-0.5 font-display text-[18px] font-medium leading-tight tracking-[-0.015em] text-ink">
              {item.metricaValor}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-ink transition-colors duration-150 group-hover:text-cobalt">
            <span>Ficha y PFD</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1" />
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
  const [layoutMode, setLayoutMode] = useState<'pinned' | 'grid'>('pinned');
  const [activeIdx, setActiveIdx] = useState(0);
  const [isDesktopLg, setIsDesktopLg] = useState(false);
  const [maxTranslate, setMaxTranslate] = useState(0);
  const [selectedProcesoId, setSelectedProcesoId] = useState<string>(
    procesosVerificados[0]?.proceso.proceso_id ?? ''
  );
  const [selectedStepByProcess, setSelectedStepByProcess] = useState<Record<string, string>>({});

  const prefersReduced = useReducedMotion() ?? false;
  const trackWrapperRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    setIsDesktopLg(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsDesktopLg(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const usePinnedDesktop =
    activeView === 'cadenas' && layoutMode === 'pinned' && isDesktopLg && !prefersReduced;

  useEffect(() => {
    if (!usePinnedDesktop) {
      setMaxTranslate(0);
      return;
    }
    const vp = viewportRef.current;
    const tr = trackRef.current;
    if (!vp || !tr) return;

    const measure = () => {
      const next = Math.max(0, tr.scrollWidth - vp.clientWidth);
      setMaxTranslate(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(vp);
    ro.observe(tr);
    return () => ro.disconnect();
  }, [usePinnedDesktop, chainSummaries.length]);

  const { scrollYProgress } = useScroll({
    target: trackWrapperRef,
    offset: ['start start', 'end end'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 190,
    damping: 32,
    mass: 0.22,
  });
  const x = useTransform(smoothProgress, [0, 1], [0, -maxTranslate]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (!usePinnedDesktop || chainSummaries.length === 0) return;
    const idx = Math.min(
      chainSummaries.length - 1,
      Math.max(0, Math.round(latest * (chainSummaries.length - 1)))
    );
    setActiveIdx((prev) => (prev === idx ? prev : idx));
  });

  const scrollToChainIndex = useCallback(
    (targetIdx: number) => {
      const clamped = Math.min(chainSummaries.length - 1, Math.max(0, targetIdx));
      if (!usePinnedDesktop) {
        setActiveIdx(clamped);
        const vp = viewportRef.current;
        const card = vp?.querySelectorAll<HTMLElement>('[data-chain-card]')[clamped];
        card?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
        return;
      }
      const wrapper = trackWrapperRef.current;
      if (!wrapper) return;
      const rect = wrapper.getBoundingClientRect();
      const docTop = window.scrollY + rect.top;
      const scrollable = Math.max(1, wrapper.offsetHeight - window.innerHeight);
      const frac = clamped / Math.max(1, chainSummaries.length - 1);
      window.scrollTo({
        top: docTop + frac * scrollable,
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
    },
    [chainSummaries.length, prefersReduced, usePinnedDesktop]
  );

  const activeChain = chainSummaries[activeIdx] ?? chainSummaries[0] ?? null;
  const activeAccent = activeChain ? getCategoryAccent(activeChain.producto.categoria) : '#0A42E0';

  const activeBundle =
    procesosVerificados.find((b) => b.proceso.proceso_id === selectedProcesoId) ??
    procesosVerificados[0] ??
    null;

  const pasosActivos = activeBundle?.pasos ?? [];
  const defaultStep =
    pasosActivos.find((p) => p.tipo_paso === 'reaccion') ?? pasosActivos[0] ?? null;

  const activeProcessId = activeBundle?.proceso.proceso_id ?? '';
  const selectedStepId = selectedStepByProcess[activeProcessId] ?? defaultStep?.paso_id ?? '';
  const selectedStep =
    pasosActivos.find((p) => p.paso_id === selectedStepId) ?? defaultStep ?? null;

  const energiaText =
    activeBundle?.proceso.energia_especifica.estado === 'dato'
      ? `${activeBundle.proceso.energia_especifica.valor.toLocaleString('es-AR', { minimumFractionDigits: 2 })} ${activeBundle.proceso.energia_especifica.unidad}`
      : 'Sin datos';

  const recicloCount =
    activeBundle?.conexiones.filter((c) => c.tipo_corriente === 'reciclo').length ?? 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-6">
        {/* Cabecera limpia + switcher segmentado */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5">
          <div className="max-w-2xl">
            <h2 className="font-display text-[24px] font-medium leading-[1.15] tracking-[-0.022em] text-ink">
              Cadenas industriales y procesos químicos
            </h2>
            <p className="mt-2 text-[15px] font-normal text-ink-muted">
              Las {productos.length} cadenas verificadas con reacciones balanceadas, balances de
              masa, comercio exterior oficial y trazabilidad SHA-256 desde Supabase.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {activeView === 'cadenas' && (
              <button
                type="button"
                onClick={() =>
                  setLayoutMode((m) => (m === 'pinned' ? 'grid' : 'pinned'))
                }
                className="bencho-press inline-flex cursor-pointer items-center gap-1.5 border border-rule bg-stone-surface px-3 py-1.5 text-[13px] font-medium text-ink transition-colors duration-150 hover:border-ink hover:text-cobalt"
              >
                {layoutMode === 'pinned' ? (
                  <>
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span>Ver las {productos.length} en grilla</span>
                  </>
                ) : (
                  <>
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    <span>Modo recorrido horizontal</span>
                  </>
                )}
              </button>
            )}

            <div
              role="tablist"
              aria-label="Vista de cadenas y procesos"
              className="inline-flex bg-stone-subtle p-1 text-[13px]"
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
                    className={`relative cursor-pointer px-3.5 py-1.5 font-medium transition-colors duration-150 ${
                      isActive ? 'text-white' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="process-section-tab"
                        transition={SPRING_TAB}
                        className="absolute inset-0 bg-ink"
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
          {/* Vista 1A: Pinned Sticky Horizontal Scroll en desktop + carrusel táctil en mobile */}
          {activeView === 'cadenas' && layoutMode === 'pinned' && (
            <motion.div
              key="cadenas-pinned"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE }}
            >
              <div
                ref={trackWrapperRef}
                className={`relative ${!prefersReduced ? 'lg:h-[340vh]' : ''}`}
              >
                <div className="atlas-topo-bg relative border border-rule lg:sticky lg:top-0 lg:flex lg:h-screen lg:max-h-[900px] lg:min-h-[600px] lg:flex-col lg:justify-between lg:overflow-hidden lg:pt-16">
                  {/* Lavado cromático suave según la cadena en foco */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-all duration-500"
                    style={{
                      background: `radial-gradient(circle at 80% 24%, ${activeAccent}16, transparent 54%)`,
                    }}
                  />

                  {/* Barra superior del marco fijado */}
                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-rule/80 bg-stone-surface/88 px-5 py-3 backdrop-blur-xs">
                    <div className="flex items-center gap-2.5 text-[13px]">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full transition-colors duration-300"
                        style={{ backgroundColor: activeAccent }}
                      />
                      <span className="font-medium text-ink">
                        {activeChain?.producto.nombre ?? 'Cadenas productivas'}
                      </span>
                      <span className="hidden text-ink-muted sm:inline tabular-nums">
                        · {activeChain?.metricaLabel}: {activeChain?.metricaValor}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[12.5px]">
                      <span className="hidden text-ink-muted lg:inline">
                        Deslizá hacia abajo para recorrer las {productos.length} cadenas
                      </span>
                      <button
                        type="button"
                        onClick={() => setLayoutMode('grid')}
                        className="inline-flex cursor-pointer items-center gap-1 font-medium text-cobalt hover:underline"
                      >
                        <LayoutGrid className="h-3.5 w-3.5" />
                        <span>Ver todas en grilla</span>
                      </button>
                    </div>
                  </div>

                  {/* Pista horizontal: animada con useScroll en desktop, swipe táctil en mobile */}
                  <div
                    ref={viewportRef}
                    className="relative z-10 flex min-h-0 flex-1 items-center overflow-x-auto px-5 py-6 atlas-no-scrollbar lg:overflow-hidden"
                  >
                    {usePinnedDesktop ? (
                      <motion.div
                        ref={trackRef}
                        style={{ x }}
                        className="flex w-max items-stretch gap-5 will-change-transform"
                      >
                        {chainSummaries.map((item, idx) => (
                          <ChainEditorialCard
                            key={item.producto.producto_id}
                            item={item}
                            index={idx}
                            className="w-[330px] shrink-0 xl:w-[355px]"
                          />
                        ))}
                      </motion.div>
                    ) : (
                      <div className="flex w-full snap-x snap-mandatory items-stretch gap-4 overflow-x-auto pb-2 atlas-no-scrollbar">
                        {chainSummaries.map((item, idx) => (
                          <div
                            key={item.producto.producto_id}
                            data-chain-card
                            className="w-[82vw] max-w-[340px] shrink-0 snap-start"
                          >
                            <ChainEditorialCard item={item} index={idx} className="h-full" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Barra inferior de progreso horizontal, contador y botones de escape */}
                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-rule/80 bg-stone-surface/92 px-5 py-3 backdrop-blur-xs">
                    <div className="flex min-w-[200px] flex-1 items-center gap-3">
                      <span className="font-display text-[13px] font-medium text-ink tabular-nums">
                        {String(activeIdx + 1).padStart(2, '0')} /{' '}
                        {String(chainSummaries.length).padStart(2, '0')}
                      </span>
                      <div className="h-1.5 flex-1 max-w-md overflow-hidden bg-stone-subtle">
                        {usePinnedDesktop ? (
                          <motion.div
                            className="h-full w-full origin-left transition-colors duration-300"
                            style={{ scaleX: smoothProgress, backgroundColor: activeAccent }}
                          />
                        ) : (
                          <div
                            className="h-full transition-all duration-200"
                            style={{
                              width: `${((activeIdx + 1) / Math.max(1, chainSummaries.length)) * 100}%`,
                              backgroundColor: activeAccent,
                            }}
                          />
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => scrollToChainIndex(activeIdx - 2)}
                        disabled={activeIdx === 0}
                        aria-label="Retroceder en cadenas"
                        className="bencho-press inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-rule bg-stone-bg text-ink disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollToChainIndex(activeIdx + 2)}
                        disabled={activeIdx >= chainSummaries.length - 1}
                        aria-label="Avanzar en cadenas"
                        className="bencho-press inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-rule bg-stone-bg text-ink disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Vista 1B: Grilla completa de las 24 cards con fotografía fundida */}
          {activeView === 'cadenas' && layoutMode === 'grid' && (
            <motion.div
              key="cadenas-grid"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE }}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              {chainSummaries.map((item, idx) => (
                <ChainEditorialCard
                  key={item.producto.producto_id}
                  item={item}
                  index={idx}
                  className="h-full"
                />
              ))}
            </motion.div>
          )}

          {/* Vista 2: Explorador interactivo paso a paso */}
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
              <div className="relative overflow-hidden border border-rule bg-stone-surface">
                <div
                  role="tablist"
                  aria-label="Seleccionar proceso químico verificado"
                  className="atlas-no-scrollbar flex max-w-full items-center overflow-x-auto p-1 pr-8 text-[13px]"
                >
                  {procesosVerificados.map((bundle) => {
                    const prod = productos.find(
                      (p) => p.producto_id === bundle.proceso.producto_id
                    );
                    const isSelected = bundle.proceso.proceso_id === activeProcessId;
                    const accent = prod ? getCategoryAccent(prod.categoria) : '#0A42E0';
                    return (
                      <button
                        key={bundle.proceso.proceso_id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setSelectedProcesoId(bundle.proceso.proceso_id)}
                        className={`relative inline-flex shrink-0 cursor-pointer items-center gap-2 px-3.5 py-1.5 font-medium transition-colors duration-150 ${
                          isSelected ? 'text-white' : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="verified-process-switcher"
                            transition={SPRING_TAB}
                            style={{ backgroundColor: accent }}
                            className="absolute inset-0"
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
                  className="pointer-events-none absolute bottom-0 right-0 top-0 w-10 bg-gradient-to-l from-stone-surface to-transparent"
                />
              </div>

              <div className="grid border border-rule bg-stone-surface lg:grid-cols-12">
                {/* Secuencia interactiva de pasos */}
                <div className="flex flex-col justify-between p-6 lg:col-span-7 lg:border-r lg:border-rule">
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <h3 className="font-display text-[19px] font-medium tracking-[-0.015em] text-ink">
                        {activeBundle.proceso.nombre}
                      </h3>
                      {activeBundle.proceso.reaccion_global && (
                        <span className="text-[13px] font-medium text-cobalt tabular-nums">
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
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.99 }}
                            transition={SPRING_CARD}
                            onClick={() =>
                              setSelectedStepByProcess((prev) => ({
                                ...prev,
                                [activeProcessId]: paso.paso_id,
                              }))
                            }
                            className={`group flex cursor-pointer flex-col justify-between border p-3.5 text-left transition-colors duration-150 ${
                              isSelected
                                ? 'border-ink bg-ink text-white'
                                : 'border-rule bg-stone-bg text-ink hover:border-ink'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[13px]">
                              <span
                                className={
                                  isSelected
                                    ? 'text-white/75 tabular-nums'
                                    : 'text-ink-muted tabular-nums'
                                }
                              >
                                Paso {paso.orden}
                              </span>
                              {index < pasosActivos.length - 1 && (
                                <ArrowRight
                                  className={`h-3.5 w-3.5 ${
                                    isSelected ? 'text-white/75' : 'text-ink-muted'
                                  }`}
                                />
                              )}
                            </div>
                            <p className="mt-2.5 text-[14px] font-medium leading-snug">
                              {paso.nombre}
                            </p>
                            <p
                              className={`mt-3 text-[13px] tabular-nums ${
                                isSelected ? 'text-white/85' : 'text-ink-muted'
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
                        className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-cobalt"
                      >
                        <span>Abrir diagrama interactivo y ficha completa</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Detalle químico del paso seleccionado */}
                <div className="p-6 lg:col-span-5">
                  <AnimatePresence mode="wait">
                    {selectedStep && (
                      <motion.div
                        key={selectedStep.paso_id}
                        initial={{ opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -6 }}
                        transition={{ duration: 0.18, ease: EASE }}
                        className="flex h-full flex-col justify-between space-y-5"
                      >
                        <div className="space-y-4">
                          <div>
                            <p className="text-[13px] font-medium text-cobalt">
                              Paso {selectedStep.orden} · {selectedStep.tipo_paso.replace('_', ' ')}
                            </p>
                            <h4 className="mt-1 font-display text-[19px] font-medium leading-snug tracking-[-0.015em] text-ink">
                              {selectedStep.nombre}
                            </h4>
                            <p className="mt-2 text-[14px] font-normal text-ink-muted">
                              {selectedStep.descripcion}
                            </p>
                          </div>

                          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-y border-rule py-4 text-[15px] tabular-nums">
                            <div>
                              <dt className="text-[13px] text-ink-muted">Temperatura</dt>
                              <dd className="font-medium text-ink">
                                {selectedStep.temperatura_c
                                  ? `${selectedStep.temperatura_c} °C`
                                  : 'Sin datos'}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[13px] text-ink-muted">Presión</dt>
                              <dd className="font-medium text-ink">
                                {selectedStep.presion_bar
                                  ? `${selectedStep.presion_bar} bar`
                                  : 'Sin datos'}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[13px] text-ink-muted">Consumo energético</dt>
                              <dd className="font-medium text-ink">
                                {selectedStep.energia.estado === 'dato'
                                  ? `${selectedStep.energia.valor.toLocaleString('es-AR', { minimumFractionDigits: 2 })} ${selectedStep.energia.unidad}`
                                  : 'Sin datos'}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[13px] text-ink-muted">Nivel de confianza</dt>
                              <dd className="font-medium text-emerald-react capitalize">
                                {selectedStep.procedencia.confianza}
                              </dd>
                            </div>
                          </dl>

                          {selectedStep.reaccion_balanceada && (
                            <div>
                              <p className="text-[13px] text-ink-muted">Reacción principal</p>
                              <p className="mt-1 text-[15px] font-medium text-ink tabular-nums">
                                {selectedStep.reaccion_balanceada}
                              </p>
                            </div>
                          )}
                        </div>

                        <p className="border-t border-rule pt-4 text-[13px] text-ink-muted tabular-nums">
                          Fuente ({selectedStep.procedencia.anio}):{' '}
                          {selectedStep.procedencia.cita_ubicacion}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
