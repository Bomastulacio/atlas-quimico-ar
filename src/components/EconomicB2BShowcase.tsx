import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from 'motion/react';
import {
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  Globe,
  RefreshCw,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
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
import { CompanyLogo } from './CompanyLogo';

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
      className="bencho-press group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-rule bg-white p-5 shadow-[0_12px_30px_-20px_rgba(12,29,51,0.16)] transition-colors duration-150 hover:border-cobalt/65 hover:shadow-[0_20px_42px_-20px_rgba(14,107,168,0.28)]"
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
              <p className="truncate font-display text-[15.5px] font-medium leading-tight text-ink group-hover:text-cobalt">
                {entry.empresa.razon_social}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11.5px]">
                {mercado.bolsa && mercado.ticker && (
                  <span className="rounded-md bg-stone-bg px-2 py-0.5 font-medium text-ink tabular-nums">
                    {mercado.bolsa} · {mercado.ticker}
                  </span>
                )}
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
                    isGlobal
                      ? 'bg-[#FDF0E9] text-ochre-metal'
                      : 'bg-[#EBF4FC] text-cobalt'
                  }`}
                >
                  {isGlobal && <Globe className="h-3 w-3" />}
                  <span>{isGlobal ? 'Matriz global' : 'Local directa'}</span>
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
          <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-rule/75 bg-[#F6FAFE] p-3 tabular-nums">
            <div>
              <dt className="text-[11px] text-ink-muted">Market Cap USD</dt>
              <dd className="mt-0.5 font-display text-[16px] font-medium text-ink">
                {formatMarketCap(val.marketCapUsd, 'USD')}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-ink-muted">Market Cap ARS</dt>
              <dd className="mt-0.5 font-display text-[16px] font-medium text-cobalt">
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
        <span className="inline-flex shrink-0 items-center gap-1 font-medium text-cobalt group-hover:text-ochre-metal">
          <span>Ficha</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
        </span>
      </div>
    </a>
  );
});

const VinculoB2BCard = memo(function VinculoB2BCard({ item }: { item: VinculoB2BDetalle }) {
  const volumenText =
    item.volumen.estado === 'dato'
      ? `${item.volumen.valor.toLocaleString('es-AR')} ${item.volumen.unidad}`
      : null;

  return (
    <div className="rounded-xl border border-rule/90 bg-[#F7FBFF] p-3.5 transition-colors duration-150 hover:border-cobalt/55 hover:bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF4FC] px-2.5 py-0.5 font-medium text-cobalt">
          <span>{VINCULO_SHORT_LABEL[item.tipo_vinculo]}</span>
        </span>
        <span className="text-ink-muted tabular-nums">
          {item.relacion_societaria === 'controlada'
            ? 'Sociedad controlada'
            : item.relacion_societaria === 'vinculada_jv'
              ? 'Vinculada / JV'
              : 'Tercero verificable'}{' '}
          · {item.procedencia.anio}
        </span>
      </div>

      <div className="mt-2.5 grid items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
        <a
          href={`/empresas/${item.proveedor.empresa_id}`}
          className="group flex min-w-0 items-center gap-2.5 rounded-lg border border-rule/70 bg-white px-2.5 py-2 transition-colors hover:border-cobalt/50"
        >
          <CompanyLogo
            empresaId={item.proveedor.empresa_id}
            empresaNombre={item.proveedor.razon_social}
            size="sm"
          />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-ink group-hover:text-cobalt">
              {item.proveedor.razon_social}
            </p>
            <p className="truncate text-[11px] text-ink-muted tabular-nums">
              {item.proveedor.cuit ? `CUIT ${item.proveedor.cuit}` : 'Proveedor'}
            </p>
          </div>
        </a>

        <div className="hidden items-center justify-center px-1 text-ochre-metal sm:flex">
          <ArrowRight className="h-4 w-4" />
        </div>

        <a
          href={`/empresas/${item.cliente.empresa_id}`}
          className="group flex min-w-0 items-center gap-2.5 rounded-lg border border-rule/70 bg-white px-2.5 py-2 transition-colors hover:border-cobalt/50"
        >
          <CompanyLogo
            empresaId={item.cliente.empresa_id}
            empresaNombre={item.cliente.razon_social}
            size="sm"
          />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-ink group-hover:text-cobalt">
              {item.cliente.razon_social}
            </p>
            <p className="truncate text-[11px] text-ink-muted tabular-nums">
              {item.plantaCliente?.localidad ??
                (item.cliente.cuit ? `CUIT ${item.cliente.cuit}` : 'Operadora cliente')}
            </p>
          </div>
        </a>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px]">
        <p className="text-ink-muted">{item.insumo_o_servicio}</p>
        {volumenText && (
          <span className="shrink-0 rounded-md border border-emerald-react/25 bg-[#E7F6F1] px-2 py-0.5 font-medium text-emerald-react tabular-nums">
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
  const [marketPage, setMarketPage] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(3);
  const [b2bFilter, setB2bFilter] = useState<B2BFilter>('todos');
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

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => {
      const w = window.innerWidth;
      if (w >= 1280) setCardsPerView(3);
      else if (w >= 768) setCardsPerView(2);
      else setCardsPerView(1);
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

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

  const totalMarketPages = Math.max(1, Math.ceil(listedEntries.length / cardsPerView));
  const safeMarketPage = Math.min(marketPage, totalMarketPages - 1);
  const visibleListedSlice = useMemo(() => {
    const start = safeMarketPage * cardsPerView;
    return listedEntries.slice(start, start + cardsPerView);
  }, [listedEntries, safeMarketPage, cardsPerView]);

  const handleStepMarketPage = useCallback(
    (delta: number) => {
      setMarketPage((prev) => {
        const next = prev + delta;
        if (next < 0) return totalMarketPages - 1;
        if (next >= totalMarketPages) return 0;
        return next;
      });
    },
    [totalMarketPages]
  );

  const filteredVinculos = useMemo(
    () => redData.vinculos.filter((v) => matchesB2BFilter(v, b2bFilter)),
    [redData.vinculos, b2bFilter]
  );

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
            <h2 className="font-display text-[24px] font-medium leading-[1.15] tracking-[-0.022em] text-ink">
              Pulso económico, valuación bursátil y red societaria
            </h2>
            <p className="mt-2 text-[15px] font-normal text-ink-muted">
              Capitalización de mercado convertida al dólar financiero en vivo, CUITs verificados en
              BCRA y cruzamientos B2B entre holdings, ductos, energía y plantas industriales.
            </p>
          </div>

          <a
            href="/empresas"
            className="bencho-press inline-flex items-center gap-2 rounded-full bg-cobalt px-4 py-2 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-[#0B5688]"
          >
            <span>Explorar las {redData.resumen.totalEmpresas} empresas y CUITs</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Barra de conversión Dólar vivo + 4 métricas de cruzamiento */}
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rule bg-white p-4 shadow-[0_14px_34px_-22px_rgba(12,29,51,0.14)] sm:px-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                role="tablist"
                aria-label="Tipo de cambio para valuación"
                className="inline-flex flex-wrap rounded-full border border-rule bg-stone-subtle p-1 text-[12.5px]"
              >
                {DOLAR_OPTIONS.map((opt) => {
                  const fx = tiposCambio.find((t) => t.casa === opt.casa);
                  const active = dolarCasa === opt.casa;
                  return (
                    <button
                      key={opt.casa}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setDolarCasa(opt.casa)}
                      className={`relative cursor-pointer rounded-full px-3 py-1 font-medium transition-colors tabular-nums ${
                        active ? 'text-white' : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="home-dolar-tab"
                          transition={SPRING_TAB}
                          className="absolute inset-0 rounded-full bg-cobalt shadow-xs"
                        />
                      )}
                      <span className="relative z-10">
                        {opt.label}{' '}
                        {fx
                          ? `· $${fx.venta.toLocaleString('es-AR', {
                              minimumFractionDigits: 1,
                              maximumFractionDigits: 1,
                            })}`
                          : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-[12px] text-ink-muted">
              <span className="inline-flex items-center rounded-full bg-[#E7F6F1] px-3 py-1 font-medium text-emerald-react">
                {mode === 'live_edge'
                  ? 'Edge + Bolsa en vivo'
                  : mode === 'live_dolarapi'
                    ? 'DolarApi en vivo'
                    : 'Snapshot verificado'}
              </span>
              <button
                type="button"
                onClick={() => void refreshNow()}
                disabled={isRefreshing}
                aria-label="Actualizar cotizaciones"
                className="bencho-press inline-flex cursor-pointer items-center gap-1 rounded-full border border-rule bg-stone-bg px-3 py-1 font-medium text-ink hover:border-cobalt hover:text-cobalt disabled:opacity-50"
              >
                <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Actualizar</span>
              </button>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-5">
            <div className="rounded-2xl border border-rule bg-white px-4 py-3 shadow-2xs tabular-nums">
              <dt className="text-[11.5px] text-ink-muted">CUITs BCRA</dt>
              <dd className="mt-0.5 font-display text-[20px] font-medium text-ink">
                {redData.resumen.cuitsBcraCount} / {redData.resumen.totalEmpresas}
              </dd>
            </div>
            <div className="rounded-2xl border border-rule bg-white px-4 py-3 shadow-2xs tabular-nums">
              <dt className="text-[11.5px] text-ink-muted">Cotizantes</dt>
              <dd className="mt-0.5 font-display text-[20px] font-medium text-cobalt">
                {redData.resumen.cotizantesCount} empresas
              </dd>
            </div>
            <div className="rounded-2xl border border-rule bg-white px-4 py-3 shadow-2xs tabular-nums">
              <dt className="text-[11.5px] text-ink-muted">Cruces B2B</dt>
              <dd className="mt-0.5 font-display text-[20px] font-medium text-ochre-metal">
                {redData.resumen.vinculosB2BCount} redes
              </dd>
            </div>
            <div className="rounded-2xl border border-rule bg-white px-4 py-3 shadow-2xs tabular-nums">
              <dt className="text-[11.5px] text-ink-muted">Multi-CUIT</dt>
              <dd className="mt-0.5 font-display text-[20px] font-medium text-emerald-react">
                {redData.resumen.gruposMultiCuitCount} grupos
              </dd>
            </div>
          </dl>
        </div>

        {/* Sub-bloque A: Bencho Spring Carousel de Líderes Bursátiles */}
        <div className="atlas-topo-bg overflow-hidden rounded-2xl border border-rule p-4 shadow-[0_16px_40px_-24px_rgba(12,29,51,0.14)] sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
              <ShieldCheck className="h-4 w-4 text-cobalt" />
              <span className="font-medium text-ink">
                Valuación bursátil auditada (BYMA, NYSE y B3)
              </span>
              <span className="hidden text-ink-muted sm:inline">
                · Separando cotizantes locales de matrices globales consolidadas
              </span>
            </div>

            <div className="hidden items-center gap-2 md:flex">
              <span className="mr-1 text-[12.5px] font-medium text-ink-muted tabular-nums">
                {safeMarketPage + 1} / {totalMarketPages}
              </span>
              <button
                type="button"
                onClick={() => handleStepMarketPage(-1)}
                disabled={totalMarketPages <= 1}
                aria-label="Empresas cotizantes anteriores"
                className="bencho-press inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-rule bg-white text-ink hover:border-cobalt hover:text-cobalt disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleStepMarketPage(1)}
                disabled={totalMarketPages <= 1}
                aria-label="Siguientes empresas cotizantes"
                className="bencho-press inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-rule bg-white text-ink hover:border-cobalt hover:text-cobalt disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <span className="text-[12px] font-medium text-ink-muted md:hidden">
              Deslizá horizontalmente →
            </span>
          </div>

          <div className="hidden md:block">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${safeMarketPage}-${cardsPerView}`}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -20 }}
                transition={SPRING_CARD}
                drag={!prefersReduced && totalMarketPages > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.14}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -55) handleStepMarketPage(1);
                  else if (info.offset.x > 55) handleStepMarketPage(-1);
                }}
                className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
              >
                {visibleListedSlice.map(({ entry, mercado }) => (
                  <ListedCompanyCard
                    key={entry.empresa.empresa_id}
                    entry={entry}
                    mercado={mercado}
                    tiposCambio={tiposCambio}
                    dolarCasa={dolarCasa}
                  />
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="atlas-no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:hidden">
            {listedEntries.map(({ entry, mercado }) => (
              <div
                key={entry.empresa.empresa_id}
                className="w-[82vw] max-w-[335px] shrink-0 snap-start"
              >
                <ListedCompanyCard
                  entry={entry}
                  mercado={mercado}
                  tiposCambio={tiposCambio}
                  dolarCasa={dolarCasa}
                />
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="hidden items-center gap-1.5 md:flex">
              {Array.from({ length: totalMarketPages }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setMarketPage(idx)}
                  aria-label={`Ir al grupo bursátil ${idx + 1}`}
                  className={`h-2 cursor-pointer rounded-full transition-all duration-200 ${
                    idx === safeMarketPage
                      ? 'w-7 bg-cobalt'
                      : 'w-2 bg-rule-strong/25 hover:bg-cobalt/50'
                  }`}
                />
              ))}
            </div>
            <p className="text-[12px] text-ink-muted">
              Las empresas privadas sin oferta pública declaran estado no cotizante sin estimaciones.
            </p>
          </div>
        </div>

        {/* Sub-bloque B: Split Red B2B Verificada (7 cols) + Mazo Card Swap Grupos Multi-CUIT (5 cols) */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Izquierda: Cruzamiento de suministros B2B */}
          <div className="rounded-2xl border border-rule bg-white p-5 shadow-[0_16px_40px_-24px_rgba(12,29,51,0.14)] sm:p-6 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-rule pb-4">
              <div>
                <h3 className="font-display text-[19px] font-medium tracking-[-0.015em] text-ink">
                  Cruzamiento de suministros y logística B2B
                </h3>
                <p className="mt-1 text-[13.5px] text-ink-muted">
                  Vínculos verificados únicamente desde balances CNV/SEC entre operadoras, energía,
                  ductos y ferrocarriles.
                </p>
              </div>
              <span className="rounded-full bg-[#FDF0E9] px-3 py-1 text-[12px] font-medium text-ochre-metal tabular-nums">
                {filteredVinculos.length} vínculos mostrados
              </span>
            </div>

            <div className="atlas-no-scrollbar mt-4 flex items-center gap-1.5 overflow-x-auto pb-1">
              {B2B_FILTER_TABS.map((tab) => {
                const active = b2bFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setB2bFilter(tab.id)}
                    className={`shrink-0 cursor-pointer rounded-full border px-3 py-1 text-[12.5px] font-medium transition-colors ${
                      active
                        ? 'border-cobalt bg-cobalt text-white'
                        : 'border-rule bg-stone-bg text-ink-muted hover:border-cobalt/50 hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid max-h-[430px] gap-3 overflow-y-auto pr-1">
              {filteredVinculos.map((item) => (
                <VinculoB2BCard key={item.vinculo_id} item={item} />
              ))}
            </div>
          </div>

          {/* Derecha: Bencho Card Swap 3D de Grupos Societarios Multi-CUIT */}
          <div className="atlas-topo-bg rounded-2xl border border-rule p-5 shadow-[0_16px_40px_-24px_rgba(12,29,51,0.14)] sm:p-6 lg:col-span-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 font-display text-[19px] font-medium tracking-[-0.015em] text-ink">
                  <GitBranch className="h-4.5 w-4.5 text-cobalt" />
                  <span>Arquitectura Multi-CUIT</span>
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
                className="bencho-press inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-rule bg-white px-3 py-1 text-[12px] font-medium text-cobalt shadow-2xs hover:border-cobalt"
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
                      className={`rounded-2xl border p-5 transition-colors ${
                        isFront
                          ? 'relative border-cobalt/35 bg-white shadow-[0_24px_48px_-20px_rgba(12,29,51,0.24)]'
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
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF4FC] px-2 py-0.5 text-[11px] font-medium text-cobalt">
                                  <Building2 className="h-3 w-3" />
                                  <span>{grupo.cuitsVerificados} CUITs verificados</span>
                                </span>
                                <h4 className="mt-1 truncate font-display text-[17px] font-medium text-ink">
                                  {grupo.matriz.razon_social}
                                </h4>
                              </div>
                            </div>
                          </div>

                          <dl className="grid grid-cols-3 gap-2 rounded-xl border border-rule/80 bg-[#F6FAFE] p-3 text-center tabular-nums">
                            <div>
                              <dt className="text-[11px] text-ink-muted">Sociedades</dt>
                              <dd className="font-display text-[17px] font-medium text-ink">
                                {grupo.entidadesTotales}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-ink-muted">Plantas</dt>
                              <dd className="font-display text-[17px] font-medium text-cobalt">
                                {grupo.plantasTotales}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] text-ink-muted">Cruces B2B</dt>
                              <dd className="font-display text-[17px] font-medium text-ochre-metal">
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
                              className="bencho-press inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ochre-metal px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#B84C1C]"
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
