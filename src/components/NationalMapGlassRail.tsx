import { memo, useMemo, useState } from 'react';
import { AnimatePresence, motion, useDragControls } from 'motion/react';
import { ChevronLeft, ChevronRight, Layers, Search, X } from './AtlasIcons';
import type { Planta, Producto } from '@/schemas';
import type { MapaProvinciaResumen } from '@/data';
import { shortCompanyLabel } from '@/lib/b2bGraphLayout';
import { getCategoryAccent } from '@/lib/categoryAccent';
import { shortChainLabel } from '@/lib/chainLabels';
import { getPlantLocalActivity } from '@/lib/plantActivity';
import { CompanyLogo } from './CompanyLogo';
import { ProductSpecimen } from './ProductSpecimen';
import { ProvinceFlag } from './ProvinceFlag';

type PlantaItem = Planta & { empresaNombre: string | null };

interface NationalMapGlassRailProps {
  provinciasData: MapaProvinciaResumen[];
  productos: Producto[];
  activeProductId: string | null;
  onSelectProduct: (productoId: string | null) => void;
  onSelectProvincia: (provinciaId: string) => void;
  onSelectPlanta: (planta: PlantaItem) => void;
  fullBleed?: boolean;
}

const RAIL_EASE = [0.32, 0.72, 0, 1] as const;
const TAB_SPRING = { type: 'spring' as const, bounce: 0, duration: 0.26 };

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function shortProvName(nombre: string, provinciaId: string): string {
  if (provinciaId === '94') return 'Tierra del Fuego';
  if (provinciaId === '02') return 'CABA';
  return nombre;
}

function useNationalGuideData(
  provinciasData: MapaProvinciaResumen[],
  productos: Producto[]
) {
  const prodById = useMemo(
    () => new Map(productos.map((p) => [p.producto_id, p])),
    [productos]
  );

  const indexed = useMemo(() => {
    const provsByProduct = new Map<string, Set<string>>();
    const provItemsByProduct = new Map<string, MapaProvinciaResumen[]>();
    const plantsByProduct = new Map<string, PlantaItem[]>();
    const flatPlants: Array<{
      planta: PlantaItem;
      provinciaNombre: string;
      prod?: Producto;
      companyShort: string;
      badge: string;
      haystack: string;
    }> = [];

    let plantTotal = 0;

    for (const p of provinciasData) {
      plantTotal += p.plantas.length;
      const pName = shortProvName(p.provincia.nombre, p.provincia.provincia_id);
      const allProds = p.dominante ? [p.dominante, ...p.secundarios] : [];
      const seenProvProds = new Set<string>();
      for (const pr of allProds) {
        if (!provsByProduct.has(pr.producto_id)) provsByProduct.set(pr.producto_id, new Set());
        provsByProduct.get(pr.producto_id)!.add(pName);
        if (!seenProvProds.has(pr.producto_id)) {
          seenProvProds.add(pr.producto_id);
          const list = provItemsByProduct.get(pr.producto_id) ?? [];
          list.push(p);
          provItemsByProduct.set(pr.producto_id, list);
        }
      }
      for (const pl of p.plantas) {
        if (!plantsByProduct.has(pl.producto_id)) plantsByProduct.set(pl.producto_id, []);
        plantsByProduct.get(pl.producto_id)!.push(pl);
        if (!provsByProduct.has(pl.producto_id)) provsByProduct.set(pl.producto_id, new Set());
        provsByProduct.get(pl.producto_id)!.add(pName);
        if (!seenProvProds.has(pl.producto_id)) {
          seenProvProds.add(pl.producto_id);
          const list = provItemsByProduct.get(pl.producto_id) ?? [];
          list.push(p);
          provItemsByProduct.set(pl.producto_id, list);
        }

        const prod = prodById.get(pl.producto_id);
        const companyShort = pl.empresaNombre
          ? shortCompanyLabel(pl.empresaNombre)
          : 'Operador registrado';
        const badge = getPlantLocalActivity(pl, prod).badge;

        flatPlants.push({
          planta: pl,
          provinciaNombre: pName,
          prod,
          companyShort,
          badge,
          haystack: normalizeText(
            [
              pl.nombre,
              pl.empresaNombre ?? '',
              companyShort,
              pl.localidad,
              pName,
              badge,
              prod ? `${prod.nombre} ${shortChainLabel(prod)}` : '',
            ].join(' ')
          ),
        });
      }
    }

    const prodEntries = productos
      .map((prod) => {
        const list = plantsByProduct.get(prod.producto_id) ?? [];
        const provNames = Array.from(provsByProduct.get(prod.producto_id) ?? []);
        const provItems = (provItemsByProduct.get(prod.producto_id) ?? [])
          .slice()
          .sort(
            (a, b) =>
              b.plantas.filter((pl) => pl.producto_id === prod.producto_id).length -
                a.plantas.filter((pl) => pl.producto_id === prod.producto_id).length ||
              a.provincia.nombre.localeCompare(b.provincia.nombre, 'es')
          );
        const seenEmp = new Set<string>();
        const companies: string[] = [];
        for (const pl of list) {
          if (seenEmp.has(pl.empresa_id)) continue;
          seenEmp.add(pl.empresa_id);
          if (pl.empresaNombre) companies.push(shortCompanyLabel(pl.empresaNombre));
        }
        return {
          prod,
          shortLabel: shortChainLabel(prod),
          accent: getCategoryAccent(prod.categoria),
          plantCount: list.length,
          provCount: provNames.length,
          companies,
          provNames,
          provItems,
          haystack: normalizeText(
            [
              prod.nombre,
              shortChainLabel(prod),
              prod.categoria,
              ...companies,
              ...provNames,
            ].join(' ')
          ),
        };
      })
      .sort(
        (a, b) =>
          b.plantCount - a.plantCount ||
          b.provCount - a.provCount ||
          a.shortLabel.localeCompare(b.shortLabel, 'es')
      );

    const provEntries = provinciasData
      .filter((p) => p.dominante !== null || p.plantas.length > 0)
      .map((item) => {
        const prods = item.dominante ? [item.dominante, ...item.secundarios] : [];
        const displayName = shortProvName(item.provincia.nombre, item.provincia.provincia_id);
        return {
          item,
          displayName,
          prods,
          haystack: normalizeText(
            [
              item.provincia.nombre,
              displayName,
              item.provincia.region,
              ...prods.map((pr) => `${pr.nombre} ${shortChainLabel(pr)}`),
              ...item.plantas.map((pl) => `${pl.nombre} ${pl.localidad} ${pl.empresaNombre ?? ''}`),
            ].join(' ')
          ),
        };
      })
      .sort(
        (a, b) =>
          b.item.plantas.length - a.item.plantas.length ||
          b.prods.length - a.prods.length ||
          a.displayName.localeCompare(b.displayName, 'es')
      );

    return {
      totalPlantas: plantTotal,
      activeProdEntries: prodEntries,
      activeProvEntries: provEntries,
      allPlantEntries: flatPlants,
    };
  }, [provinciasData, productos, prodById]);

  return { prodById, ...indexed };
}

export const NationalMapGlassRail = memo(function NationalMapGlassRail({
  provinciasData,
  productos,
  activeProductId,
  onSelectProduct,
  onSelectProvincia,
  onSelectPlanta,
  fullBleed = false,
}: NationalMapGlassRailProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [tab, setTab] = useState<'productos' | 'provincias'>('productos');
  const [query, setQuery] = useState('');

  const { prodById, totalPlantas, activeProdEntries, activeProvEntries, allPlantEntries } =
    useNationalGuideData(provinciasData, productos);

  const normalizedQuery = normalizeText(query.trim());

  const filteredProducts = useMemo(() => {
    if (!normalizedQuery) return activeProdEntries;
    return activeProdEntries.filter((e) => e.haystack.includes(normalizedQuery));
  }, [activeProdEntries, normalizedQuery]);

  const filteredProvinces = useMemo(() => {
    return activeProvEntries.filter((e) => {
      if (activeProductId) {
        const hasChain =
          e.prods.some((p) => p.producto_id === activeProductId) ||
          e.item.plantas.some((pl) => pl.producto_id === activeProductId);
        if (!hasChain) return false;
      }
      if (normalizedQuery && !e.haystack.includes(normalizedQuery)) return false;
      return true;
    });
  }, [activeProvEntries, activeProductId, normalizedQuery]);

  // Al buscar >= 2 caracteres, también mostramos coincidencias directas de empresas/plantas para saltar en 1 click
  const matchedPlants = useMemo(() => {
    if (normalizedQuery.length < 2) return [];
    return allPlantEntries.filter((e) => e.haystack.includes(normalizedQuery)).slice(0, 4);
  }, [allPlantEntries, normalizedQuery]);

  const activeProductMeta = activeProductId ? prodById.get(activeProductId) ?? null : null;

  return (
    <motion.div
      key="national-glass-rail"
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -20, opacity: 0 }}
      transition={{ duration: 0.24, ease: RAIL_EASE }}
      className={`pointer-events-none absolute left-5 z-20 hidden lg:flex ${
        fullBleed ? 'top-[88px] bottom-[74px]' : 'top-4 bottom-[74px]'
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {collapsed ? (
          <motion.button
            key="rail-collapsed-pill"
            type="button"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.16, ease: RAIL_EASE }}
            onClick={() => setCollapsed(false)}
            className="atlas-map-glass-pill bencho-press pointer-events-auto inline-flex h-10 cursor-pointer items-center gap-2 self-start rounded-full px-3.5 text-[12.5px] font-medium text-ink transition-colors duration-150 hover:text-cobalt"
          >
            <Search className="h-3.5 w-3.5 text-cobalt" />
            <span>Guía del mapa</span>
            <ChevronRight className="h-3.5 w-3.5 text-ink-muted" />
          </motion.button>
        ) : (
          <motion.aside
            key="rail-expanded-panel"
            aria-label="Guía rápida de productos, empresas y provincias"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2, ease: RAIL_EASE }}
            className="atlas-map-glass pointer-events-auto flex max-h-[min(560px,100%)] w-[268px] flex-col overflow-hidden rounded-[20px] xl:w-[286px]"
          >
            {/* Cabecera compacta + plegar */}
            <div className="shrink-0 border-b border-ink/8 px-4 pb-3 pt-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-display text-[17.5px] font-normal leading-tight tracking-[-0.015em] text-ink">
                    Qué se produce
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-ink-muted tabular-nums">
                    {totalPlantas} plantas · {productos.length} productos
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  aria-label="Ocultar guía lateral"
                  title="Ocultar guía"
                  className="bencho-press cursor-pointer rounded-full p-1 text-ink-muted transition-colors duration-150 hover:bg-white/80 hover:text-ink"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>

              {/* Buscador instantáneo de producto, empresa o provincia */}
              <div className="relative mt-2.5">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cobalt/75" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Producto, empresa o provincia..."
                  aria-label="Buscar producto, empresa o provincia en el mapa"
                  className="w-full rounded-[10px] border border-white/80 bg-white/60 py-1.5 pl-8 pr-7 text-[12px] text-ink shadow-[0_0_0_1px_rgba(12,29,51,0.07),inset_0_1px_0_rgba(255,255,255,0.9)] placeholder:text-ink-muted focus:border-cobalt/50 focus:bg-white/90 focus:outline-none"
                />
                {query !== '' && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Limpiar búsqueda"
                    className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer p-0.5 text-ink-muted hover:text-ink"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Switch 2 pestañas glass: Productos | Provincias */}
              <div
                role="tablist"
                aria-label="Modo de guía del mapa"
                className="atlas-glass-track mt-2.5 grid grid-cols-2 gap-1 rounded-[10px] p-0.5"
              >
                {(
                  [
                    { id: 'productos', label: 'Productos' },
                    { id: 'provincias', label: 'Provincias' },
                  ] as const
                ).map((item) => {
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTab(item.id)}
                      className={`relative cursor-pointer rounded-[8px] px-2 py-1 text-[11.5px] font-medium transition-colors duration-150 ${
                        active ? 'text-ink' : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="national-rail-tab"
                          transition={TAB_SPRING}
                          className="absolute inset-0 rounded-[8px] bg-white shadow-[0_2px_6px_-2px_rgba(12,29,51,0.18),0_0_0_1px_rgba(12,29,51,0.06)]"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Aviso cuando hay un producto filtrando el mapa 3D */}
              {activeProductMeta && (
                <div className="mt-2.5 flex items-center justify-between gap-2 rounded-[10px] border border-cobalt/30 bg-[#EBF5FD]/90 px-2.5 py-1.5 text-[11.5px] text-cobalt">
                  <span className="truncate font-medium">
                    {shortChainLabel(activeProductMeta)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(null)}
                    className="shrink-0 cursor-pointer font-semibold hover:underline"
                  >
                    Quitar
                  </button>
                </div>
              )}
            </div>

            {/* Lista scrolleable */}
            <div className="atlas-glass-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 py-2.5">
              {/* Coincidencias directas de plantas/empresas cuando el usuario escribe */}
              {matchedPlants.length > 0 && (
                <div className="mb-2.5 space-y-1">
                  <p className="px-1.5 text-[11px] font-medium text-ink-muted">
                    Plantas y empresas
                  </p>
                  {matchedPlants.map((m) => {
                    const accent = m.prod ? getCategoryAccent(m.prod.categoria) : '#0E6BA8';
                    return (
                      <button
                        key={m.planta.planta_id}
                        type="button"
                        onClick={() => onSelectPlanta(m.planta)}
                        className="atlas-glass-card group flex w-full cursor-pointer items-center gap-2 rounded-[11px] px-2.5 py-2 text-left"
                      >
                        <CompanyLogo
                          empresaId={m.planta.empresa_id}
                          empresaNombre={m.planta.empresaNombre}
                          size="xs"
                          accentColor={accent}
                          fallbackIconId={m.prod?.icono_id}
                          className="shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12px] font-semibold text-ink group-hover:text-cobalt">
                            {m.companyShort}
                          </p>
                          <p className="truncate text-[11px] text-ink-muted">
                            {m.badge} · {m.provinciaNombre}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {tab === 'productos' ? (
                filteredProducts.length > 0 ? (
                  <ul className="space-y-1.5">
                    {filteredProducts.map((entry) => {
                      const isActive = activeProductId === entry.prod.producto_id;
                      const subtitle =
                        entry.companies.length > 0
                          ? `${entry.companies.slice(0, 2).join(', ')}${entry.companies.length > 2 ? ` +${entry.companies.length - 2}` : ''}`
                          : entry.provNames.slice(0, 2).join(', ');
                      return (
                        <li key={entry.prod.producto_id}>
                          <button
                            type="button"
                            aria-pressed={isActive}
                            onClick={() =>
                              onSelectProduct(isActive ? null : entry.prod.producto_id)
                            }
                            className={`group flex w-full cursor-pointer items-center gap-2.5 rounded-[11px] px-2.5 py-2 text-left ${
                              isActive
                                ? 'atlas-glass-card-active border-l-2 border-l-cobalt'
                                : 'atlas-glass-card'
                            }`}
                          >
                            <ProductSpecimen
                              productoId={entry.prod.producto_id}
                              size="sm"
                              fallbackIconId={entry.prod.icono_id}
                              accentColor={entry.accent}
                              className="shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-baseline justify-between gap-1.5">
                                <span
                                  className={`truncate text-[12.5px] font-medium ${
                                    isActive
                                      ? 'text-cobalt'
                                      : 'text-ink group-hover:text-cobalt'
                                  }`}
                                >
                                  {entry.shortLabel}
                                </span>
                                <span className="shrink-0 text-[11px] font-medium text-ink-muted tabular-nums">
                                  {entry.plantCount > 0
                                    ? `${entry.plantCount} pl.`
                                    : `${entry.provCount} pr.`}
                                </span>
                              </div>
                              {subtitle && (
                                <p className="mt-0.5 truncate text-[11px] text-ink-muted">
                                  {subtitle}
                                </p>
                              )}
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="px-2 py-5 text-center text-[12px] text-ink-muted">
                    Sin productos para “{query}”.
                  </p>
                )
              ) : filteredProvinces.length > 0 ? (
                <ul className="space-y-1.5">
                  {filteredProvinces.map(({ item, displayName, prods }) => (
                    <li key={item.provincia.provincia_id}>
                      <button
                        type="button"
                        onClick={() => onSelectProvincia(item.provincia.provincia_id)}
                        className="atlas-glass-card group flex w-full cursor-pointer items-center gap-2.5 rounded-[11px] px-2.5 py-2 text-left"
                      >
                        <ProvinceFlag
                          provinciaId={item.provincia.provincia_id}
                          size="sm"
                          decorative
                          className="shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-1.5">
                            <span className="truncate text-[12.5px] font-medium text-ink group-hover:text-cobalt">
                              {displayName}
                            </span>
                            <span className="shrink-0 rounded-full bg-ink/6 px-1.5 py-0.2 text-[10.5px] font-medium text-ink tabular-nums">
                              {item.plantas.length}
                            </span>
                          </div>
                          {prods.length > 0 && (
                            <p className="mt-0.5 truncate text-[11px] text-ink-muted">
                              {prods
                                .slice(0, 2)
                                .map((pr) => shortChainLabel(pr))
                                .join(' · ')}
                              {prods.length > 2 ? ` +${prods.length - 2}` : ''}
                            </p>
                          )}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-2 py-5 text-center text-[12px] text-ink-muted">
                  Sin provincias para ese filtro.
                </p>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </motion.div>
  );
});

/**
 * Guía móvil compacta «Qué se produce» + Bottom Sheet estilo iOS para vista nacional (< lg):
 * visible de inmediato debajo del mapa (arriba de la barra flotante de Safari) para descubrir
 * productos, filtrar el mapa 3D o saltar directo a cualquier provincia/planta sin tocar polígonos chicos.
 */
export const MobileNationalMapDock = memo(function MobileNationalMapDock({
  provinciasData,
  productos,
  activeProductId,
  onSelectProduct,
  onSelectProvincia,
  onSelectPlanta,
}: Omit<NationalMapGlassRailProps, 'fullBleed'>) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [tab, setTab] = useState<'productos' | 'provincias'>('productos');
  const [query, setQuery] = useState('');
  const sheetDragControls = useDragControls();

  const { totalPlantas, activeProdEntries, activeProvEntries, allPlantEntries } =
    useNationalGuideData(provinciasData, productos);

  const activeProdEntry = useMemo(
    () => (activeProductId ? activeProdEntries.find((e) => e.prod.producto_id === activeProductId) ?? null : null),
    [activeProdEntries, activeProductId]
  );

  const normalizedQuery = normalizeText(query.trim());

  const filteredProducts = useMemo(() => {
    if (!normalizedQuery) return activeProdEntries;
    return activeProdEntries.filter((e) => e.haystack.includes(normalizedQuery));
  }, [activeProdEntries, normalizedQuery]);

  const filteredProvinces = useMemo(() => {
    return activeProvEntries.filter((e) => {
      if (activeProductId) {
        const hasChain =
          e.prods.some((p) => p.producto_id === activeProductId) ||
          e.item.plantas.some((pl) => pl.producto_id === activeProductId);
        if (!hasChain) return false;
      }
      if (normalizedQuery && !e.haystack.includes(normalizedQuery)) return false;
      return true;
    });
  }, [activeProvEntries, activeProductId, normalizedQuery]);

  const matchedPlants = useMemo(() => {
    if (normalizedQuery.length < 2) return [];
    return allPlantEntries.filter((e) => e.haystack.includes(normalizedQuery)).slice(0, 5);
  }, [allPlantEntries, normalizedQuery]);

  const openSheet = (initialTab: 'productos' | 'provincias') => {
    setTab(initialTab);
    setSheetOpen(true);
  };

  return (
    <>
      <div className="border-t border-rule/90 bg-white/95 px-4 pb-4 pt-3 shadow-[0_-8px_22px_-16px_rgba(12,29,51,0.16)] lg:hidden">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="font-display text-[17px] font-normal leading-tight tracking-[-0.015em] text-ink">
              Qué se produce
            </p>
            <p className="mt-0.5 text-[12px] text-ink-muted tabular-nums">
              {totalPlantas} plantas · {productos.length} productos · 24 jurisdicciones
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => openSheet('provincias')}
              className="bencho-press inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-rule bg-[#F4F9FE] px-3 py-1.5 text-[12.5px] font-medium text-ink transition-colors duration-150 hover:border-cobalt hover:text-cobalt"
            >
              <span>Provincias</span>
            </button>
            <button
              type="button"
              onClick={() => openSheet('productos')}
              className="bencho-press inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-cobalt px-3 py-1.5 text-[12.5px] font-medium text-white shadow-2xs transition-colors duration-150 hover:bg-[#0B5688]"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Ver guía</span>
            </button>
          </div>
        </div>

        {/* Cuando hay un producto filtrando el mapa, mostrar sus provincias clickeables en 1 toque */}
        {activeProdEntry ? (
          <div className="mt-2.5 rounded-[12px] border border-cobalt/25 bg-[#EFF7FE] px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <ProductSpecimen
                  productoId={activeProdEntry.prod.producto_id}
                  size="xs"
                  fallbackIconId={activeProdEntry.prod.icono_id}
                  accentColor={activeProdEntry.accent}
                  className="shrink-0"
                />
                <p className="truncate text-[13px] font-semibold text-ink">
                  {activeProdEntry.shortLabel}
                  <span className="ml-1.5 font-normal text-ink-muted tabular-nums">
                    ({activeProdEntry.provItems.length}{' '}
                    {activeProdEntry.provItems.length === 1 ? 'provincia' : 'provincias'})
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectProduct(null)}
                className="shrink-0 cursor-pointer rounded-md px-2 py-1 text-[12px] font-medium text-cobalt hover:bg-white/80"
              >
                Quitar
              </button>
            </div>
            {activeProdEntry.provItems.length > 0 && (
              <div className="atlas-no-scrollbar mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {activeProdEntry.provItems.map((provItem) => {
                  const countHere = provItem.plantas.filter(
                    (pl) => pl.producto_id === activeProdEntry.prod.producto_id
                  ).length;
                  return (
                    <button
                      key={provItem.provincia.provincia_id}
                      type="button"
                      onClick={() => onSelectProvincia(provItem.provincia.provincia_id)}
                      className="bencho-press inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-cobalt/25 bg-white px-2.5 py-1 text-[12px] font-medium text-ink shadow-2xs transition-colors hover:border-cobalt hover:text-cobalt tabular-nums"
                    >
                      <ProvinceFlag
                        provinciaId={provItem.provincia.provincia_id}
                        size="xs"
                        decorative
                      />
                      <span>
                        {shortProvName(provItem.provincia.nombre, provItem.provincia.provincia_id)}
                      </span>
                      {countHere > 0 && (
                        <span className="text-[11px] font-semibold text-cobalt">{countHere}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* Carril horizontal de productos destacados con muestra real: 1 toque ilumina dónde se produce */
          <div
            role="list"
            aria-label="Productos principales en el mapa"
            className="atlas-no-scrollbar mt-2.5 flex items-center gap-2 overflow-x-auto pb-0.5"
          >
            {activeProdEntries.slice(0, 10).map((entry) => (
              <button
                key={entry.prod.producto_id}
                type="button"
                onClick={() => onSelectProduct(entry.prod.producto_id)}
                className="bencho-press inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 rounded-[11px] border border-rule/90 bg-[#F7FBFE] py-1.5 pl-2 pr-3 text-left transition-colors duration-150 hover:border-cobalt/50 hover:bg-white"
              >
                <ProductSpecimen
                  productoId={entry.prod.producto_id}
                  size="xs"
                  fallbackIconId={entry.prod.icono_id}
                  accentColor={entry.accent}
                  className="shrink-0"
                />
                <span className="whitespace-nowrap text-[12.5px] font-medium text-ink">
                  {entry.shortLabel}
                </span>
                <span className="text-[11px] font-medium text-ink-muted tabular-nums">
                  {entry.plantCount > 0 ? `${entry.plantCount} pl.` : `${entry.provCount} pr.`}
                </span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => openSheet('productos')}
              className="bencho-press inline-flex min-h-[42px] shrink-0 cursor-pointer items-center rounded-[11px] border border-dashed border-cobalt/40 bg-white px-3.5 text-[12.5px] font-medium text-cobalt"
            >
              Ver los {productos.length}
            </button>
          </div>
        )}
      </div>

      {/* Hoja inferior deslizable estilo iOS con la guía completa (Productos | Provincias + Buscador) */}
      <AnimatePresence>
        {sheetOpen && (
          <div className="lg:hidden">
            <motion.div
              key="national-mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: RAIL_EASE }}
              onClick={() => setSheetOpen(false)}
              className="fixed inset-0 z-50 bg-[#0C1D33]/45 backdrop-blur-[2px]"
            />
            <motion.div
              key="national-mobile-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Guía de qué se produce y provincias en Argentina"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.3, ease: RAIL_EASE }}
              drag="y"
              dragControls={sheetDragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0.04, bottom: 0.65 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 75 || info.velocity.y > 320) {
                  setSheetOpen(false);
                }
              }}
              className="atlas-surface-panel fixed inset-x-0 bottom-0 z-50 flex h-[84dvh] max-h-[84dvh] flex-col overflow-hidden rounded-t-[26px] bg-white"
            >
              <div
                role="button"
                tabIndex={0}
                onPointerDown={(e) => sheetDragControls.start(e)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSheetOpen(false);
                  }
                }}
                aria-label="Deslizar hacia abajo para cerrar guía"
                className="flex shrink-0 touch-none select-none cursor-grab items-center justify-center border-b border-rule/60 bg-stone-bg/60 py-2.5 active:cursor-grabbing"
              >
                <span className="h-1.5 w-11 rounded-full bg-rule-strong/30" />
              </div>

              <div className="shrink-0 border-b border-ink/8 px-5 pb-3.5 pt-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-[21px] font-normal leading-tight tracking-[-0.018em] text-ink">
                      Qué se produce en Argentina
                    </h3>
                    <p className="mt-0.5 text-[12.5px] text-ink-muted tabular-nums">
                      {totalPlantas} plantas · {productos.length} productos · 24 jurisdicciones
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSheetOpen(false)}
                    aria-label="Cerrar guía del mapa"
                    className="bencho-press inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-stone-subtle hover:text-ink"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Buscador instantáneo */}
                <div className="relative mt-3">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cobalt/75" />
                  <input
                    type="search"
                    enterKeyHint="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar producto, empresa o provincia..."
                    aria-label="Buscar producto, empresa o provincia en el mapa"
                    className="w-full rounded-[12px] border border-rule bg-[#F7FBFE] py-2 pl-9 pr-9 text-[15px] text-ink placeholder:text-ink-muted focus:border-cobalt/50 focus:bg-white focus:outline-none"
                  />
                  {query !== '' && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Limpiar búsqueda"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-ink-muted hover:text-ink"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Pestañas glass: Productos | Provincias */}
                <div
                  role="tablist"
                  aria-label="Ver guía por productos o provincias"
                  className="atlas-glass-track mt-3 grid grid-cols-2 gap-1 rounded-[12px] p-1"
                >
                  {(
                    [
                      { id: 'productos', label: 'Productos', count: productos.length },
                      { id: 'provincias', label: 'Provincias', count: activeProvEntries.length },
                    ] as const
                  ).map((item) => {
                    const active = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setTab(item.id)}
                        className={`relative flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-[9px] px-2 text-[13px] font-medium transition-colors duration-150 tabular-nums ${
                          active ? 'text-ink' : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="mobile-national-guide-tab"
                            transition={TAB_SPRING}
                            className="absolute inset-0 rounded-[9px] bg-white shadow-[0_2px_8px_-3px_rgba(12,29,51,0.18),0_0_0_1px_rgba(12,29,51,0.06)]"
                          />
                        )}
                        <span className="relative z-10">{item.label}</span>
                        <span
                          className={`relative z-10 text-[11.5px] ${
                            active ? 'text-cobalt' : 'text-ink-muted/80'
                          }`}
                        >
                          {item.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="atlas-glass-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] pt-3.5">
                {matchedPlants.length > 0 && (
                  <div className="mb-4 space-y-1.5">
                    <p className="text-[12px] font-medium text-ink-muted">
                      Ir directo a una planta
                    </p>
                    {matchedPlants.map((m) => {
                      const accent = m.prod ? getCategoryAccent(m.prod.categoria) : '#0E6BA8';
                      return (
                        <button
                          key={m.planta.planta_id}
                          type="button"
                          onClick={() => {
                            setSheetOpen(false);
                            onSelectPlanta(m.planta);
                          }}
                          className="atlas-glass-card flex w-full cursor-pointer items-center gap-2.5 rounded-[13px] p-2.5 text-left"
                        >
                          <CompanyLogo
                            empresaId={m.planta.empresa_id}
                            empresaNombre={m.planta.empresaNombre}
                            size="sm"
                            accentColor={accent}
                            fallbackIconId={m.prod?.icono_id}
                            className="shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13.5px] font-semibold text-ink">
                              {m.companyShort}
                            </p>
                            <p className="truncate text-[12px] text-ink-muted">
                              {m.badge} · {m.provinciaNombre}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {tab === 'productos' ? (
                  filteredProducts.length > 0 ? (
                    <ul className="space-y-2">
                      {filteredProducts.map((entry) => {
                        const isActive = activeProductId === entry.prod.producto_id;
                        const subtitle =
                          entry.companies.length > 0
                            ? `${entry.companies.slice(0, 2).join(', ')}${entry.companies.length > 2 ? ` +${entry.companies.length - 2}` : ''}`
                            : entry.provNames.slice(0, 3).join(', ');
                        return (
                          <li key={entry.prod.producto_id}>
                            <button
                              type="button"
                              aria-pressed={isActive}
                              onClick={() => {
                                onSelectProduct(isActive ? null : entry.prod.producto_id);
                                setSheetOpen(false);
                              }}
                              className={`flex w-full cursor-pointer items-center gap-3 rounded-[14px] p-3 text-left ${
                                isActive
                                  ? 'atlas-glass-card-active border-l-2 border-l-cobalt'
                                  : 'atlas-glass-card'
                              }`}
                            >
                              <ProductSpecimen
                                productoId={entry.prod.producto_id}
                                size="sm"
                                fallbackIconId={entry.prod.icono_id}
                                accentColor={entry.accent}
                                className="shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-baseline justify-between gap-2">
                                  <span
                                    className={`truncate text-[14px] font-semibold ${
                                      isActive ? 'text-cobalt' : 'text-ink'
                                    }`}
                                  >
                                    {entry.shortLabel}
                                  </span>
                                  <span className="shrink-0 rounded-full bg-[#EBF5FD] px-2 py-0.5 text-[11px] font-medium text-cobalt tabular-nums">
                                    {entry.plantCount > 0
                                      ? `${entry.plantCount} ${entry.plantCount === 1 ? 'planta' : 'plantas'}`
                                      : `${entry.provCount} prov.`}
                                  </span>
                                </div>
                                {subtitle && (
                                  <p className="mt-0.5 truncate text-[12px] text-ink-muted">
                                    {subtitle}
                                  </p>
                                )}
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="py-8 text-center text-[13px] text-ink-muted">
                      Sin productos para “{query}”.
                    </p>
                  )
                ) : filteredProvinces.length > 0 ? (
                  <ul className="space-y-2">
                    {filteredProvinces.map(({ item, displayName, prods }) => (
                      <li key={item.provincia.provincia_id}>
                        <button
                          type="button"
                          onClick={() => {
                            setSheetOpen(false);
                            onSelectProvincia(item.provincia.provincia_id);
                          }}
                          className="atlas-glass-card flex w-full cursor-pointer items-center gap-3 rounded-[14px] p-3 text-left"
                        >
                          <ProvinceFlag
                            provinciaId={item.provincia.provincia_id}
                            size="md"
                            decorative
                            className="shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="truncate text-[14.5px] font-semibold text-ink">
                                {displayName}
                              </span>
                              <span className="shrink-0 rounded-full bg-ink/6 px-2 py-0.5 text-[11.5px] font-medium text-ink tabular-nums">
                                {item.plantas.length}{' '}
                                {item.plantas.length === 1 ? 'planta' : 'plantas'}
                              </span>
                            </div>
                            {prods.length > 0 && (
                              <p className="mt-0.5 truncate text-[12px] text-ink-muted">
                                {prods
                                  .slice(0, 3)
                                  .map((pr) => shortChainLabel(pr))
                                  .join(' · ')}
                                {prods.length > 3 ? ` +${prods.length - 3}` : ''}
                              </p>
                            )}
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="py-8 text-center text-[13px] text-ink-muted">
                    Sin provincias para ese filtro.
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
});
