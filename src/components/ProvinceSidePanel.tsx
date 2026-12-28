import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ChevronRight, Crosshair, Search, X } from './AtlasIcons';
import type { CoberturaDatos, Departamento, Planta, Producto } from '@/schemas';
import type { GeoManifest, MapaDepartamentoResumen, MapaProvinciaResumen } from '@/data';
import { shortCompanyLabel } from '@/lib/b2bGraphLayout';
import { shortChainLabel } from '@/lib/chainLabels';
import { getPlantLocalActivity } from '@/lib/plantActivity';
import { buildProductPlantUrl, buildProductRouteUrl } from '@/lib/productLinks';
import { CompanyLogo } from './CompanyLogo';
import { ProductSpecimen } from './ProductSpecimen';
import { ProvinceFlag } from './ProvinceFlag';

interface ProvinceSidePanelProps {
  selected: MapaProvinciaResumen | null;
  selectedDepartamento: MapaDepartamentoResumen | null;
  selectedPlantaId?: string | null;
  activeProductId?: string | null;
  activeProductName?: string | null;
  onClearProductFilter?: () => void;
  allProvincias: MapaProvinciaResumen[];
  onSelectProvincia: (provinciaId: string | null) => void;
  onSelectDepartamento: (departamentoId: string | null) => void;
  onSelectPlantaId?: (plantaId: string | null, departamentoId?: string | null) => void;
  onZoomToSelected?: () => void;
  onZoomToDepartamento?: () => void;
  esEjemplo: boolean;
  geoManifest: GeoManifest;
  categoryAccent: (categoria: Producto['categoria']) => string;
  compactMobileTabs?: boolean;
  /** Cuando true el contenedor padre provee la lamina flotante tipo glass */
  glassSurface?: boolean;
  onCloseDrawer?: () => void;
}

const PANEL_EASE = [0.23, 1, 0.32, 1] as const;
const TAB_SPRING = { type: 'spring' as const, bounce: 0, duration: 0.28 };

const COBERTURA_META: Record<
  CoberturaDatos,
  { label: string; dotClass: string; fallback: string }
> = {
  completa: {
    label: 'Cobertura completa',
    dotClass: 'bg-emerald-react',
    fallback: 'Datos productivos, procesos y comercio exterior verificados con fuente oficial.',
  },
  parcial: {
    label: 'Cobertura parcial',
    dotClass: 'bg-cobalt',
    fallback: 'Hay cadenas relevadas; restan incorporar series oficiales o desagregación.',
  },
  baja: {
    label: 'Cobertura baja',
    dotClass: 'bg-ochre-metal',
    fallback: 'Cadenas previstas en el plan inicial, pendientes de verificación oficial.',
  },
  sin_datos: {
    label: 'Sin datos cargados',
    dotClass: 'bg-ink-muted',
    fallback: 'Todavía no hay cadenas químicas relevadas para esta jurisdicción.',
  },
};

const ROL_LABEL: Record<string, string> = {
  extraccion: 'Extracción',
  procesamiento: 'Procesamiento',
  refinacion: 'Refinación',
  sintesis: 'Síntesis química',
  logistica_export: 'Logística y exportación',
};

const TIPO_ZONA_META: Record<
  Departamento['tipo_zona'],
  { label: string; color: string }
> = {
  polo_industrial: { label: 'Polo industrial', color: '#0E6BA8' },
  minero: { label: 'Zona minera', color: '#0B7A53' },
  agro: { label: 'Núcleo agroindustrial', color: '#C86A11' },
  energetico: { label: 'Zona energética', color: '#D93025' },
  mixto: { label: 'Zona mixta', color: '#111214' },
};

const REGION_ORDER = ['Todas', 'Pampeana', 'Centro', 'NOA', 'NEA', 'Cuyo', 'Patagonia'] as const;

type PanelTab = 'plantas' | 'productos' | 'territorio';

function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function shortProvinceDisplayName(nombre: string, provinciaId: string): string {
  if (provinciaId === '94') return 'Tierra del Fuego';
  if (provinciaId === '02') return 'CABA';
  return nombre;
}

type PlantaItem = Planta & { empresaNombre: string | null };

function collectUniqueOperators(plantas: PlantaItem[]) {
  const seen = new Set<string>();
  const out: Array<{ empresaId: string; nombre: string; shortName: string }> = [];
  for (const pl of plantas) {
    if (seen.has(pl.empresa_id)) continue;
    seen.add(pl.empresa_id);
    const rawName = pl.empresaNombre ?? pl.empresa_id;
    out.push({
      empresaId: pl.empresa_id,
      nombre: rawName,
      shortName: shortCompanyLabel(rawName),
    });
  }
  return out;
}

interface InlinePlantRowProps {
  pl: PlantaItem;
  producto?: Producto;
  accentColor: string;
  isExpanded: boolean;
  canToggle: boolean;
  fallbackProcesoId?: string;
  onToggle: () => void;
}

function InlinePlantRow({
  pl,
  producto,
  accentColor,
  isExpanded,
  canToggle,
  fallbackProcesoId,
  onToggle,
}: InlinePlantRowProps) {
  const activity = getPlantLocalActivity(pl, producto);
  const processHref = buildProductPlantUrl(pl, {
    procesoId: activity.preferredProcesoId ?? fallbackProcesoId,
  });
  const companyLabel = pl.empresaNombre
    ? shortCompanyLabel(pl.empresaNombre)
    : 'Operador registrado';
  const capacityText =
    pl.capacidad.estado === 'dato'
      ? `${pl.capacidad.valor.toLocaleString('es-AR')} ${pl.capacidad.unidad}`
      : null;

  return (
    <div
      onClick={canToggle ? onToggle : undefined}
      className={`rounded-[15px] ${canToggle ? 'cursor-pointer' : ''} ${
        isExpanded
          ? 'atlas-glass-card-active border-l-2 border-l-cobalt p-3.5'
          : 'atlas-glass-card p-3'
      }`}
    >
      {/* Fila 1: Empresa (logo + nombre) y localidad */}
      <div className="flex items-center gap-2.5">
        <CompanyLogo
          empresaId={pl.empresa_id}
          empresaNombre={pl.empresaNombre}
          size="md"
          accentColor={accentColor}
          fallbackIconId={producto?.icono_id}
          className="shrink-0"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="truncate text-[14.5px] font-semibold leading-tight text-ink">
              {companyLabel}
            </p>
            <span className="shrink-0 text-[12px] text-ink-muted">{pl.localidad}</span>
          </div>
          <p className="mt-0.5 truncate text-[12px] leading-snug text-ink-muted">{pl.nombre}</p>
        </div>
      </div>

      {/* Fila 2 (Protagonista): Qué produce la planta, con muestra real y leve glass (sin puntos) */}
      <div
        className="atlas-product-highlight mt-2.5 flex items-center justify-between gap-2.5 rounded-[11px] px-2.5 py-2"
        style={{ ['--prod-accent' as string]: accentColor }}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <ProductSpecimen
            productoId={pl.producto_id}
            size="xs"
            decorative
            accentColor={accentColor}
            fallbackIconId={producto?.icono_id}
            className="shrink-0"
          />
          <p className="truncate text-[14.5px] font-semibold leading-tight tracking-[-0.012em] text-ink">
            {activity.badge}
          </p>
        </div>
        {!isExpanded && (
          <a
            href={processHref}
            onClick={(e) => e.stopPropagation()}
            className="shrink-0 rounded-md px-1.5 py-0.5 text-[12px] font-medium text-cobalt transition-colors duration-150 hover:bg-white/75 hover:underline"
          >
            Abrir ficha
          </a>
        )}
      </div>

      {/* Capacidad resumida cuando está colapsada */}
      {!isExpanded && capacityText && (
        <p className="mt-2 px-0.5 text-[12px] text-ink-muted tabular-nums">
          Capacidad: <span className="font-medium text-ink/90">{capacityText}</span>
        </p>
      )}

      {/* Detalle expandido inline */}
      {isExpanded && (
        <>
          <p className="mt-2.5 text-[12.5px] leading-relaxed text-ink/90">{activity.summary}</p>
          {capacityText && (
            <p className="mt-2 text-[12px] text-ink-muted tabular-nums">
              Capacidad instalada:{' '}
              <span className="font-medium text-ink">{capacityText}</span>
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <a
              href={processHref}
              onClick={(e) => e.stopPropagation()}
              className="bencho-press inline-flex items-center rounded-lg bg-cobalt px-3 py-1.5 text-[12.5px] font-medium text-white shadow-2xs transition-colors duration-150 hover:bg-[#0B5688]"
            >
              {activity.hasExact3D ? 'Abrir ficha, 3D y PFD' : 'Abrir ficha y PFD'}
            </a>
            <a
              href={`/empresas/${pl.empresa_id}`}
              onClick={(e) => e.stopPropagation()}
              className="text-[12.5px] font-medium text-ink-muted transition-colors duration-150 hover:text-cobalt hover:underline"
            >
              Ficha de empresa
            </a>
          </div>
        </>
      )}
    </div>
  );
}

interface ProductSummaryCardProps {
  prod: Producto;
  accent: string;
  plantas: PlantaItem[];
  rolLabel?: string;
  rutas: Array<{ procesoId: string; etiquetaCorta: string }>;
  onFilterPlantsByProduct?: (productoId: string) => void;
}

function ProductSummaryCard({
  prod,
  accent,
  plantas,
  rolLabel,
  rutas,
  onFilterPlantsByProduct,
}: ProductSummaryCardProps) {
  const [routesExpanded, setRoutesExpanded] = useState(false);
  const singlePlanta = plantas.length === 1 ? plantas[0] : null;
  const firstRuta = rutas[0]?.procesoId;
  const targetHref = singlePlanta
    ? buildProductPlantUrl(singlePlanta, { procesoId: firstRuta })
    : buildProductRouteUrl(prod.producto_id, { procesoId: firstRuta });

  const operators = useMemo(() => collectUniqueOperators(plantas), [plantas]);
  const visibleRoutes = routesExpanded ? rutas : rutas.slice(0, 3);
  const hiddenRoutesCount = Math.max(0, rutas.length - visibleRoutes.length);

  return (
    <div className="atlas-glass-card rounded-[14px] p-3.5">
      <div className="flex items-start gap-3">
        <ProductSpecimen
          productoId={prod.producto_id}
          size="md"
          fallbackIconId={prod.icono_id}
          accentColor={accent}
          className="mt-0.5 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[14.5px] font-medium leading-snug text-ink">{prod.nombre}</h3>
            {plantas.length > 0 && onFilterPlantsByProduct && (
              <button
                type="button"
                onClick={() => onFilterPlantsByProduct(prod.producto_id)}
                className="bencho-press shrink-0 cursor-pointer rounded-full border border-cobalt/25 bg-[#EBF5FD]/90 px-2 py-0.5 text-[11px] font-medium text-cobalt tabular-nums transition-colors duration-150 hover:bg-cobalt hover:text-white"
              >
                {plantas.length} {plantas.length === 1 ? 'planta' : 'plantas'}
              </button>
            )}
          </div>

          {rolLabel && (
            <p className="mt-0.5 text-[12px] text-ink-muted">
              {rolLabel}
              {rutas.length === 1 ? ` · ${rutas[0]!.etiquetaCorta}` : ''}
            </p>
          )}
          {!rolLabel && rutas.length === 1 && (
            <p className="mt-0.5 line-clamp-2 text-[12px] text-ink-muted">
              {rutas[0]!.etiquetaCorta}
            </p>
          )}

          {/* Empresas operadoras reales de este producto en el territorio */}
          {operators.length > 0 && (
            <div className="mt-2.5 flex items-center gap-2">
              <div className="flex shrink-0 items-center gap-1">
                {operators.slice(0, 3).map((op) => (
                  <CompanyLogo
                    key={op.empresaId}
                    empresaId={op.empresaId}
                    empresaNombre={op.nombre}
                    size="xs"
                    accentColor={accent}
                    fallbackIconId={prod.icono_id}
                  />
                ))}
              </div>
              <p className="truncate text-[12px] text-ink-muted">
                {operators
                  .slice(0, 3)
                  .map((o) => o.shortName)
                  .join(', ')}
                {operators.length > 3 ? ` +${operators.length - 3}` : ''}
              </p>
            </div>
          )}

          {/* Rutas compactas clicables cuando la cadena tiene múltiples procesos químicos */}
          {rutas.length > 1 && prod.estado_mvp === 'validado' && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {visibleRoutes.map((ruta) => (
                <a
                  key={ruta.procesoId}
                  href={buildProductRouteUrl(prod.producto_id, {
                    procesoId: ruta.procesoId,
                    plantaId: singlePlanta?.planta_id,
                  })}
                  className="max-w-full truncate rounded-md border border-ink/10 bg-white/85 px-2 py-0.5 text-[11.5px] text-ink-muted transition-colors duration-150 hover:border-cobalt/40 hover:text-cobalt"
                >
                  {ruta.etiquetaCorta}
                </a>
              ))}
              {hiddenRoutesCount > 0 && (
                <button
                  type="button"
                  onClick={() => setRoutesExpanded(true)}
                  className="cursor-pointer rounded-md border border-dashed border-ink/20 px-2 py-0.5 text-[11.5px] font-medium text-cobalt hover:border-cobalt"
                >
                  +{hiddenRoutesCount} procesos
                </button>
              )}
            </div>
          )}

          {prod.estado_mvp === 'validado' && (
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <a
                href={targetHref}
                className="text-[12.5px] font-medium text-cobalt hover:underline"
              >
                {rutas.length > 1
                  ? `Explorar ${rutas.length} procesos y PFDs`
                  : 'Abrir ficha y PFD'}
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface SegmentedGlassTabsProps {
  tabs: ReadonlyArray<{ id: PanelTab; label: string; count?: number }>;
  activeTab: PanelTab;
  onChange: (tab: PanelTab) => void;
  ariaLabel: string;
  layoutPrefix: string;
}

function SegmentedGlassTabs({
  tabs,
  activeTab,
  onChange,
  ariaLabel,
  layoutPrefix,
}: SegmentedGlassTabsProps) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="atlas-glass-track grid grid-cols-3 gap-1 rounded-[12px] p-1"
    >
      {tabs.map((tab) => {
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={`relative flex cursor-pointer items-center justify-center gap-1 rounded-[9px] px-2 py-1.5 text-[12px] font-medium transition-colors duration-150 tabular-nums ${
              active ? 'text-ink' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {active && (
              <motion.span
                layoutId={`${layoutPrefix}-active-tab`}
                transition={TAB_SPRING}
                className="absolute inset-0 rounded-[9px] bg-white shadow-[0_2px_8px_-3px_rgba(12,29,51,0.18),0_0_0_1px_rgba(12,29,51,0.06)]"
              />
            )}
            <span className="relative z-10 truncate">{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`relative z-10 text-[11px] ${
                  active ? 'text-cobalt' : 'text-ink-muted/80'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export const ProvinceSidePanel = memo(function ProvinceSidePanel({
  selected,
  selectedDepartamento,
  selectedPlantaId = null,
  activeProductId = null,
  activeProductName = null,
  onClearProductFilter,
  allProvincias,
  onSelectProvincia,
  onSelectDepartamento,
  onSelectPlantaId,
  onZoomToSelected,
  onZoomToDepartamento,
  esEjemplo,
  geoManifest,
  categoryAccent,
  compactMobileTabs = false,
  glassSurface = false,
  onCloseDrawer,
}: ProvinceSidePanelProps) {
  const [query, setQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('Todas');
  const [activeTab, setActiveTab] = useState<PanelTab>('plantas');
  const [plantQuery, setPlantQuery] = useState('');
  const [localProductFilter, setLocalProductFilter] = useState<string | null>(null);
  const deptScrollRef = useRef<HTMLDivElement | null>(null);
  const provScrollRef = useRef<HTMLDivElement | null>(null);

  const selectedProvId = selected?.provincia.provincia_id ?? null;
  const selectedDeptId = selectedDepartamento?.departamento.departamento_id ?? null;

  useEffect(() => {
    setPlantQuery('');
    setLocalProductFilter(null);
    if (selectedDepartamento) {
      setActiveTab(selectedDepartamento.plantas.length > 0 ? 'plantas' : 'productos');
    } else if (selected) {
      setActiveTab(selected.plantas.length > 0 ? 'plantas' : 'productos');
    }
    deptScrollRef.current?.scrollTo({ top: 0 });
    provScrollRef.current?.scrollTo({ top: 0 });
  }, [selectedProvId, selectedDeptId, selected, selectedDepartamento]);

  // Al seleccionar una planta en el mapa, enfocar de inmediato la pestaña Plantas sin ocultar la elegida
  useEffect(() => {
    if (!selectedPlantaId) return;
    setActiveTab('plantas');
    setPlantQuery('');
    setLocalProductFilter(null);
    const container = selectedDeptId ? deptScrollRef.current : provScrollRef.current;
    if (container) {
      requestAnimationFrame(() => {
        const el = container.querySelector<HTMLElement>(`[data-plant-id="${selectedPlantaId}"]`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
          container.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }
  }, [selectedPlantaId, selectedDeptId]);

  const { activas, sinDatosCount, totalDeptosConfiables, regionCounts } = useMemo(() => {
    const activeList = allProvincias.filter((p) => p.dominante !== null);
    let sinDatos = 0;
    let totalDeptos = 0;
    const counts = new Map<string, number>();
    for (const p of allProvincias) {
      if (p.provincia.cobertura_datos === 'sin_datos') sinDatos++;
      totalDeptos += p.departamentosConfiables.length;
      if (p.dominante !== null) {
        counts.set(p.provincia.region, (counts.get(p.provincia.region) ?? 0) + 1);
      }
    }
    return {
      activas: activeList,
      sinDatosCount: sinDatos,
      totalDeptosConfiables: totalDeptos,
      regionCounts: counts,
    };
  }, [allProvincias]);

  const indexedActivas = useMemo(
    () =>
      activas.map((item) => {
        const allProds = item.dominante ? [item.dominante, ...item.secundarios] : [];
        return {
          item,
          allProds,
          haystack: normalizeSearchText(
            [
              item.provincia.nombre,
              shortProvinceDisplayName(item.provincia.nombre, item.provincia.provincia_id),
              item.provincia.region,
              item.provincia.iso_3166_2,
              ...allProds.map((p) => `${p.nombre} ${shortChainLabel(p)} ${p.categoria}`),
              ...item.departamentosConfiables.map((d) => `${d.nombre} ${d.departamento_id}`),
              ...item.plantas.map((pl) => `${pl.nombre} ${pl.localidad} ${pl.empresaNombre ?? ''}`),
            ].join(' ')
          ),
        };
      }),
    [activas]
  );

  const filteredActivas = useMemo(() => {
    const q = normalizeSearchText(query.trim());
    return indexedActivas.filter(({ item, allProds, haystack }) => {
      if (activeProductId) {
        const matchesChain =
          allProds.some((p) => p.producto_id === activeProductId) ||
          item.plantas.some((pl) => pl.producto_id === activeProductId);
        if (!matchesChain) return false;
      }
      if (selectedRegion !== 'Todas' && item.provincia.region !== selectedRegion) return false;
      if (q && !haystack.includes(q)) return false;
      return true;
    });
  }, [indexedActivas, activeProductId, query, selectedRegion]);

  // Datos enriquecidos para la vista provincial (productos, filtros de plantas, partidos con logos)
  const provAllProds = useMemo(() => {
    if (!selected?.dominante) return [];
    return [selected.dominante, ...selected.secundarios];
  }, [selected]);

  const provProdById = useMemo(
    () => new Map(provAllProds.map((p) => [p.producto_id, p])),
    [provAllProds]
  );

  const provPlantFilterChips = useMemo(() => {
    if (!selected || selected.plantas.length < 4) return [];
    const counts = new Map<string, number>();
    for (const pl of selected.plantas) {
      counts.set(pl.producto_id, (counts.get(pl.producto_id) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([productoId, count]) => {
        const prod = provProdById.get(productoId);
        return {
          productoId,
          label: prod ? shortChainLabel(prod) : productoId,
          accent: prod ? categoryAccent(prod.categoria) : '#0E6BA8',
          count,
        };
      })
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'es'));
  }, [selected, provProdById, categoryAccent]);

  const effectiveProvProductFilter = localProductFilter ?? activeProductId;

  const filteredProvPlantas = useMemo(() => {
    if (!selected) return [];
    const q = normalizeSearchText(plantQuery.trim());
    return selected.plantas.filter((pl) => {
      if (effectiveProvProductFilter && pl.producto_id !== effectiveProvProductFilter) {
        return false;
      }
      if (!q) return true;
      const prod = provProdById.get(pl.producto_id);
      const activity = getPlantLocalActivity(pl, prod);
      const hay = normalizeSearchText(
        [
          pl.nombre,
          pl.empresaNombre ?? '',
          pl.empresaNombre ? shortCompanyLabel(pl.empresaNombre) : '',
          pl.localidad,
          activity.badge,
          prod ? `${prod.nombre} ${shortChainLabel(prod)}` : '',
        ].join(' ')
      );
      return hay.includes(q);
    });
  }, [selected, effectiveProvProductFilter, plantQuery, provProdById]);

  // Partidos enriquecidos: ordenados por cantidad de plantas, con productos y logos reales
  const enrichedDepartamentos = useMemo(() => {
    if (!selected) return [];
    return selected.departamentosConfiables
      .map((dept) => {
        const deptPlantas = selected.plantas.filter(
          (pl) => pl.departamento_id === dept.departamento_id
        );
        const operators = collectUniqueOperators(deptPlantas);
        const prodLabels: string[] = [];
        const seenProd = new Set<string>();
        for (const pl of deptPlantas) {
          if (seenProd.has(pl.producto_id)) continue;
          seenProd.add(pl.producto_id);
          const pr = provProdById.get(pl.producto_id);
          prodLabels.push(pr ? shortChainLabel(pr) : pl.producto_id);
        }
        return {
          dept,
          plantas: deptPlantas,
          operators,
          prodLabels,
        };
      })
      .sort(
        (a, b) =>
          b.plantas.length - a.plantas.length ||
          a.dept.nombre.localeCompare(b.dept.nombre, 'es')
      );
  }, [selected, provProdById]);

  const deptProdById = useMemo(
    () =>
      new Map(
        (selectedDepartamento?.productos ?? []).map((p) => [p.producto_id, p])
      ),
    [selectedDepartamento]
  );

  const filteredDeptPlantas = useMemo(() => {
    if (!selectedDepartamento) return [];
    const q = normalizeSearchText(plantQuery.trim());
    return selectedDepartamento.plantas.filter((pl) => {
      if (effectiveProvProductFilter && pl.producto_id !== effectiveProvProductFilter) {
        return false;
      }
      if (!q) return true;
      const prod = deptProdById.get(pl.producto_id);
      const activity = getPlantLocalActivity(pl, prod);
      const hay = normalizeSearchText(
        [
          pl.nombre,
          pl.empresaNombre ?? '',
          pl.empresaNombre ? shortCompanyLabel(pl.empresaNombre) : '',
          pl.localidad,
          activity.badge,
          prod ? `${prod.nombre} ${shortChainLabel(prod)}` : '',
        ].join(' ')
      );
      return hay.includes(q);
    });
  }, [selectedDepartamento, effectiveProvProductFilter, plantQuery, deptProdById]);

  const handleJumpToPlantsForProduct = (productoId: string) => {
    setLocalProductFilter(productoId);
    setPlantQuery('');
    setActiveTab('plantas');
    const container = selectedDeptId ? deptScrollRef.current : provScrollRef.current;
    container?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <aside
      aria-label="Ficha de jurisdicción o departamento seleccionado"
      className={`flex h-full min-h-0 flex-col ${glassSurface ? 'bg-transparent' : 'bg-stone-surface'}`}
    >
      <AnimatePresence initial={false} mode="wait">
        {selectedDepartamento ? (
          <motion.div
            key={`dept-${selectedDepartamento.departamento.departamento_id}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.14, ease: PANEL_EASE }}
            className={`flex h-full min-h-0 flex-col ${compactMobileTabs ? '' : 'max-h-[620px] lg:max-h-none'}`}
          >
            <div className="shrink-0 border-b border-ink/8 px-5 pb-3.5 pt-3.5 sm:px-5">
              {/* Breadcrumb de retorno limpio */}
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectDepartamento(null)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/75 px-2.5 py-1 text-[12px] font-medium text-ink transition-colors duration-150 hover:bg-white hover:text-cobalt"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>{selectedDepartamento.provincia.nombre}</span>
                </button>

                <div className="flex items-center gap-1">
                  {onZoomToDepartamento && (
                    <button
                      type="button"
                      onClick={onZoomToDepartamento}
                      title="Acercar a este departamento"
                      aria-label="Acercar a este departamento"
                      className="bencho-press inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors duration-150 hover:bg-white/80 hover:text-cobalt sm:h-8 sm:w-8"
                    >
                      <Crosshair className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => (onCloseDrawer ? onCloseDrawer() : onSelectProvincia(null))}
                    aria-label={onCloseDrawer ? 'Cerrar ficha' : 'Volver al resumen nacional'}
                    className="bencho-press inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors duration-150 hover:bg-cobalt hover:text-white sm:h-8 sm:w-8"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Cabecera departamental orientada al instante */}
              <div className="flex items-start gap-2.5">
                <ProvinceFlag
                  provinciaId={selectedDepartamento.provincia.provincia_id}
                  size="md"
                  decorative
                  className="mt-1 shrink-0"
                />
                <div className="min-w-0">
                  <h2 className="font-display text-[22px] font-normal leading-[1.12] tracking-[-0.02em] text-ink">
                    {selectedDepartamento.departamento.nombre}
                  </h2>
                  <p className="mt-1 text-[12.5px] text-ink-muted tabular-nums">
                    {selectedDepartamento.plantas.length}{' '}
                    {selectedDepartamento.plantas.length === 1 ? 'planta' : 'plantas'} ·{' '}
                    {selectedDepartamento.productos.length}{' '}
                    {selectedDepartamento.productos.length === 1 ? 'producto' : 'productos'} ·{' '}
                    {TIPO_ZONA_META[selectedDepartamento.departamento.tipo_zona]?.label ??
                      selectedDepartamento.departamento.tipo_zona}
                  </p>
                </div>
              </div>

              {/* Pestañas unificadas (desktop + móvil) */}
              <div className="mt-3.5">
                <SegmentedGlassTabs
                  layoutPrefix="dept-panel"
                  ariaLabel="Secciones de la ficha departamental"
                  activeTab={activeTab}
                  onChange={setActiveTab}
                  tabs={[
                    {
                      id: 'plantas',
                      label: 'Plantas',
                      count: selectedDepartamento.plantas.length,
                    },
                    {
                      id: 'productos',
                      label: 'Qué produce',
                      count: selectedDepartamento.productos.length,
                    },
                    {
                      id: 'territorio',
                      label: 'Detalle',
                    },
                  ]}
                />
              </div>
            </div>

            <div
              ref={deptScrollRef}
              className="atlas-glass-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] pt-4"
            >
              {activeTab === 'plantas' && (
                <div className="space-y-3">
                  {effectiveProvProductFilter && (
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-cobalt/25 bg-[#EBF5FD]/85 px-3 py-1.5 text-[12px] text-cobalt">
                      <span className="truncate font-medium">
                        Mostrando:{' '}
                        {(() => {
                          const p = deptProdById.get(effectiveProvProductFilter);
                          return p
                            ? shortChainLabel(p)
                            : activeProductName ?? effectiveProvProductFilter;
                        })()}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setLocalProductFilter(null);
                          if (!localProductFilter && onClearProductFilter) onClearProductFilter();
                        }}
                        className="shrink-0 cursor-pointer font-semibold hover:underline"
                      >
                        Ver todas
                      </button>
                    </div>
                  )}

                  {filteredDeptPlantas.length > 0 ? (
                    <ul className="space-y-2.5">
                      {filteredDeptPlantas.map((pl) => {
                        const isPlSelected =
                          filteredDeptPlantas.length === 1 || selectedPlantaId === pl.planta_id;
                        const prodPl = deptProdById.get(pl.producto_id);
                        const plAccent = prodPl ? categoryAccent(prodPl.categoria) : '#0E6BA8';
                        const firstRuta =
                          selectedDepartamento.rutasPorProducto?.[pl.producto_id]?.[0]?.procesoId;
                        return (
                          <li key={pl.planta_id} data-plant-id={pl.planta_id}>
                            <InlinePlantRow
                              pl={pl}
                              producto={prodPl}
                              accentColor={plAccent}
                              isExpanded={isPlSelected}
                              canToggle={filteredDeptPlantas.length > 1}
                              fallbackProcesoId={firstRuta}
                              onToggle={() =>
                                onSelectPlantaId?.(
                                  selectedPlantaId === pl.planta_id ? null : pl.planta_id,
                                  pl.departamento_id
                                )
                              }
                            />
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="py-6 text-center text-[13px] text-ink-muted">
                      No hay plantas registradas con este filtro en{' '}
                      {selectedDepartamento.departamento.nombre}.
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'productos' && (
                <ul className="space-y-2.5">
                  {selectedDepartamento.productos.map((prod) => {
                    const accent = categoryAccent(prod.categoria);
                    const deptPlantasForProd = selectedDepartamento.plantas.filter(
                      (pl) => pl.producto_id === prod.producto_id
                    );
                    const rutas = selectedDepartamento.rutasPorProducto?.[prod.producto_id] ?? [];
                    return (
                      <li key={prod.producto_id}>
                        <ProductSummaryCard
                          prod={prod}
                          accent={accent}
                          plantas={deptPlantasForProd}
                          rutas={rutas}
                          onFilterPlantsByProduct={handleJumpToPlantsForProduct}
                        />
                      </li>
                    );
                  })}
                </ul>
              )}

              {activeTab === 'territorio' && (() => {
                const cov = COBERTURA_META[selectedDepartamento.departamento.cobertura_datos];
                return (
                  <div className="space-y-3">
                    <div className="atlas-glass-card rounded-[14px] p-4">
                      <p className="text-[13px] font-medium text-ink">{cov.label}</p>
                      <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
                        {selectedDepartamento.departamento.nota_cobertura ?? cov.fallback}
                      </p>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="shrink-0 border-t border-ink/8 px-5 py-2.5 text-[11.5px] text-ink-muted tabular-nums">
              Límites departamentales oficiales · IGN (
              {geoManifest.departamentos_oficial?.fecha_descarga ?? geoManifest.fecha_descarga})
            </div>
          </motion.div>
        ) : selected ? (
          <motion.div
            key={selected.provincia.provincia_id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.14, ease: PANEL_EASE }}
            className={`flex h-full min-h-0 flex-col ${compactMobileTabs ? '' : 'max-h-[620px] lg:max-h-none'}`}
          >
            <div className="shrink-0 border-b border-ink/8 px-5 pb-3.5 pt-4">
              {/* Cabecera limpia con bandera + orientación instantánea */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <ProvinceFlag
                    provinciaId={selected.provincia.provincia_id}
                    size="lg"
                    className="mt-0.5 shrink-0"
                  />
                  <div className="min-w-0">
                    <h2 className="font-display text-[22px] font-normal leading-[1.12] tracking-[-0.02em] text-ink">
                      {selected.provincia.nombre}
                    </h2>
                    <p className="mt-1 text-[12.5px] text-ink-muted tabular-nums">
                      {selected.plantas.length}{' '}
                      {selected.plantas.length === 1 ? 'planta' : 'plantas'} ·{' '}
                      {provAllProds.length}{' '}
                      {provAllProds.length === 1 ? 'producto' : 'productos'} ·{' '}
                      {selected.departamentosConfiables.length}{' '}
                      {selected.departamentosConfiables.length === 1 ? 'partido' : 'partidos'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {onZoomToSelected && (
                    <button
                      type="button"
                      onClick={onZoomToSelected}
                      title="Acercar a esta provincia"
                      aria-label="Acercar a esta provincia"
                      className="bencho-press inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors duration-150 hover:bg-white/80 hover:text-cobalt sm:h-8 sm:w-8"
                    >
                      <Crosshair className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => (onCloseDrawer ? onCloseDrawer() : onSelectProvincia(null))}
                    aria-label={onCloseDrawer ? 'Cerrar ficha' : 'Volver al resumen nacional'}
                    className="bencho-press inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors duration-150 hover:bg-cobalt hover:text-white sm:h-8 sm:w-8"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Pestañas de navegación siempre visibles (Desktop + Móvil) */}
              <div className="mt-3.5">
                <SegmentedGlassTabs
                  layoutPrefix="prov-panel"
                  ariaLabel="Secciones de la ficha provincial"
                  activeTab={activeTab}
                  onChange={setActiveTab}
                  tabs={[
                    { id: 'plantas', label: 'Plantas', count: selected.plantas.length },
                    { id: 'productos', label: 'Qué produce', count: provAllProds.length },
                    {
                      id: 'territorio',
                      label: 'Partidos',
                      count: selected.departamentosConfiables.length,
                    },
                  ]}
                />
              </div>
            </div>

            <div
              ref={provScrollRef}
              className="atlas-glass-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] pt-4"
            >
              {/* TAB 1: PLANTAS Y EMPRESAS (Quién · Qué fabrica · Dónde) */}
              {activeTab === 'plantas' && (
                <div className="space-y-3">
                  {/* Filtro instantáneo cuando la provincia tiene 4 o más fábricas */}
                  {selected.plantas.length >= 4 && (
                    <div className="space-y-2">
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cobalt/75" />
                        <input
                          type="search"
                          value={plantQuery}
                          onChange={(e) => setPlantQuery(e.target.value)}
                          placeholder="Buscar empresa, producto o ciudad..."
                          aria-label="Buscar empresa, producto o ciudad en esta provincia"
                          className="w-full rounded-[11px] border border-white/80 bg-white/60 py-1.5 pl-8 pr-8 text-[12.5px] text-ink shadow-[0_0_0_1px_rgba(12,29,51,0.07),inset_0_1px_0_rgba(255,255,255,0.9)] placeholder:text-ink-muted focus:border-cobalt/50 focus:bg-white/90 focus:outline-none"
                        />
                        {plantQuery !== '' && (
                          <button
                            type="button"
                            onClick={() => setPlantQuery('')}
                            aria-label="Limpiar búsqueda de plantas"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer p-0.5 text-ink-muted hover:text-ink"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      {provPlantFilterChips.length > 1 && (
                        <div className="atlas-no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              setLocalProductFilter(null);
                              if (!localProductFilter && activeProductId && onClearProductFilter) {
                                onClearProductFilter();
                              }
                            }}
                            className={`bencho-press shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11.5px] font-medium tabular-nums transition-colors duration-150 ${
                              !effectiveProvProductFilter
                                ? 'bg-cobalt text-white shadow-2xs'
                                : 'border border-white/80 bg-white/60 text-ink-muted shadow-[0_0_0_1px_rgba(12,29,51,0.07)] hover:bg-white/90 hover:text-ink'
                            }`}
                          >
                            Todas ({selected.plantas.length})
                          </button>
                          {provPlantFilterChips.map((chip) => {
                            const active = effectiveProvProductFilter === chip.productoId;
                            return (
                              <button
                                key={chip.productoId}
                                type="button"
                                onClick={() =>
                                  setLocalProductFilter(active ? null : chip.productoId)
                                }
                                className={`bencho-press inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium tabular-nums transition-colors duration-150 ${
                                  active
                                    ? 'bg-cobalt text-white shadow-2xs'
                                    : 'border border-white/80 bg-white/60 text-ink-muted shadow-[0_0_0_1px_rgba(12,29,51,0.07)] hover:bg-white/90 hover:text-ink'
                                }`}
                              >
                                <span>{chip.label}</span>
                                <span className={active ? 'text-white/80' : 'text-ink-muted/75'}>
                                  {chip.count}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Aviso de filtro activo en provincias chicas (< 4 plantas) */}
                  {selected.plantas.length < 4 && effectiveProvProductFilter && (
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-cobalt/25 bg-[#EBF5FD]/85 px-3 py-1.5 text-[12px] text-cobalt">
                      <span className="truncate font-medium">
                        Filtro:{' '}
                        {(() => {
                          const p = provProdById.get(effectiveProvProductFilter);
                          return p
                            ? shortChainLabel(p)
                            : activeProductName ?? effectiveProvProductFilter;
                        })()}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setLocalProductFilter(null);
                          if (!localProductFilter && onClearProductFilter) onClearProductFilter();
                        }}
                        className="shrink-0 cursor-pointer font-semibold hover:underline"
                      >
                        Ver todas
                      </button>
                    </div>
                  )}

                  {filteredProvPlantas.length > 0 ? (
                    <ul className="space-y-2.5">
                      {filteredProvPlantas.map((pl) => {
                        const isPlSelected =
                          filteredProvPlantas.length === 1 || selectedPlantaId === pl.planta_id;
                        const prodPl = provProdById.get(pl.producto_id);
                        const plAccent = prodPl ? categoryAccent(prodPl.categoria) : '#0E6BA8';
                        const firstRuta =
                          selected.rutasPorProducto?.[pl.producto_id]?.[0]?.procesoId;
                        return (
                          <li key={pl.planta_id} data-plant-id={pl.planta_id}>
                            <InlinePlantRow
                              pl={pl}
                              producto={prodPl}
                              accentColor={plAccent}
                              isExpanded={isPlSelected}
                              canToggle={true}
                              fallbackProcesoId={firstRuta}
                              onToggle={() =>
                                onSelectPlantaId?.(pl.planta_id, pl.departamento_id)
                              }
                            />
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <div className="atlas-glass-card rounded-[14px] p-5 text-center">
                      <p className="text-[13px] font-medium text-ink">
                        {selected.plantas.length === 0
                          ? 'Esta jurisdicción no registra plantas puntuales cargadas todavía.'
                          : 'No hay plantas que coincidan con ese filtro.'}
                      </p>
                      {(plantQuery || effectiveProvProductFilter) && (
                        <button
                          type="button"
                          onClick={() => {
                            setPlantQuery('');
                            setLocalProductFilter(null);
                            if (onClearProductFilter) onClearProductFilter();
                          }}
                          className="mt-2.5 cursor-pointer rounded-lg bg-cobalt px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#0B5688]"
                        >
                          Mostrar todas las plantas
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: QUÉ PRODUCE (Productos claros + empresas operadoras + procesos compactos) */}
              {activeTab === 'productos' && (
                <div>
                  {provAllProds.length > 0 ? (
                    <ul className="space-y-2.5">
                      {provAllProds.map((prod, index) => {
                        const rel = selected.relaciones.find(
                          (r) => r.producto_id === prod.producto_id
                        );
                        const accent = categoryAccent(prod.categoria);
                        const isDom = index === 0;
                        const provPlantasForProd = selected.plantas.filter(
                          (pl) => pl.producto_id === prod.producto_id
                        );
                        const rutas = selected.rutasPorProducto?.[prod.producto_id] ?? [];

                        return (
                          <li key={prod.producto_id}>
                            <ProductSummaryCard
                              prod={prod}
                              accent={isDom ? accent : '#0E6BA8'}
                              plantas={provPlantasForProd}
                              rolLabel={
                                rel ? ROL_LABEL[rel.rol_en_cadena] ?? rel.rol_en_cadena : undefined
                              }
                              rutas={rutas}
                              onFilterPlantsByProduct={handleJumpToPlantsForProduct}
                            />
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="py-6 text-center text-[13.5px] text-ink-muted">
                      Esta provincia todavía no tiene cadenas industriales cargadas.
                    </p>
                  )}
                </div>
              )}

              {/* TAB 3: PARTIDOS Y DEPARTAMENTOS (Con qué producen y logos reales) */}
              {activeTab === 'territorio' && (
                <div className="space-y-3">
                  {enrichedDepartamentos.length > 0 ? (
                    <ul className="space-y-2">
                      {enrichedDepartamentos.map(({ dept, plantas, operators, prodLabels }) => {
                        const zm = TIPO_ZONA_META[dept.tipo_zona];
                        const shownProds = prodLabels.slice(0, 3);
                        const extraProds = prodLabels.length - shownProds.length;
                        return (
                          <li key={dept.departamento_id}>
                            <button
                              type="button"
                              onClick={() => onSelectDepartamento(dept.departamento_id)}
                              className="atlas-glass-card group flex w-full cursor-pointer items-center justify-between gap-3 rounded-[13px] px-3.5 py-2.5 text-left"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="truncate text-[14.5px] font-semibold text-ink group-hover:text-cobalt">
                                    {dept.nombre}
                                  </span>
                                  {plantas.length > 0 && (
                                    <span className="shrink-0 rounded-full bg-white/75 px-2 py-0.5 text-[11px] font-medium text-ink shadow-[0_0_0_1px_rgba(12,29,51,0.07)] tabular-nums">
                                      {plantas.length}{' '}
                                      {plantas.length === 1 ? 'planta' : 'plantas'}
                                    </span>
                                  )}
                                </div>

                                <p className="mt-1 truncate text-[12px] text-ink-muted">
                                  {shownProds.length > 0
                                    ? `${shownProds.join(' · ')}${extraProds > 0 ? ` +${extraProds}` : ''}`
                                    : zm?.label ?? dept.tipo_zona}
                                </p>

                                {operators.length > 0 && (
                                  <div className="mt-2 flex items-center gap-2">
                                    <div className="flex shrink-0 items-center gap-1">
                                      {operators.slice(0, 4).map((op) => (
                                        <CompanyLogo
                                          key={op.empresaId}
                                          empresaId={op.empresaId}
                                          empresaNombre={op.nombre}
                                          size="xs"
                                        />
                                      ))}
                                    </div>
                                    <span className="truncate text-[11.5px] text-ink-muted">
                                      {operators
                                        .slice(0, 2)
                                        .map((o) => o.shortName)
                                        .join(', ')}
                                      {operators.length > 2 ? ` +${operators.length - 2}` : ''}
                                    </span>
                                  </div>
                                )}
                              </div>

                              <ChevronRight className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-cobalt" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="py-4 text-center text-[13px] text-ink-muted">
                      Sin partidos con plantas puntuales relevadas todavía.
                    </p>
                  )}

                  {/* Nota de cobertura provincial en lugar secundario (no bloquea la exploración) */}
                  {(() => {
                    const cov = COBERTURA_META[selected.provincia.cobertura_datos];
                    return (
                      <div className="atlas-glass-card rounded-[13px] p-3.5">
                        <div className="flex items-center justify-between gap-2 text-[12.5px]">
                          <span className="font-medium text-ink">{cov.label}</span>
                          <span className="text-[11.5px] text-ink-muted">
                            Región {selected.provincia.region} · {selected.provincia.iso_3166_2}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted">
                          {selected.provincia.nota_cobertura ?? cov.fallback}
                        </p>
                        {selected.provincia.cobertura_datos !== 'completa' && esEjemplo && (
                          <p className="mt-1 text-[11.5px] text-ink-muted">En relevamiento</p>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>

            <div className="shrink-0 border-t border-ink/8 px-5 py-2.5 text-[11.5px] text-ink-muted tabular-nums">
              Límites oficiales · IGN ({geoManifest.fecha_descarga})
            </div>
          </motion.div>
        ) : (
          /* Estado inicial del panel cuando se monta en modo standalone */
          <motion.div
            key="overview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: PANEL_EASE }}
            className="flex h-full max-h-[420px] min-h-0 flex-col lg:max-h-none"
          >
            <div className="shrink-0 space-y-3 border-b border-ink/8 px-5 py-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-[19px] font-normal leading-[1.15] tracking-[-0.02em] text-ink">
                    Explorá el territorio
                  </h2>
                  <p className="mt-1 text-[12.5px] text-ink-muted tabular-nums">
                    {activas.length === allProvincias.length
                      ? `${activas.length} jurisdicciones · ${totalDeptosConfiables} departamentos relevados`
                      : `${activas.length} de ${allProvincias.length} jurisdicciones · ${totalDeptosConfiables} departamentos relevados`}
                    {sinDatosCount > 0 ? ` · ${sinDatosCount} sin datos` : ''}
                  </p>
                </div>
                <a
                  href="/cobertura"
                  className="bencho-press inline-flex shrink-0 items-center rounded-md border border-rule bg-white px-2.5 py-1 text-[11.5px] font-medium text-ink-muted transition-colors duration-150 hover:border-cobalt/55 hover:text-cobalt"
                >
                  Cobertura
                </a>
              </div>

              {activeProductId && (
                <div className="flex items-center justify-between gap-2 rounded-md border border-cobalt/30 bg-[#EBF4FC] px-3 py-1.5 text-[12px] text-cobalt">
                  <span className="truncate font-medium">
                    Filtro: {activeProductName ?? activeProductId} ({filteredActivas.length}{' '}
                    {filteredActivas.length === 1 ? 'jurisdicción' : 'jurisdicciones'})
                  </span>
                  {onClearProductFilter && (
                    <button
                      type="button"
                      onClick={onClearProductFilter}
                      className="shrink-0 cursor-pointer font-semibold hover:underline"
                    >
                      Ver todas
                    </button>
                  )}
                </div>
              )}

              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cobalt/70" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar provincia, cadena, planta o empresa..."
                  aria-label="Buscar provincia, cadena, planta o empresa"
                  className="w-full rounded-lg border border-rule bg-stone-bg/80 py-1.5 pl-8 pr-8 text-[13px] text-ink placeholder:text-ink-muted focus:border-cobalt focus:bg-white focus:outline-none"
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

              <div
                role="tablist"
                aria-label="Filtrar jurisdicciones por región"
                className="flex flex-wrap items-center gap-1.5"
              >
                {REGION_ORDER.map((reg) => {
                  const count = reg === 'Todas' ? activas.length : (regionCounts.get(reg) ?? 0);
                  if (reg !== 'Todas' && count === 0) return null;
                  const active = selectedRegion === reg;
                  return (
                    <button
                      key={reg}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedRegion(reg)}
                      className={`cursor-pointer rounded-lg border px-2.5 py-0.5 text-[11.5px] font-medium transition-colors duration-150 tabular-nums ${
                        active
                          ? 'border-cobalt bg-cobalt text-white shadow-2xs'
                          : 'border-rule bg-stone-bg/80 text-ink-muted hover:border-cobalt/50 hover:text-cobalt'
                      }`}
                    >
                      {reg} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3">
              {filteredActivas.length > 0 ? (
                <ul className="space-y-2">
                  {filteredActivas.map(({ item, allProds }) => {
                    const displayName = shortProvinceDisplayName(
                      item.provincia.nombre,
                      item.provincia.provincia_id
                    );
                    const shownProds = allProds.slice(0, 3);
                    const extraCount = allProds.length - shownProds.length;

                    return (
                      <li key={item.provincia.provincia_id}>
                        <button
                          type="button"
                          onClick={() => onSelectProvincia(item.provincia.provincia_id)}
                          title={item.provincia.nombre}
                          className="atlas-glass-card group flex w-full cursor-pointer flex-col gap-2 rounded-[12px] p-2.5 text-left"
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <ProvinceFlag
                                provinciaId={item.provincia.provincia_id}
                                size="md"
                                decorative
                              />
                              <div className="min-w-0">
                                <p className="truncate text-[14px] font-medium leading-tight text-ink group-hover:text-cobalt">
                                  {displayName}
                                </p>
                                <p className="mt-0.5 text-[11.5px] text-ink-muted tabular-nums">
                                  {item.provincia.region} · {item.plantas.length}{' '}
                                  {item.plantas.length === 1 ? 'planta' : 'plantas'} ·{' '}
                                  {item.departamentosConfiables.length}{' '}
                                  {item.departamentosConfiables.length === 1 ? 'depto' : 'deptos'}
                                </p>
                              </div>
                            </div>
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-cobalt" />
                          </div>

                          <p className="truncate pl-[42px] text-[12px] text-ink-muted">
                            {shownProds.map((p) => shortChainLabel(p)).join(' · ')}
                            {extraCount > 0 ? ` · +${extraCount}` : ''}
                          </p>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="atlas-glass-card rounded-[13px] p-5 text-center">
                  <p className="text-[13.5px] font-medium text-ink">
                    No encontramos jurisdicciones para “{query}”
                  </p>
                  <p className="mt-1 text-[12px] text-ink-muted">
                    Probá con una provincia, cadena (litio, urea, soja), planta o empresa.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setSelectedRegion('Todas');
                    }}
                    className="mt-3 cursor-pointer rounded-lg border border-cobalt bg-cobalt px-3 py-1.5 text-[12px] font-medium text-white hover:opacity-95"
                  >
                    Restablecer filtros
                  </button>
                </div>
              )}
            </div>

            <div className="shrink-0 border-t border-ink/8 px-5 py-2.5 text-[11.5px] text-ink-muted">
              Mapa bicontinental según Ley 26.651 · {geoManifest.organismo}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
});
