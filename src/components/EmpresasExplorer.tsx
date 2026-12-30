import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { ChevronDown, ExternalLink, RefreshCw, Search, X } from './AtlasIcons';
import type {
  DolarSelector,
  Empresa,
  MercadoSnapshot,
  Producto,
} from '@/schemas';
import { computeValuationArsUsd, formatMarketCap } from '@/lib/marketValuation';
import type { B2BNetworkGraphData, EmpresaConPlantas } from '@/data';
import { useLiveMarket } from '@/lib/useLiveMarket';
import { getCategoryAccent } from '@/lib/categoryAccent';
import { shortChainLabel } from '@/lib/chainLabels';
import { buildProductPlantUrl } from '@/lib/productLinks';
import { B2BNetworkDiagram } from './B2BNetworkDiagram';
import { ChainFilterBar } from './ChainFilterBar';
import { CompanyLogo } from './CompanyLogo';
import { CompanyMarketCard } from './CompanyMarketCard';
import { ProductSpecimen } from './ProductSpecimen';

interface EmpresasExplorerProps {
  empresas: EmpresaConPlantas[];
  productos: Producto[];
  mercadoSnapshot: MercadoSnapshot;
  b2bGraph?: B2BNetworkGraphData;
}

type EmpresasView = 'red' | 'directorio';

const TAB_SPRING = { type: 'spring' as const, bounce: 0, duration: 0.28 };

const CAPITAL_LABEL: Record<Empresa['tipo_capital'], string> = {
  nacional: 'Nacional',
  extranjero: 'Extranjero',
  mixto: 'Mixto',
  estatal: 'Estatal',
  sin_datos: 'Sin datos',
};

const ROL_SOCIETARIO_LABEL: Record<Empresa['rol_societario'], string> = {
  operadora_industrial: 'Operadora industrial',
  logistica_puerto: 'Logística y ductos',
  energia_utilidades: 'Energía y utilidades',
  comercializadora: 'Comercialización',
  ingenieria_servicios: 'Ingeniería y montajes',
  vpu_rigi: 'Vehículo RIGI',
  holding: 'Holding',
  agrupamiento: 'Agrupamiento sectorial',
};

const DOLAR_SHORT: Record<DolarSelector, string> = {
  contadoconliqui: 'CCL',
  bolsa: 'MEP',
  oficial: 'Oficial',
};

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function EmpresasExplorer({
  empresas,
  productos,
  mercadoSnapshot,
  b2bGraph,
}: EmpresasExplorerProps) {
  const [view, setView] = useState<EmpresasView>(b2bGraph ? 'red' : 'directorio');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedCapital, setSelectedCapital] = useState<Empresa['tipo_capital'] | 'todos'>('todos');
  const [scopeFilter, setScopeFilter] = useState<'operadoras' | 'todas'>('operadoras');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(18);

  useEffect(() => {
    setVisibleCount(18);
  }, [scopeFilter, selectedProductId, selectedCapital, query]);

  // Sincronización limpia con #directorio, #red-b2b o ancla directa a una empresa (#ypf-sa)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncHash = () => {
      const h = window.location.hash.replace(/^#/, '');
      if (!h) return;
      if (h === 'red-b2b' && b2bGraph) {
        setView('red');
      } else if (h === 'directorio') {
        setView('directorio');
      } else if (empresas.some((e) => e.empresa.empresa_id === h)) {
        setView('directorio');
        setScopeFilter('todas');
        setExpandedId(h);
        setVisibleCount(empresas.length);
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [b2bGraph, empresas]);

  const {
    dolarCasa,
    setDolarCasa,
    tiposCambio,
    empresasMercado,
    isRefreshing,
    refreshNow,
  } = useLiveMarket(mercadoSnapshot);

  const liveMercadoById = useMemo(
    () => new Map(empresasMercado.map((m) => [m.empresa_id, m])),
    [empresasMercado]
  );

  const availableCapitals = useMemo(() => {
    const set = new Set(empresas.map((e) => e.empresa.tipo_capital));
    return (['nacional', 'mixto', 'extranjero', 'estatal'] as const).filter((c) => set.has(c));
  }, [empresas]);

  const operadorasCount = useMemo(
    () => empresas.filter((e) => e.plantas.length > 0).length,
    [empresas]
  );

  const indexedEmpresas = useMemo(
    () =>
      empresas.map((item) => ({
        item,
        productIds: new Set(item.productos.map((p) => p.producto_id)),
        haystack: normalizeText(
          [
            item.empresa.razon_social,
            item.empresa.cuit ?? '',
            item.empresa.rol_societario,
            ROL_SOCIETARIO_LABEL[item.empresa.rol_societario],
            item.empresaMatrizNombre ?? '',
            item.empresa.hechos_verificables,
            ...item.productos.map((p) => `${p.nombre} ${shortChainLabel(p)}`),
            ...item.plantas.map(
              (pl) =>
                `${pl.nombre} ${pl.localidad} ${pl.provincia.nombre} ${pl.departamento?.nombre ?? ''} ${pl.producto.nombre}`
            ),
          ].join(' ')
        ),
      })),
    [empresas]
  );

  const filtered = useMemo(() => {
    const q = normalizeText(query.trim());
    const out: EmpresaConPlantas[] = [];
    for (const entry of indexedEmpresas) {
      if (scopeFilter === 'operadoras' && entry.item.plantas.length === 0) continue;
      if (selectedProductId !== null && !entry.productIds.has(selectedProductId)) continue;
      if (selectedCapital !== 'todos' && entry.item.empresa.tipo_capital !== selectedCapital) {
        continue;
      }
      if (q && !entry.haystack.includes(q)) continue;
      out.push(entry.item);
    }
    return out;
  }, [indexedEmpresas, scopeFilter, selectedProductId, selectedCapital, query]);

  const totalPlantasFiltradas = useMemo(
    () => filtered.reduce((acc, item) => acc + item.plantas.length, 0),
    [filtered]
  );

  const hasFilters =
    scopeFilter !== 'operadoras' ||
    selectedProductId !== null ||
    selectedCapital !== 'todos' ||
    query.trim() !== '';

  const toggleExpand = useCallback((empresaId: string) => {
    setExpandedId((curr) => (curr === empresaId ? null : empresaId));
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-6">
        {/* Control segmentado principal estilo glass: Red interactiva protagonista | Directorio limpio */}
        {b2bGraph && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Vistas de empresas"
              className="atlas-glass-track grid w-full grid-cols-2 gap-1 rounded-[13px] p-1 sm:inline-flex sm:w-auto"
            >
              {(
                [
                  {
                    id: 'red',
                    label: 'Red interactiva B2B',
                    mobileLabel: 'Red B2B',
                    count: b2bGraph.nodes.length,
                  },
                  {
                    id: 'directorio',
                    label: 'Directorio de empresas',
                    mobileLabel: 'Directorio',
                    count: empresas.length,
                  },
                ] as const
              ).map((tab) => {
                const active = view === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setView(tab.id)}
                    className={`relative flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] px-3 py-2 text-[13px] font-medium transition-colors duration-150 tabular-nums sm:px-4 sm:text-[13.5px] ${
                      active ? 'text-ink' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="empresas-workspace-tab"
                        transition={TAB_SPRING}
                        className="absolute inset-0 rounded-[10px] bg-white shadow-[0_2px_10px_-3px_rgba(12,29,51,0.18),0_0_0_1px_rgba(12,29,51,0.06)]"
                      />
                    )}
                    <span className="relative z-10 sm:hidden">{tab.mobileLabel}</span>
                    <span className="relative z-10 hidden sm:inline">{tab.label}</span>
                    <span
                      className={`relative z-10 text-[11.5px] sm:text-[12px] ${
                        active ? 'text-cobalt' : 'text-ink-muted/80'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {view === 'red' && (
              <p className="text-[12.5px] text-ink-muted tabular-nums">
                {b2bGraph.edges.length} vínculos B2B · {b2bGraph.corporateEdges.length}{' '}
                participaciones societarias
              </p>
            )}
          </div>
        )}

        {/* VISTA 1: DIAGRAMA INTERACTIVO DE RELACIONES EMPRESARIAS B2B */}
        {view === 'red' && b2bGraph && (
          <section id="red-b2b" className="scroll-mt-24">
            <B2BNetworkDiagram graph={b2bGraph} />
          </section>
        )}

        {/* VISTA 2: DIRECTORIO LIMPIO CON DESPLIEGUE INLINE */}
        {view === 'directorio' && (
          <section id="directorio" className="scroll-mt-24 space-y-4">
            {/* Una sola barra glass de filtros + tipo de cambio compacto (sin 2 cajas apiladas) */}
            <div className="atlas-map-glass-pill space-y-3 rounded-[16px] p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative min-w-[220px] flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cobalt/75" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar empresa, planta, cadena, localidad o CUIT..."
                    aria-label="Buscar empresa, planta o localidad"
                    className="w-full rounded-[11px] border border-white/80 bg-white/75 py-2 pl-9 pr-9 text-[13.5px] text-ink shadow-[0_0_0_1px_rgba(12,29,51,0.07)] placeholder:text-ink-muted focus:border-cobalt/50 focus:bg-white focus:outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Limpiar búsqueda de empresas"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-ink-muted hover:text-ink"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <ChainFilterBar
                  compact
                  alignPopover="right"
                  productos={productos}
                  selectedProductId={selectedProductId}
                  onSelectProduct={setSelectedProductId}
                  layoutId="emp-chain-filter"
                  ariaLabel="Filtrar empresas por cadena productiva"
                />

                <div
                  role="group"
                  aria-label="Alcance de sociedades"
                  className="atlas-glass-track inline-flex rounded-[10px] p-0.5 text-[12px] tabular-nums"
                >
                  <button
                    type="button"
                    aria-pressed={scopeFilter === 'operadoras'}
                    onClick={() => setScopeFilter('operadoras')}
                    className={`cursor-pointer rounded-[8px] px-2.5 py-1 font-medium transition-colors duration-150 ${
                      scopeFilter === 'operadoras'
                        ? 'bg-white text-ink shadow-2xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    Con planta ({operadorasCount})
                  </button>
                  <button
                    type="button"
                    aria-pressed={scopeFilter === 'todas'}
                    onClick={() => setScopeFilter('todas')}
                    className={`cursor-pointer rounded-[8px] px-2.5 py-1 font-medium transition-colors duration-150 ${
                      scopeFilter === 'todas'
                        ? 'bg-white text-ink shadow-2xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    Todas ({empresas.length})
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/8 pt-2.5 text-[12px]">
                <div className="atlas-no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  <button
                    type="button"
                    onClick={() => setSelectedCapital('todos')}
                    className={`bencho-press shrink-0 cursor-pointer rounded-full px-2.5 py-1 font-medium transition-colors duration-150 ${
                      selectedCapital === 'todos'
                        ? 'bg-cobalt text-white shadow-2xs'
                        : 'border border-white/80 bg-white/70 text-ink-muted shadow-[0_0_0_1px_rgba(12,29,51,0.07)] hover:bg-white hover:text-ink'
                    }`}
                  >
                    Todo capital
                  </button>
                  {availableCapitals.map((cap) => {
                    const active = selectedCapital === cap;
                    return (
                      <button
                        key={cap}
                        type="button"
                        onClick={() => setSelectedCapital((curr) => (curr === cap ? 'todos' : cap))}
                        className={`bencho-press shrink-0 cursor-pointer rounded-full px-2.5 py-1 font-medium transition-colors duration-150 ${
                          active
                            ? 'bg-cobalt text-white shadow-2xs'
                            : 'border border-white/80 bg-white/70 text-ink-muted shadow-[0_0_0_1px_rgba(12,29,51,0.07)] hover:bg-white hover:text-ink'
                        }`}
                      >
                        {CAPITAL_LABEL[cap]}
                      </button>
                    );
                  })}

                  {hasFilters && (
                    <button
                      type="button"
                      onClick={() => {
                        setScopeFilter('operadoras');
                        setSelectedProductId(null);
                        setSelectedCapital('todos');
                        setQuery('');
                      }}
                      className="ml-1 shrink-0 cursor-pointer font-medium text-cobalt hover:underline"
                    >
                      Limpiar
                    </button>
                  )}
                </div>

                {/* Tipo de cambio discreto para cotizantes + contador */}
                <div className="flex flex-wrap items-center gap-2.5 text-ink-muted tabular-nums">
                  <div className="inline-flex items-center gap-1">
                    {(['contadoconliqui', 'bolsa', 'oficial'] as DolarSelector[]).map((casa) => {
                      const fx = tiposCambio.find((t) => t.casa === casa);
                      const active = dolarCasa === casa;
                      return (
                        <button
                          key={casa}
                          type="button"
                          onClick={() => setDolarCasa(casa)}
                          className={`cursor-pointer rounded-full px-2 py-0.5 text-[11.5px] font-medium transition-colors ${
                            active
                              ? 'bg-ink text-white'
                              : 'bg-white/70 text-ink-muted hover:text-ink'
                          }`}
                        >
                          {DOLAR_SHORT[casa]}
                          {fx ? ` $${Math.round(fx.venta).toLocaleString('es-AR')}` : ''}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => void refreshNow()}
                      disabled={isRefreshing}
                      title="Actualizar cotizaciones"
                      aria-label="Actualizar cotizaciones"
                      className="cursor-pointer rounded-full p-1 text-ink-muted transition-colors hover:bg-white hover:text-cobalt disabled:opacity-50"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                    </button>
                  </div>

                  <span className="hidden text-ink-muted/60 sm:inline">|</span>
                  <span>
                    <strong className="font-medium text-ink">{filtered.length}</strong> sociedades ·{' '}
                    <strong className="font-medium text-ink">{totalPlantasFiltradas}</strong> plantas
                  </span>
                </div>
              </div>
            </div>

            {/* Listado editorial escaneable con expansión inline bajo demanda */}
            {filtered.length > 0 ? (
              <div className="overflow-hidden rounded-[18px] border border-white/85 bg-white/88 shadow-[0_0_0_1px_rgba(12,29,51,0.07),0_16px_40px_-24px_rgba(12,29,51,0.16)]">
                <ul className="divide-y divide-rule/75">
                  {filtered.slice(0, visibleCount).map((item) => {
                    const { empresa, plantas, productos: empProds, provincias: empProvs } = item;
                    const primaryAccent = empProds[0]
                      ? getCategoryAccent(empProds[0].categoria)
                      : '#0E6BA8';
                    const isOpen = expandedId === empresa.empresa_id;
                    const liveMercado = liveMercadoById.get(empresa.empresa_id) ?? item.mercado;
                    const liveVal =
                      liveMercado && liveMercado.tipo_cotizacion !== 'no_cotiza'
                        ? computeValuationArsUsd(liveMercado, tiposCambio, dolarCasa)
                        : null;
                    const provSummary =
                      empProvs.length > 0
                        ? `${empProvs
                            .slice(0, 2)
                            .map((p) => (p.provincia_id === '02' ? 'CABA' : p.nombre))
                            .join(', ')}${empProvs.length > 2 ? ` +${empProvs.length - 2}` : ''}`
                        : ROL_SOCIETARIO_LABEL[empresa.rol_societario];

                    return (
                      <li key={empresa.empresa_id} id={empresa.empresa_id} className="scroll-mt-24">
                        <div
                          onClick={() => toggleExpand(empresa.empresa_id)}
                          className={`grid cursor-pointer items-center gap-3 px-4 py-3.5 transition-colors duration-150 sm:px-5 lg:grid-cols-12 ${
                            isOpen ? 'bg-[#EFF6FD]/75' : 'hover:bg-[#F7FBFF]'
                          }`}
                        >
                          {/* Identidad de empresa */}
                          <div className="flex min-w-0 items-center gap-3 lg:col-span-5">
                            <CompanyLogo
                              empresaId={empresa.empresa_id}
                              empresaNombre={empresa.razon_social}
                              size="md"
                              accentColor={primaryAccent}
                              fallbackIconId={empProds[0]?.icono_id}
                              className="shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <a
                                href={`/empresas/${empresa.empresa_id}`}
                                onClick={(e) => e.stopPropagation()}
                                className="block truncate text-[15px] font-medium leading-snug text-ink transition-colors hover:text-cobalt hover:underline"
                              >
                                {empresa.razon_social}
                              </a>
                              <p className="mt-0.5 truncate text-[12.5px] text-ink-muted">
                                {CAPITAL_LABEL[empresa.tipo_capital]} · {provSummary}
                              </p>
                            </div>
                          </div>

                          {/* Cadenas y plantas */}
                          <div className="min-w-0 lg:col-span-4">
                            {empProds.length > 0 ? (
                              <p className="truncate text-[13.5px] text-ink/90">
                                {empProds
                                  .slice(0, 2)
                                  .map((p) => shortChainLabel(p))
                                  .join(', ')}
                                {empProds.length > 2 ? ` +${empProds.length - 2}` : ''}
                              </p>
                            ) : (
                              <p className="truncate text-[13px] text-ink-muted">
                                {ROL_SOCIETARIO_LABEL[empresa.rol_societario]}
                              </p>
                            )}
                            <p className="mt-0.5 text-[12px] text-ink-muted tabular-nums">
                              {plantas.length > 0
                                ? `${plantas.length} ${plantas.length === 1 ? 'planta' : 'plantas'}`
                                : 'Sin planta fabril'}
                              {item.vinculosB2BCount > 0
                                ? ` · ${item.vinculosB2BCount} ${item.vinculosB2BCount === 1 ? 'vínculo B2B' : 'vínculos B2B'}`
                                : ''}
                            </p>
                          </div>

                          {/* Valuación si cotiza + acciones limpias */}
                          <div className="flex items-center justify-between gap-3 lg:col-span-3 lg:justify-end">
                            <div className="text-left tabular-nums lg:text-right">
                              {liveVal && liveMercado ? (
                                <>
                                  <p className="text-[13px] font-medium text-cobalt">
                                    {formatMarketCap(liveVal.marketCapUsd, 'USD')}
                                  </p>
                                  <p className="text-[11px] text-ink-muted">
                                    {liveMercado.bolsa} · {liveMercado.ticker}
                                  </p>
                                </>
                              ) : (
                                <span className="text-[12px] text-ink-muted/80">
                                  No cotiza
                                </span>
                              )}
                            </div>

                            <div className="flex shrink-0 items-center gap-2.5">
                              <a
                                href={`/empresas/${empresa.empresa_id}`}
                                onClick={(e) => e.stopPropagation()}
                                className="text-[13px] font-medium text-cobalt hover:underline"
                              >
                                Ficha
                              </a>
                              <button
                                type="button"
                                aria-expanded={isOpen}
                                aria-label={
                                  isOpen
                                    ? `Ocultar detalle de ${empresa.razon_social}`
                                    : `Ver detalle de ${empresa.razon_social}`
                                }
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleExpand(empresa.empresa_id);
                                }}
                                className="cursor-pointer rounded-full p-1 text-ink-muted transition-colors hover:bg-white hover:text-ink"
                              >
                                <ChevronDown
                                  className={`h-4 w-4 transition-transform duration-200 ${
                                    isOpen ? 'rotate-180 text-cobalt' : ''
                                  }`}
                                />
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Detalle desplegable inline (solo al pedirlo el usuario) */}
                        {isOpen && (
                          <div className="border-t border-rule/70 bg-[#F6FAFE]/95 px-4 py-5 sm:px-6">
                            <div className="grid gap-6 lg:grid-cols-12">
                              <div className="space-y-4 lg:col-span-5">
                                <p className="text-[13.5px] leading-relaxed text-ink/90">
                                  {empresa.hechos_verificables}
                                </p>

                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-ink-muted tabular-nums">
                                  {empresa.cuit && <span>CUIT {empresa.cuit}</span>}
                                  {item.empresaMatrizNombre && (
                                    <a
                                      href={`/empresas/${empresa.empresa_matriz_id}`}
                                      className="font-medium text-cobalt hover:underline"
                                    >
                                      Vinculada a {item.empresaMatrizNombre}
                                      {empresa.participacion_matriz_pct !== null
                                        ? ` (${empresa.participacion_matriz_pct.toLocaleString('es-AR')}%)`
                                        : ''}
                                    </a>
                                  )}
                                  {item.sociedadesVinculadasCount > 0 && (
                                    <span>
                                      {item.sociedadesVinculadasCount} sociedades vinculadas
                                    </span>
                                  )}
                                </div>

                                {liveMercado && liveMercado.tipo_cotizacion !== 'no_cotiza' && (
                                  <CompanyMarketCard
                                    mercado={liveMercado}
                                    tiposCambio={tiposCambio}
                                    dolarCasa={dolarCasa}
                                  />
                                )}

                                <div className="flex flex-wrap items-center gap-4 pt-1 text-[12.5px]">
                                  <a
                                    href={`/empresas/${empresa.empresa_id}`}
                                    className="bencho-press rounded-lg bg-cobalt px-3.5 py-1.5 font-medium text-white transition-colors hover:bg-[#0B5688]"
                                  >
                                    Abrir ficha completa
                                  </a>
                                  {empresa.sitio_web_oficial && (
                                    <a
                                      href={empresa.sitio_web_oficial}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 font-medium text-ink-muted hover:text-cobalt hover:underline"
                                    >
                                      <span>Sitio oficial</span>
                                      <ExternalLink className="h-3.5 w-3.5" />
                                    </a>
                                  )}
                                  <a
                                    href={empresa.procedencia.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-ink-muted hover:text-cobalt hover:underline"
                                  >
                                    <span>Fuente ({empresa.procedencia.anio})</span>
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                </div>
                              </div>

                              <div className="lg:col-span-7">
                                {plantas.length > 0 ? (
                                  <ul className="space-y-2.5">
                                    {plantas.map((pl) => {
                                      const accent = getCategoryAccent(pl.producto.categoria);
                                      const mapHref = pl.departamento
                                        ? `/?provincia=${pl.provincia.provincia_id}&departamento=${pl.departamento.departamento_id}#mapa`
                                        : `/?provincia=${pl.provincia.provincia_id}#mapa`;
                                      const processHref = buildProductPlantUrl({
                                        planta_id: pl.planta_id,
                                        producto_id: pl.producto.producto_id,
                                        empresa_id: empresa.empresa_id,
                                        nombre: pl.nombre,
                                        localidad: pl.localidad,
                                      });

                                      return (
                                        <li
                                          key={pl.planta_id}
                                          className="atlas-glass-card rounded-[13px] p-3.5"
                                        >
                                          <div className="flex flex-wrap items-start justify-between gap-2">
                                            <div className="min-w-0">
                                              <p className="text-[14px] font-medium text-ink">
                                                {pl.nombre}
                                              </p>
                                              <p className="mt-0.5 text-[12px] text-ink-muted">
                                                {pl.localidad}
                                                {pl.departamento
                                                  ? `, ${pl.departamento.nombre}`
                                                  : ''}
                                                , {pl.provincia.nombre}
                                              </p>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-3 text-[12.5px]">
                                              <a
                                                href={mapHref}
                                                className="font-medium text-ink-muted hover:text-cobalt hover:underline"
                                              >
                                                Mapa
                                              </a>
                                              <a
                                                href={processHref}
                                                className="font-medium text-cobalt hover:underline"
                                              >
                                                Proceso
                                              </a>
                                            </div>
                                          </div>

                                          <div
                                            className="atlas-product-highlight mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-[10px] px-2.5 py-1.5"
                                            style={{ ['--prod-accent' as string]: accent }}
                                          >
                                            <div className="flex min-w-0 items-center gap-2">
                                              <ProductSpecimen
                                                productoId={pl.producto.producto_id}
                                                size="xs"
                                                decorative
                                                accentColor={accent}
                                                fallbackIconId={pl.producto.icono_id}
                                              />
                                              <span className="truncate text-[13.5px] font-semibold text-ink">
                                                {pl.producto.nombre}
                                              </span>
                                            </div>
                                            {pl.capacidad.estado === 'dato' && (
                                              <span className="text-[12px] font-medium text-ink-muted tabular-nums">
                                                {pl.capacidad.valor.toLocaleString('es-AR')}{' '}
                                                {pl.capacidad.unidad}
                                              </span>
                                            )}
                                          </div>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                ) : (
                                  <div className="atlas-glass-card rounded-[13px] p-4 text-[13px] text-ink-muted">
                                    Sociedad de {ROL_SOCIETARIO_LABEL[empresa.rol_societario].toLowerCase()}{' '}
                                    con{' '}
                                    <strong className="font-medium text-ink tabular-nums">
                                      {item.vinculosB2BCount}
                                    </strong>{' '}
                                    {item.vinculosB2BCount === 1
                                      ? 'vínculo B2B verificado'
                                      : 'vínculos B2B verificados'}
                                    .
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>

                {visibleCount < filtered.length && (
                  <div className="flex flex-wrap items-center justify-center gap-3 border-t border-rule/75 bg-[#F4F9FD]/85 px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + 24)}
                      className="bencho-press cursor-pointer rounded-full bg-cobalt px-4 py-1.5 text-[13px] font-medium text-white shadow-2xs transition-colors hover:bg-[#0B5688] tabular-nums"
                    >
                      Mostrar más ({filtered.length - visibleCount} restantes)
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisibleCount(filtered.length)}
                      className="bencho-press cursor-pointer rounded-full border border-rule bg-white px-4 py-1.5 text-[12.5px] font-medium text-ink-muted transition-colors hover:border-cobalt hover:text-cobalt tabular-nums"
                    >
                      Ver todas ({filtered.length})
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-[18px] border border-white/85 bg-white/85 px-6 py-12 text-center shadow-[0_0_0_1px_rgba(12,29,51,0.07)]">
                <p className="text-[15.5px] font-medium text-ink">
                  No encontramos empresas con esos filtros.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setScopeFilter('todas');
                    setSelectedProductId(null);
                    setSelectedCapital('todos');
                    setQuery('');
                  }}
                  className="mt-4 cursor-pointer rounded-full bg-cobalt px-4 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-[#0B5688]"
                >
                  Ver todas las sociedades ({empresas.length})
                </button>
              </div>
            )}
          </section>
        )}
      </div>
    </MotionConfig>
  );
}
