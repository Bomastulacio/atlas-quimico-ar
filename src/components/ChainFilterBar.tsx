import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronLeft, ChevronRight, Grid2X2, X } from './AtlasIcons';
import type { Producto } from '@/schemas';
import { getCategoryAccent } from '@/lib/categoryAccent';
import { CATEGORIA_LABEL, CATEGORIA_ORDER, shortChainLabel } from '@/lib/chainLabels';
import { ProductIcon } from './ProductIcon';

interface ChainFilterBarProps {
  productos: Producto[];
  selectedProductId: string | null;
  onSelectProduct: (productoId: string | null) => void;
  layoutId: string;
  ariaLabel: string;
  /** En modo compacto muestra solo el selector desplegable limpio (sin el riel horizontal de 35 chips) */
  compact?: boolean;
  alignPopover?: 'left' | 'right';
}

const SPRING_TAB = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
  mass: 0.85,
};

export const ChainFilterBar = memo(function ChainFilterBar({
  productos,
  selectedProductId,
  onSelectProduct,
  layoutId,
  ariaLabel,
  compact = false,
  alignPopover = 'left',
}: ChainFilterBarProps) {
  const railRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);

  const selectedProduct = useMemo(
    () => productos.find((p) => p.producto_id === selectedProductId) ?? null,
    [productos, selectedProductId]
  );

  const groupedByCat = useMemo(() => {
    const map = new Map<Producto['categoria'], Producto[]>();
    for (const cat of CATEGORIA_ORDER) map.set(cat, []);
    for (const p of productos) {
      map.get(p.categoria)?.push(p);
    }
    return CATEGORIA_ORDER.map((cat) => ({
      categoria: cat,
      label: CATEGORIA_LABEL[cat],
      accent: getCategoryAccent(cat),
      items: map.get(cat) ?? [],
    })).filter((g) => g.items.length > 0);
  }, [productos]);

  const updateScrollEdges = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(maxScroll - el.scrollLeft > 4);
  }, []);

  useEffect(() => {
    updateScrollEdges();
    const el = railRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateScrollEdges);
    ro.observe(el);
    return () => ro.disconnect();
  }, [updateScrollEdges, productos.length]);

  useEffect(() => {
    if (!catalogOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setCatalogOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCatalogOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [catalogOpen]);

  const scrollRailBy = useCallback((delta: number) => {
    railRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    const el = railRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const atLeft = el.scrollLeft <= 1 && e.deltaY < 0;
    const atRight = el.scrollLeft >= el.scrollWidth - el.clientWidth - 1 && e.deltaY > 0;
    if (atLeft || atRight) return;
    e.preventDefault();
    el.scrollLeft += e.deltaY;
  }, []);

  const handlePickFromCatalog = useCallback(
    (id: string | null) => {
      onSelectProduct(id);
      setCatalogOpen(false);
      if (id && railRef.current) {
        const target = railRef.current.querySelector<HTMLElement>(`[data-chain-id="${id}"]`);
        target?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    },
    [onSelectProduct]
  );

  return (
    <div
      ref={popoverRef}
      className={
        compact
          ? 'relative inline-flex items-center gap-1.5'
          : 'relative flex min-w-0 flex-1 flex-col items-stretch gap-2 sm:flex-row sm:items-center'
      }
    >
      {/* Selector rápido desplegable con las cadenas por rubro + botón fijo Limpiar */}
      <div className="relative flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => setCatalogOpen((prev) => !prev)}
          aria-expanded={catalogOpen}
          className={`bencho-press inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 sm:min-h-0 ${
            catalogOpen || selectedProduct
              ? 'border border-cobalt/50 bg-[#EBF4FC]/95 text-cobalt shadow-2xs'
              : compact
                ? 'atlas-map-glass-pill text-ink hover:text-cobalt'
                : 'border border-rule bg-white text-ink hover:border-cobalt/50 hover:text-cobalt'
          }`}
        >
          {!compact && <Grid2X2 className="h-3.5 w-3.5 shrink-0" />}
          <span>
            {selectedProduct
              ? shortChainLabel(selectedProduct)
              : compact
                ? `Cadenas (${productos.length})`
                : `Las ${productos.length} cadenas`}
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-150 ${
              catalogOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {selectedProduct && (
          <button
            type="button"
            onClick={() => handlePickFromCatalog(null)}
            aria-label="Quitar filtro de cadena y ver todas"
            title="Ver todas las cadenas"
            className="bencho-press inline-flex cursor-pointer items-center gap-1 rounded-md border border-cobalt/35 bg-white px-2.5 py-1.5 text-[12.5px] font-medium text-cobalt transition-colors duration-150 hover:bg-cobalt hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
            <span>Limpiar</span>
          </button>
        )}

        <AnimatePresence>
          {catalogOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -4 }}
              transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
              className={`fixed inset-x-4 top-[calc(5.25rem+env(safe-area-inset-top,0px))] z-50 rounded-[18px] p-4 sm:absolute sm:inset-x-auto sm:top-full sm:z-40 sm:mt-2 sm:w-[min(calc(100vw-2rem),820px)] ${
                compact ? 'atlas-map-glass' : 'atlas-surface-panel bg-white'
              } ${
                alignPopover === 'right'
                  ? 'origin-top sm:right-0 sm:origin-top-right'
                  : 'origin-top sm:left-0 sm:origin-top-left'
              }`}
            >
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-rule pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-[13.5px] font-medium text-ink">
                    Elegí una cadena por rubro ({productos.length})
                  </span>
                  {selectedProductId && (
                    <button
                      type="button"
                      onClick={() => handlePickFromCatalog(null)}
                      className="bencho-press cursor-pointer rounded-sm border border-cobalt/35 bg-[#EBF4FC] px-2.5 py-0.5 text-[11.5px] font-medium text-cobalt hover:bg-cobalt hover:text-white"
                    >
                      Ver todas
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setCatalogOpen(false)}
                  aria-label="Cerrar selector de cadenas"
                  className="bencho-press cursor-pointer rounded-md p-1 text-ink-muted hover:bg-stone-bg hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid max-h-[58dvh] gap-x-4 gap-y-4 overflow-y-auto overscroll-contain pr-1 sm:grid-cols-2 sm:max-h-[70dvh] lg:grid-cols-3">
                {groupedByCat.map((grp) => {
                  const isWide = grp.items.length >= 8;
                  return (
                    <div
                      key={grp.categoria}
                      className={`space-y-1.5 ${isWide ? 'sm:col-span-2' : ''}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[12px] font-medium text-ink-muted">{grp.label}</p>
                        <span className="text-[11px] text-ink-muted/75 tabular-nums">
                          {grp.items.length}
                        </span>
                      </div>
                      <div
                        className={
                          isWide
                            ? 'grid gap-1 sm:grid-cols-2'
                            : 'flex flex-col gap-1'
                        }
                      >
                        {grp.items.map((prod) => {
                          const active = selectedProductId === prod.producto_id;
                          return (
                            <button
                              key={prod.producto_id}
                              type="button"
                              onClick={() =>
                                handlePickFromCatalog(active ? null : prod.producto_id)
                              }
                              className={`flex cursor-pointer items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-left text-[12.5px] transition-colors duration-150 ${
                                active
                                  ? 'border-cobalt bg-cobalt font-medium text-white'
                                  : 'border-rule/75 bg-[#F8FBFE] text-ink hover:border-cobalt/50 hover:bg-white'
                              }`}
                            >
                              <span className="inline-flex min-w-0 shrink items-center gap-1.5">
                                <ProductIcon iconId={prod.icono_id} size={13} />
                                <span className="truncate">{shortChainLabel(prod)}</span>
                              </span>
                              {prod.formula_quimica && (
                                <span
                                  title={prod.formula_quimica}
                                  className={`max-w-[82px] shrink-0 truncate text-[10.5px] tabular-nums ${
                                    active ? 'text-white/80' : 'text-ink-muted'
                                  }`}
                                >
                                  {prod.formula_quimica}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Rail horizontal navegable con flechas y rueda sin bloqueo */}
      {!compact && (
        <div className="relative flex min-w-0 flex-1 items-center rounded-md border border-rule/80 bg-stone-subtle/80 p-1">
        <button
          type="button"
          onClick={() => scrollRailBy(-260)}
          disabled={!canScrollLeft}
          aria-hidden={!canScrollLeft}
          aria-label="Desplazar cadenas hacia la izquierda"
          className={`bencho-press z-20 mr-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-rule bg-white text-ink shadow-2xs transition-opacity duration-150 ${
            canScrollLeft
              ? 'cursor-pointer hover:border-cobalt hover:text-cobalt'
              : 'pointer-events-none opacity-30'
          }`}
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        <div
          className="relative min-w-0 flex-1 overflow-hidden"
          style={
            canScrollLeft || canScrollRight
              ? {
                  maskImage: `linear-gradient(to right, ${canScrollLeft ? 'transparent 0%, black 22px' : 'black 0%'}, ${canScrollRight ? 'black calc(100% - 24px), transparent 100%' : 'black 100%'})`,
                  WebkitMaskImage: `linear-gradient(to right, ${canScrollLeft ? 'transparent 0%, black 22px' : 'black 0%'}, ${canScrollRight ? 'black calc(100% - 24px), transparent 100%' : 'black 100%'})`,
                }
              : undefined
          }
        >
          <div
            ref={railRef}
            onScroll={updateScrollEdges}
            onWheel={handleWheel}
            role="tablist"
            aria-label={ariaLabel}
            className="atlas-no-scrollbar flex max-w-full items-center gap-0.5 overflow-x-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedProductId === null}
              onClick={() => onSelectProduct(null)}
              className={`relative shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                selectedProductId === null ? 'text-white' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {selectedProductId === null && (
                <motion.span
                  layoutId={layoutId}
                  transition={SPRING_TAB}
                  className="absolute inset-0 rounded-lg bg-cobalt shadow-xs"
                />
              )}
              <span className="relative z-10">Todas las cadenas</span>
            </button>

            {productos.map((prod) => {
              const isActive = selectedProductId === prod.producto_id;
              const accent = getCategoryAccent(prod.categoria);
              return (
                <button
                  key={prod.producto_id}
                  data-chain-id={prod.producto_id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() =>
                    onSelectProduct(isActive ? null : prod.producto_id)
                  }
                  className={`relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ${
                    isActive ? 'text-white' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={layoutId}
                      transition={SPRING_TAB}
                      style={{ backgroundColor: accent }}
                      className="absolute inset-0 rounded-lg shadow-xs"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <ProductIcon iconId={prod.icono_id} size={14} />
                    <span>{shortChainLabel(prod)}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => scrollRailBy(260)}
          disabled={!canScrollRight}
          aria-hidden={!canScrollRight}
          aria-label="Desplazar cadenas hacia la derecha"
          className={`bencho-press z-20 ml-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-rule bg-white text-ink shadow-2xs transition-opacity duration-150 ${
            canScrollRight
              ? 'cursor-pointer hover:border-cobalt hover:text-cobalt'
              : 'pointer-events-none opacity-30'
          }`}
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
      )}
    </div>
  );
});
