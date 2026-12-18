import { memo, useCallback, useMemo, useState } from 'react';
import {
  motion,
  MotionConfig,
  useReducedMotion,
} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Globe,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from './AtlasIcons';
import {
  computeValuationArsUsd,
  formatMarketCap,
  type DolarSelector,
  type EmpresaMercado,
  type MercadoSnapshot,
  type TipoCambioRegistro,
  type VinculoB2B,
} from '@/schemas';
import type {
  EmpresaConPlantas,
  GrupoSocietarioResumen,
  RedIndustrialHomeData,
  VinculoB2BDetalle,
} from '@/data';
import { useLiveMarket } from '@/lib/useLiveMarket';
import { B2B_EDGE_META, shortCompanyLabel } from '@/lib/b2bGraphLayout';
import { CompanyLogo } from './CompanyLogo';
import { CompaniesMarketTicker } from './CompaniesMarketTicker';
import { InteractiveCardCarousel } from './InteractiveCardCarousel';

interface EconomicB2BShowcaseProps {
  empresas: EmpresaConPlantas[];
  mercadoSnapshot: MercadoSnapshot;
  redData: RedIndustrialHomeData;
}

type B2BFilter = 'todos' | 'energia' | 'insumos' | 'logistica' | 'servicios';

const SPRING_TAB = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
  mass: 0.85,
};

const SPRING_CARD = {
  type: 'spring' as const,
  stiffness: 350,
  damping: 30,
};

const DOLAR_OPTIONS: Array<{ casa: DolarSelector; label: string }> = [
  { casa: 'contadoconliqui', label: 'Dólar CCL' },
  { casa: 'bolsa', label: 'Dólar MEP' },
  { casa: 'oficial', label: 'Dólar Oficial' },
];

const VINCULO_SHORT_LABEL: Record<VinculoB2B['tipo_vinculo'], string> = {
  suministro_insumo: 'Insumo crítico',
  energia_electrica: 'Energía eléctrica',
  logistica_ducto: 'Ducto / transporte',
  logistica_puerto: 'Ferrocarril / puerto',
  ingenieria_montaje: 'Ingeniería y montaje',
  comercializacion_producto: 'Red comercial',
};

const B2B_FILTER_TABS: Array<{ id: B2BFilter; label: string }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'energia', label: 'Energía' },
  { id: 'insumos', label: 'Insumos y gas' },
  { id: 'logistica', label: 'Ductos y trenes' },
  { id: 'servicios', label: 'Ingeniería y red' },
];

function matchesB2BFilter(v: VinculoB2BDetalle, filter: B2BFilter): boolean {
  if (filter === 'todos') return true;
  if (filter === 'energia') return v.tipo_vinculo === 'energia_electrica';
  if (filter === 'insumos') return v.tipo_vinculo === 'suministro_insumo';
  if (filter === 'logistica') {
    return v.tipo_vinculo === 'logistica_ducto' || v.tipo_vinculo === 'logistica_puerto';
  }
  return (
    v.tipo_vinculo === 'ingenieria_montaje' || v.tipo_vinculo === 'comercializacion_producto'
  );
}

interface ListedCompanyCardProps {
  entry: EmpresaConPlantas;
  mercado: EmpresaMercado;
  tiposCambio: TipoCambioRegistro[];
  dolarCasa: DolarSelector;
}

const ListedCompanyCard = memo(function ListedCompanyCard({
  entry,
  mercado,
  tiposCambio,
  dolarCasa,
}: ListedCompanyCardProps) {
  const val = computeValuationArsUsd(mercado, tiposCambio, dolarCasa);
  const isGlobal = mercado.tipo_cotizacion === 'matriz_global';
  const varPct = mercado.variacion_dia_pct;
  const isPositive = (varPct ?? 0) >= 0;

  return (
    <a
      href={`/empresas/${entry.empresa.empresa_id}`}
      className="atlas-surface-interactive group relative flex h-[248px] flex-col justify-between overflow-hidden rounded-lg p-5"
    >
      <div>
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-3">
            <CompanyLogo
              empresaId={entry.empresa.empresa_id}
              empresaNombre={entry.empresa.razon_social}
              size="md"
              fallbackIconId={entry.productos[0]?.icono_id}
            />
            <div className="min-w-0">
              <p className="truncate font-display text-[15.5px] font-normal leading-tight text-ink group-hover:text-cobalt">
                {entry.empresa.razon_social}
              </p>
              <div className="mt-1 flex items-center gap-1.5 overflow-hidden text-[11.5px]">
                {mercado.bolsa && mercado.ticker && (
                  <span className="shrink-0 whitespace-nowrap rounded-md bg-stone-bg px-2 py-0.5 font-medium text-ink tabular-nums">
                    {mercado.bolsa} · {mercado.ticker}
                  </span>
                )}
                <span
                  className={`inline-flex items-center gap-1 truncate whitespace-nowrap rounded-full px-2 py-0.5 font-medium ${
                    isGlobal
                      ? 'bg-[#FDF0E9] text-ochre-metal'
                      : 'bg-[#EBF4FC] text-cobalt'
                  }`}
                >
                  {isGlobal && <Globe className="h-3 w-3 shrink-0" />}
                  <span className="truncate">{isGlobal ? 'Matriz global' : 'Local directa'}</span>
                </span>
              </div>
            </div>
          </div>

          {varPct !== null && (
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-medium tabular-nums ${
                isPositive
                  ? 'bg-[#E7F6F1] text-emerald-react'
                  : 'bg-[#FDECEC] text-signal-red'
              }`}
            >
              {isPositive ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              <span>
                {isPositive ? '+' : ''}
                {varPct.toLocaleString('es-AR', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
                %
              </span>
            </span>
          )}
        </div>

        {val && (
          <dl className="mt-4 grid grid-cols-2 gap-3 rounded-md border border-rule/75 bg-[#F6FAFE] p-3 tabular-nums">
            <div className="min-w-0">
              <dt className="truncate text-[11px] text-ink-muted">Market Cap USD</dt>
              <dd className="mt-0.5 truncate font-display text-[16px] font-normal text-ink">
                {formatMarketCap(val.marketCapUsd, 'USD')}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="truncate text-[11px] text-ink-muted">Market Cap ARS</dt>
              <dd className="mt-0.5 truncate font-display text-[16px] font-normal text-cobalt">
                {formatMarketCap(val.marketCapArs, 'ARS')}
              </dd>
            </div>
          </dl>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-rule/75 pt-3 text-[12px] text-ink-muted tabular-nums">
        <span className="truncate">
          {mercado.moneda_origen && mercado.ultimo_precio
            ? `${mercado.moneda_origen} ${mercado.ultimo_precio.toLocaleString('es-AR', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })} / acción`
            : entry.empresa.cuit
              ? `CUIT ${entry.empresa.cuit}`
              : 'Operación nacional'}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 font-medium text-cobalt transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:text-ochre-metal">
          <span>Ficha</span>
          <ArrowRight className="atlas-arrow-nudge h-3.5 w-3.5" />
        </span>
      </div>
    </a>
  );
});

const B2B_PAGE_SIZE = 6;

const B2BHomeCircuitStage = memo(function B2BHomeCircuitStage({
  item,
}: {
  item: VinculoB2BDetalle;
}) {
  const meta = B2B_EDGE_META[item.tipo_vinculo];
  const volumenText =
    item.volumen.estado === 'dato'
      ? `${item.volumen.valor.toLocaleString('es-AR')} ${item.volumen.unidad}`
      : null;

  const relacionLabel =
    item.relacion_societaria === 'controlada'
      ? 'Controlada'
      : item.relacion_societaria === 'vinculada_jv'
        ? 'Vinculada / JV'
        : 'Tercero verificable';

  return (
    <div className="overflow-hidden rounded-[6px] border border-rule bg-white">
      {/* Escenario arquitectónico punteado estilo Clerk / Vercel */}
      <div className="atlas-drafting-grid relative px-4 py-5 sm:px-5">
        <div
          key={item.vinculo_id}
          className="atlas-b2b-stage-enter grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_116px_minmax(0,1fr)]"
        >
          {/* Nodo proveedor */}
          <a
            href={`/empresas/${item.proveedor.empresa_id}`}
            className="atlas-b2b-node bencho-press group flex min-w-0 items-center gap-2.5 rounded-[6px] border border-rule bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(12,29,51,0.05),0_4px_12px_-6px_rgba(12,29,51,0.1)]"
          >
            <div className="shrink-0">
              <CompanyLogo
                empresaId={item.proveedor.empresa_id}
                empresaNombre={item.proveedor.razon_social}
                size="sm"
                eager
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium leading-tight text-ink transition-colors duration-150 group-hover:text-cobalt">
                {shortCompanyLabel(item.proveedor.razon_social)}
              </p>
              <p className="mt-0.5 truncate text-[11px] leading-tight text-ink-muted tabular-nums">
                {item.proveedor.cuit ? `CUIT ${item.proveedor.cuit}` : 'Proveedor verificado'}
              </p>
            </div>
          </a>

          {/* Conector SVG con pulso direccional sutil (GPU compositor, respeta reduced-motion) */}
          <div className="flex flex-col items-center justify-center">
            <span
              className="mb-1 text-[10.5px] font-medium tracking-[-0.005em]"
              style={{ color: meta.color }}
            >
              {VINCULO_SHORT_LABEL[item.tipo_vinculo]}
            </span>
            <svg
              viewBox="0 0 116 18"
              className="h-[18px] w-full max-w-[116px] overflow-visible"
              aria-hidden="true"
            >
              <line
                x1="4"
                y1="9"
                x2="108"
                y2="9"
                stroke={meta.color}
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <line
                x1="4"
                y1="9"
                x2="108"
                y2="9"
                stroke="#FFFFFF"
                strokeOpacity="0.82"
                strokeWidth="1.4"
                strokeLinecap="round"
                className="atlas-edge-flow"
              />
              <circle cx="4" cy="9" r="2.6" fill={meta.color} />
              <path
                d="M 103 5 L 111 9 L 103 13"
                fill="none"
                stroke={meta.color}
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Nodo cliente */}
          <a
            href={`/empresas/${item.cliente.empresa_id}`}
            className="atlas-b2b-node bencho-press group flex min-w-0 items-center gap-2.5 rounded-[6px] border border-rule bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(12,29,51,0.05),0_4px_12px_-6px_rgba(12,29,51,0.1)]"
          >
            <div className="shrink-0">
              <CompanyLogo
                empresaId={item.cliente.empresa_id}
                empresaNombre={item.cliente.razon_social}
                size="sm"
                eager
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium leading-tight text-ink transition-colors duration-150 group-hover:text-cobalt">
                {shortCompanyLabel(item.cliente.razon_social)}
              </p>
              <p className="mt-0.5 truncate text-[11px] leading-tight text-ink-muted tabular-nums">
                {item.plantaCliente?.localidad ??
                  (item.cliente.cuit ? `CUIT ${item.cliente.cuit}` : 'Operadora cliente')}
              </p>
            </div>
          </a>
        </div>
      </div>

      {/* Pie técnico compacto de 1 fila sin recuadros extra */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-rule/80 bg-white px-4 py-2.5 text-[12.5px]">
        <p className="min-w-0 flex-1 text-ink">
          <span className="font-medium">{item.insumo_o_servicio}</span>
          <span className="text-ink-muted">
            {' · '}
            {relacionLabel} · {item.procedencia.anio}
          </span>
        </p>
        {volumenText && (
          <span className="shrink-0 font-medium text-emerald-react tabular-nums">
            {volumenText}
          </span>
        )}
      </div>
    </div>
  );
});

export function EconomicB2BShowcase({
  empresas,
  mercadoSnapshot,
  redData,
}: EconomicB2BShowcaseProps) {
  const prefersReduced = useReducedMotion() ?? false;
  const [b2bFilter, setB2bFilter] = useState<B2BFilter>('todos');
  const [b2bPage, setB2bPage] = useState(0);
  const [activeVinculoId, setActiveVinculoId] = useState<string | null>(null);
  const [activeGrupoIdx, setActiveGrupoIdx] = useState(0);

  const {
    dolarCasa,
    setDolarCasa,
    tiposCambio,
    empresasMercado,
    mode,
    isRefreshing,
    refreshNow,
  } = useLiveMarket(mercadoSnapshot);

  const liveMercadoById = useMemo(
    () => new Map(empresasMercado.map((m) => [m.empresa_id, m])),
    [empresasMercado]
  );

  const listedEntries = useMemo(() => {
    const out: Array<{ entry: EmpresaConPlantas; mercado: EmpresaMercado }> = [];
    for (const entry of empresas) {
      const merc = liveMercadoById.get(entry.empresa.empresa_id) ?? entry.mercado;
      if (merc && merc.tipo_cotizacion !== 'no_cotiza') {
        out.push({ entry, mercado: merc });
      }
    }
    out.sort((a, b) => {
      const aDirect = a.mercado.tipo_cotizacion === 'directa_local' ? 0 : 1;
      const bDirect = b.mercado.tipo_cotizacion === 'directa_local' ? 0 : 1;
      if (aDirect !== bDirect) return aDirect - bDirect;
      const aCap = computeValuationArsUsd(a.mercado, tiposCambio, dolarCasa)?.marketCapUsd ?? 0;
      const bCap = computeValuationArsUsd(b.mercado, tiposCambio, dolarCasa)?.marketCapUsd ?? 0;
      return bCap - aCap;
    });
    return out;
  }, [empresas, liveMercadoById, tiposCambio, dolarCasa]);

  const filteredVinculos = useMemo(
    () => redData.vinculos.filter((v) => matchesB2BFilter(v, b2bFilter)),
    [redData.vinculos, b2bFilter]
  );

  const totalB2BPages = Math.max(1, Math.ceil(filteredVinculos.length / B2B_PAGE_SIZE));
  const safeB2BPage = Math.min(b2bPage, totalB2BPages - 1);
  const pagedVinculos = useMemo(
    () =>
      filteredVinculos.slice(
        safeB2BPage * B2B_PAGE_SIZE,
        safeB2BPage * B2B_PAGE_SIZE + B2B_PAGE_SIZE
      ),
    [filteredVinculos, safeB2BPage]
  );

  const activeVinculo = useMemo(() => {
    if (activeVinculoId) {
      const hit = filteredVinculos.find((v) => v.vinculo_id === activeVinculoId);
      if (hit) return hit;
    }
    return pagedVinculos[0] ?? filteredVinculos[0] ?? null;
  }, [activeVinculoId, filteredVinculos, pagedVinculos]);

  const handleSelectB2BFilter = useCallback((next: B2BFilter) => {
    setB2bFilter(next);
    setB2bPage(0);
    setActiveVinculoId(null);
  }, []);

  const grupos = redData.gruposMultiCuit;
  const stackedGrupos = useMemo(() => {
    if (grupos.length === 0) return [];
    const ordered: Array<{ grupo: GrupoSocietarioResumen; depth: number; index: number }> = [];
    const maxVisible = Math.min(4, grupos.length);
    for (let d = 0; d < maxVisible; d++) {
      const idx = (activeGrupoIdx + d) % grupos.length;
      ordered.push({ grupo: grupos[idx]!, depth: d, index: idx });
    }
    return ordered;
  }, [grupos, activeGrupoIdx]);

  const handleRotateGrupo = useCallback(() => {
    if (grupos.length <= 1) return;
    setActiveGrupoIdx((prev) => (prev + 1) % grupos.length);
  }, [grupos.length]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-7">
        {/* Cabecera + Selector de Dólar en vivo */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5">
          <div className="max-w-2xl">
            <h2 className="font-display text-[24px] font-normal leading-[1.15] tracking-[-0.022em] text-ink">
              Pulso económico, valuación bursátil y red societaria
            </h2>
            <p className="mt-2 text-[15px] font-normal text-ink-muted">
              Capitalización de mercado convertida al dólar financiero en vivo, CUITs verificados en
              BCRA y cruzamientos B2B entre holdings, ductos, energía y plantas industriales.
            </p>
          </div>

          <a
            href="/empresas"
            className="bencho-press inline-flex w-full items-center justify-center gap-2 rounded-sm bg-cobalt px-4 py-2.5 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-[#0B5688] sm:w-auto sm:py-2"
          >
            <span>Explorar las {redData.resumen.totalEmpresas} empresas y CUITs</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Barra de conversión Dólar vivo + 4 métricas de cruzamiento */}
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-3 rounded-lg border border-rule bg-white p-3.5 shadow-[0_14px_34px_-22px_rgba(12,29,51,0.14)] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 sm:px-5 sm:py-4 lg:col-span-7">
            <div className="w-full sm:w-auto">
              <div
                role="tablist"
                aria-label="Tipo de cambio para valuación"
                className="grid w-full grid-cols-3 rounded-sm border border-rule bg-stone-subtle p-1 text-[12px] sm:inline-flex sm:w-auto sm:text-[12.5px]"
              >
                {DOLAR_OPTIONS.map((opt) => {
                  const fx = tiposCambio.find((t) => t.casa === opt.casa);
                  const active = dolarCasa === opt.casa;
                  const shortLabel = opt.label.replace(/^Dólar\s+/, '');
                  return (
                    <button
                      key={opt.casa}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setDolarCasa(opt.casa)}
                      className={`relative cursor-pointer rounded-sm px-2 py-1.5 text-center font-medium transition-colors tabular-nums sm:rounded-full sm:px-3 sm:py-1 ${
                        active ? 'text-white' : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="home-dolar-tab"
                          transition={SPRING_TAB}
                          className="absolute inset-0 rounded-sm bg-cobalt shadow-xs"
                        />
                      )}
                      <span className="relative z-10 flex flex-col items-center leading-tight sm:inline sm:leading-normal">
                        <span className="sm:hidden">{shortLabel}</span>
                        <span className="hidden sm:inline">{opt.label}</span>
                        {fx && (
                          <span className="text-[11px] opacity-90 sm:text-[12.5px] sm:opacity-100">
                            <span className="hidden sm:inline"> · </span>$
                            {fx.venta.toLocaleString('es-AR', {
                              minimumFractionDigits: 1,
                              maximumFractionDigits: 1,
                            })}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid w-full grid-cols-2 items-center gap-2 text-[12px] text-ink-muted sm:flex sm:w-auto sm:gap-2.5">
              <span className="inline-flex items-center justify-center rounded-sm bg-[#E7F6F1] px-2.5 py-1.5 font-medium text-emerald-react tabular-nums sm:min-w-[148px] sm:px-3 sm:py-1">
                {mode === 'live_edge'
                  ? 'Bolsa y dólar en vivo'
                  : mode === 'live_dolarapi'
                    ? 'Dólar en vivo'
                    : 'Último cierre'}
              </span>
              <button
                type="button"
                onClick={() => void refreshNow()}
                disabled={isRefreshing}
                aria-label="Actualizar cotizaciones"
                className="bencho-press inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 rounded-sm border border-rule bg-stone-bg px-2.5 py-1.5 font-medium text-ink hover:border-cobalt hover:text-cobalt disabled:opacity-50 sm:min-w-[104px] sm:px-3 sm:py-1"
              >
                <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Actualizar</span>
              </button>
            </div>
          </div>

          <dl className="grid grid-cols-2 divide-y divide-rule border-y border-rule sm:grid-cols-4 sm:divide-x sm:divide-y-0 lg:col-span-5">
            <div className="px-3 py-2.5 tabular-nums">
              <dt className="text-[11.5px] text-ink-muted">CUITs BCRA</dt>
              <dd className="mt-0.5 whitespace-nowrap font-display text-[18px] font-normal text-ink xl:text-[19px]">
                {redData.resumen.cuitsBcraCount} / {redData.resumen.totalEmpresas}
              </dd>
            </div>
            <div className="px-3 py-2.5 tabular-nums">
              <dt className="text-[11.5px] text-ink-muted">Cotizantes</dt>
              <dd className="mt-0.5 whitespace-nowrap font-display text-[18px] font-normal text-cobalt xl:text-[19px]">
                {redData.resumen.cotizantesCount} empresas
              </dd>
            </div>
            <div className="px-3 py-2.5 tabular-nums">
              <dt className="text-[11.5px] text-ink-muted">Cruces B2B</dt>
              <dd className="mt-0.5 whitespace-nowrap font-display text-[18px] font-normal text-ochre-metal xl:text-[19px]">
                {redData.resumen.vinculosB2BCount} redes
              </dd>
            </div>
            <div className="px-3 py-2.5 tabular-nums">
              <dt className="text-[11.5px] text-ink-muted">Multi-CUIT</dt>
              <dd className="mt-0.5 whitespace-nowrap font-display text-[18px] font-normal text-emerald-react xl:text-[19px]">
                {redData.resumen.gruposMultiCuitCount} grupos
              </dd>
            </div>
          </dl>
        </div>

        {/* Cinta panorámica infinita (CSS marquee con pausa en hover, complemento estético no seleccionable) */}
        <CompaniesMarketTicker
          empresas={empresas}
          liveMercadoById={liveMercadoById}
          tiposCambio={tiposCambio}
          dolarCasa={dolarCasa}
        />

        {/* Sub-bloque A: Carrusel unificado de Líderes Bursátiles */}
        <div className="atlas-topo-bg overflow-hidden border-y border-rule py-5 sm:px-6 sm:py-6">
          <InteractiveCardCarousel
            ariaLabel="Valuación bursátil auditada"
            desktopCols={3}
            title={
              <div className="flex flex-wrap items-center gap-2 text-[13px]">
                <span className="font-medium text-ink">
                  Valuación bursátil auditada (BYMA, NYSE y B3)
                </span>
                <span className="hidden text-ink-muted sm:inline">
                  · Separando cotizantes locales de matrices globales consolidadas
                </span>
              </div>
            }
            slides={listedEntries.map(({ entry, mercado }) => (
              <ListedCompanyCard
                key={entry.empresa.empresa_id}
                entry={entry}
                mercado={mercado}
                tiposCambio={tiposCambio}
                dolarCasa={dolarCasa}
              />
            ))}
            slideKeys={listedEntries.map(({ entry }) => entry.empresa.empresa_id)}
            footerRight={
              <p className="text-[12px] text-ink-muted">
                Las empresas privadas sin oferta pública declaran estado no cotizante sin estimaciones.
              </p>
            }
          />
        </div>

        {/* Sub-bloque B: Split Red B2B Verificada (7 cols) + Mazo Card Swap Grupos Multi-CUIT (5 cols) */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Izquierda: Cruzamiento de suministros B2B (sin envoltorio de tarjeta redundante) */}
          <div className="min-w-0 border-t-2 border-ink pt-5 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-rule pb-4">
              <div>
                <h3 className="font-display text-[19px] font-normal tracking-[-0.015em] text-ink">
                  Cruzamiento de suministros y logística B2B
                </h3>
                <p className="mt-1 text-[13.5px] text-ink-muted">
                  Vínculos verificados únicamente desde balances CNV/SEC entre operadoras, energía,
                  ductos y ferrocarriles.
                </p>
              </div>
              <a
                href="/empresas#red-b2b"
                className="bencho-press inline-flex items-center gap-1.5 rounded-[4px] border border-rule bg-white px-3 py-1.5 text-[12.5px] font-medium text-cobalt transition-colors duration-150 hover:border-cobalt"
              >
                <span>Ver diagrama de red</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Filtros editoriales por subrayado (sin sopa de píldoras) */}
            <div
              className="atlas-no-scrollbar mt-3 flex items-center gap-4 overflow-x-auto border-b border-rule"
              role="tablist"
              aria-label="Filtrar vínculos B2B por categoría"
            >
              {B2B_FILTER_TABS.map((tab) => {
                const active = b2bFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectB2BFilter(tab.id)}
                    className={`relative -mb-px shrink-0 cursor-pointer border-b-2 pb-2.5 pt-1 text-[12.5px] font-medium transition-colors duration-150 ${
                      active
                        ? 'border-cobalt text-ink'
                        : 'border-transparent text-ink-muted hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Escenario interactivo del circuito seleccionado */}
            {activeVinculo && (
              <div className="mt-4">
                <B2BHomeCircuitStage item={activeVinculo} />
              </div>
            )}

            {/* Ledger editorial limpio de 6 filas por página (sin scrollbar interno) */}
            <div className="mt-3 overflow-hidden rounded-[6px] border border-rule bg-white">
              <ul className="divide-y divide-rule/75">
                {pagedVinculos.map((item) => {
                  const isActive = activeVinculo?.vinculo_id === item.vinculo_id;
                  const meta = B2B_EDGE_META[item.tipo_vinculo];
                  const volumenShort =
                    item.volumen.estado === 'dato'
                      ? `${item.volumen.valor.toLocaleString('es-AR')} ${item.volumen.unidad}`
                      : meta.shortLabel;

                  return (
                    <li key={item.vinculo_id}>
                      <button
                        type="button"
                        onClick={() => setActiveVinculoId(item.vinculo_id)}
                        className={`relative flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors duration-150 ${
                          isActive
                            ? 'bg-stone-tint text-ink'
                            : 'bg-white text-ink hover:bg-stone-tint/60'
                        }`}
                      >
                        {isActive && (
                          <span
                            className="absolute bottom-0 left-0 top-0 w-[2px] bg-cobalt"
                            aria-hidden="true"
                          />
                        )}
                        <div className="flex min-w-0 flex-1 items-center gap-2.5">
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: meta.color }}
                            aria-hidden="true"
                          />
                          <CompanyLogo
                            empresaId={item.proveedor.empresa_id}
                            empresaNombre={item.proveedor.razon_social}
                            size="xs"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[12.5px] font-medium text-ink">
                              {shortCompanyLabel(item.proveedor.razon_social)}
                              <span className="mx-1.5 text-ink-muted">→</span>
                              {shortCompanyLabel(item.cliente.razon_social)}
                            </p>
                            <p className="truncate text-[11.5px] text-ink-muted">
                              {item.insumo_o_servicio}
                            </p>
                          </div>
                        </div>
                        <span
                          className="shrink-0 text-[11.5px] font-medium tabular-nums"
                          style={{
                            color: item.volumen.estado === 'dato' ? '#0D8A6A' : '#48627F',
                          }}
                        >
                          {volumenShort}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              {/* Paginación compacta de ancho fijo */}
              <div className="flex items-center justify-between border-t border-rule bg-stone-tint/50 px-3.5 py-2 text-[12px] text-ink-muted tabular-nums">
                <span>
                  {filteredVinculos.length === 0
                    ? '0 vínculos'
                    : `${safeB2BPage * B2B_PAGE_SIZE + 1}–${Math.min(
                        (safeB2BPage + 1) * B2B_PAGE_SIZE,
                        filteredVinculos.length
                      )} de ${filteredVinculos.length} vínculos`}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safeB2BPage === 0}
                    onClick={() => {
                      setB2bPage((p) => Math.max(0, p - 1));
                      setActiveVinculoId(null);
                    }}
                    aria-label="Página anterior de vínculos B2B"
                    className="bencho-press inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[4px] border border-rule bg-white text-ink transition-colors duration-150 hover:border-cobalt hover:text-cobalt disabled:cursor-default disabled:opacity-40"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={safeB2BPage >= totalB2BPages - 1}
                    onClick={() => {
                      setB2bPage((p) => Math.min(totalB2BPages - 1, p + 1));
                      setActiveVinculoId(null);
                    }}
                    aria-label="Página siguiente de vínculos B2B"
                    className="bencho-press inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[4px] border border-rule bg-white text-ink transition-colors duration-150 hover:border-cobalt hover:text-cobalt disabled:cursor-default disabled:opacity-40"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Derecha: Bencho Card Swap 3D de Grupos Societarios Multi-CUIT */}
          <div className="atlas-topo-bg min-w-0 rounded-lg border border-rule p-5 shadow-[0_6px_16px_-8px_rgba(12,29,51,0.12)] sm:p-6 lg:col-span-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-[19px] font-normal tracking-[-0.015em] text-ink">
                  Arquitectura Multi-CUIT
                </h3>
                <p className="mt-1 text-[13px] text-ink-muted">
                  Un mismo grupo económico opera distintas razones sociales en logística, energía o
                  VPU RIGI sin perder trazabilidad por planta.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRotateGrupo}
                disabled={grupos.length <= 1}
                className="bencho-press inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border border-rule bg-white px-3 py-1 text-[12px] font-medium text-cobalt shadow-2xs hover:border-cobalt"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Rotar</span>
              </button>
            </div>

            {/* Selector rápido de grupo */}
            <div className="atlas-no-scrollbar mt-4 flex gap-1.5 overflow-x-auto pb-1">
              {grupos.map((g, idx) => {
                const active = idx === activeGrupoIdx;
                return (
                  <button
                    key={g.matriz.empresa_id}
                    type="button"
                    onClick={() => setActiveGrupoIdx(idx)}
                    className={`shrink-0 cursor-pointer rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                      active
                        ? 'border-ochre-metal bg-ochre-metal text-white'
                        : 'border-rule bg-white text-ink-muted hover:border-cobalt hover:text-ink'
                    }`}
                  >
                    {g.matriz.razon_social.split(' ').slice(0, 2).join(' ')}
                  </button>
                );
              })}
            </div>

            {/* Mazo apilado estilo Card Swap */}
            <div className="relative mt-2 pt-12 pb-2">
              {stackedGrupos
                .slice()
                .reverse()
                .map(({ grupo, depth, index }) => {
                  const isFront = depth === 0;
                  return (
                    <motion.div
                      key={grupo.matriz.empresa_id}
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
                      onClick={!isFront ? () => setActiveGrupoIdx(index) : undefined}
                      className={`rounded-md border p-5 transition-colors ${
                        isFront
                          ? 'relative border-cobalt/35 bg-white shadow-[0_10px_24px_-10px_rgba(12,29,51,0.18)]'
                          : 'absolute inset-x-0 top-12 cursor-pointer border-rule bg-[#E8F2FC] shadow-xs hover:border-cobalt/50'
                      }`}
                    >
                      {isFront ? (
                        <div className="space-y-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <CompanyLogo
                                empresaId={grupo.matriz.empresa_id}
                                empresaNombre={grupo.matriz.razon_social}
                                size="md"
                              />
                              <div className="min-w-0">
                                <span className="inline-flex items-center rounded-sm bg-[#EBF4FC] px-2 py-0.5 text-[11px] font-medium text-cobalt">
                                  {grupo.cuitsVerificados} CUITs verificados
                                </span>
                                <h4 className="mt-1 truncate font-display text-[17px] font-normal text-ink">
                                  {grupo.matriz.razon_social}
                                </h4>
                              </div>
                            </div>
                          </div>

                          <dl className="grid grid-cols-3 gap-2 rounded-md border border-rule/80 bg-[#F6FAFE] p-3 text-center tabular-nums">
                            <div>
                              <dt className="text-[11px] text-ink-muted">Sociedades</dt>
                              <dd className="font-display text-[17px] font-normal text-ink">
                                {grupo.entidadesTotales}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-ink-muted">Plantas</dt>
                              <dd className="font-display text-[17px] font-normal text-cobalt">
                                {grupo.plantasTotales}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-ink-muted">Cruces B2B</dt>
                              <dd className="font-display text-[17px] font-normal text-ochre-metal">
                                {grupo.vinculosGrupoCount}
                              </dd>
                            </div>
                          </dl>

                          <div>
                            <p className="text-[11.5px] font-medium text-ink-muted">
                              Sociedades operativas, logística y vehículos vinculados
                            </p>
                            <ul className="mt-2 space-y-1.5">
                              {grupo.filiales.slice(0, 4).map((f) => (
                                <li key={f.empresa_id}>
                                  <a
                                    href={`/empresas/${f.empresa_id}`}
                                    className="flex items-center justify-between gap-2 rounded-lg border border-rule/75 bg-stone-bg/70 px-3 py-1.5 text-[12.5px] transition-colors hover:border-cobalt hover:bg-white"
                                  >
                                    <span className="truncate font-medium text-ink">
                                      {f.razon_social}
                                    </span>
                                    <span className="shrink-0 text-[11px] text-ink-muted tabular-nums">
                                      {f.cuit ?? f.rol_societario.replace('_', ' ')}
                                    </span>
                                  </a>
                                </li>
                              ))}
                              {grupo.filiales.length > 4 && (
                                <li className="px-1 text-[11.5px] text-ink-muted tabular-nums">
                                  +{grupo.filiales.length - 4} sociedades adicionales en la ficha
                                </li>
                              )}
                            </ul>
                          </div>

                          <div className="flex items-center justify-between gap-2 border-t border-rule/80 pt-3">
                            <span className="truncate text-[12px] text-ink-muted">
                              {grupo.provinciasNombres.slice(0, 3).join(', ') || 'Alcance nacional'}
                            </span>
                            <a
                              href={`/empresas/${grupo.matriz.empresa_id}`}
                              className="bencho-press inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-ochre-metal px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#B84C1C]"
                            >
                              <span>Abrir ficha</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between text-[12.5px] text-ink-muted">
                          <span className="truncate font-medium text-ink">
                            {grupo.matriz.razon_social}
                          </span>
                          <span className="shrink-0 tabular-nums">
                            {grupo.cuitsVerificados} CUITs · {grupo.entidadesTotales} ent.
                          </span>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
