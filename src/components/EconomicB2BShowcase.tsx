import { useCallback, useMemo, useRef, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import {
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from './AtlasIcons';
import {
  computeValuationArsUsd,
  formatMarketCap,
  type DolarSelector,
  type Empresa,
  type EmpresaMercado,
  type MercadoSnapshot,
  type VinculoB2B,
} from '@/schemas';
import type { EmpresaConPlantas, RedIndustrialHomeData, VinculoB2BDetalle } from '@/data';
import { useLiveMarket } from '@/lib/useLiveMarket';
import { shortCompanyLabel } from '@/lib/b2bGraphLayout';
import { CardSwap, type CardSwapItem } from './CardSwap';
import { CompanyLogo } from './CompanyLogo';
import { EconomyOrbitalIntro } from './EconomyOrbitalIntro';
import { OperatorsMarquee } from './OperatorsMarquee';

interface EconomicB2BShowcaseProps {
  empresas: EmpresaConPlantas[];
  mercadoSnapshot: MercadoSnapshot;
  redData: RedIndustrialHomeData;
}

const SPRING_TAB = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
  mass: 0.85,
};

const DOLAR_OPTIONS: Array<{ casa: DolarSelector; label: string }> = [
  { casa: 'contadoconliqui', label: 'CCL' },
  { casa: 'bolsa', label: 'MEP' },
  { casa: 'oficial', label: 'Oficial' },
];

const PLAIN_ROL_LABEL: Record<Empresa['rol_societario'], string> = {
  operadora_industrial: 'Planta productiva',
  logistica_puerto: 'Ductos y logística',
  energia_utilidades: 'Energía eléctrica',
  comercializadora: 'Red comercial',
  ingenieria_servicios: 'Ingeniería y obras',
  vpu_rigi: 'Proyecto en expansión',
  holding: 'Grupo controlador',
  agrupamiento: 'Grupo industrial',
};

const PLAIN_VINCULO_LABEL: Record<VinculoB2B['tipo_vinculo'], string> = {
  suministro_insumo: 'Provisión de insumos',
  energia_electrica: 'Energía eléctrica',
  logistica_ducto: 'Transporte por ductos',
  logistica_puerto: 'Puerto y logística',
  ingenieria_montaje: 'Ingeniería y obras',
  comercializacion_producto: 'Red comercial',
};

const PLAIN_EXCHANGE_LABEL: Record<string, string> = {
  NYSE: 'Bolsa de Nueva York',
  BYMA: 'Bolsa de Buenos Aires',
  B3: 'Bolsa de San Pablo',
};

function cleanGroupDisplayName(razonSocial: string): string {
  return razonSocial
    .replace(/\s*\((?:VPU\s+)?RIGI\)\s*/gi, '')
    .replace(/\s*\(operaciones [^)]+\)/i, '')
    .trim();
}

function cleanSubsidiaryName(razonSocial: string): string {
  return shortCompanyLabel(razonSocial)
    .replace(/\s*\((?:VPU\s+)?RIGI\)\s*/gi, '')
    .trim();
}

function resolvePlainSubsidiaryRole(
  filial: Empresa,
  vinculoByEmpresa: Map<string, VinculoB2BDetalle>
): string {
  const v = vinculoByEmpresa.get(filial.empresa_id);
  if (v) {
    const desc = v.insumo_o_servicio.toLowerCase();
    if (v.tipo_vinculo === 'logistica_puerto' && desc.includes('ferroviari')) {
      return 'Transporte ferroviario';
    }
    if (v.tipo_vinculo === 'logistica_ducto' && desc.includes('gas')) {
      return 'Transporte de gas';
    }
    if (v.tipo_vinculo === 'logistica_ducto' && desc.includes('crudo')) {
      return 'Oleoducto de crudo';
    }
    if (v.tipo_vinculo === 'suministro_insumo' && (desc.includes('etano') || desc.includes('gas'))) {
      return 'Separación de gas';
    }
    return PLAIN_VINCULO_LABEL[v.tipo_vinculo];
  }
  return PLAIN_ROL_LABEL[filial.rol_societario];
}

function formatExchangeLabel(bolsa: string | null, ticker: string | null): string {
  if (!bolsa || !ticker) return 'Empresa en actividad';
  const readable = PLAIN_EXCHANGE_LABEL[bolsa.toUpperCase()] ?? bolsa;
  return `${readable} · ${ticker}`;
}

export function EconomicB2BShowcase({
  empresas,
  mercadoSnapshot,
  redData,
}: EconomicB2BShowcaseProps) {
  const [activeGrupoIdx, setActiveGrupoIdx] = useState(0);
  const plateRef = useRef<HTMLDivElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);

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

  // Mapa determinista de primer vínculo comercial por filial para explicar su función en español claro
  const vinculoByEmpresa = useMemo(() => {
    const map = new Map<string, VinculoB2BDetalle>();
    for (const v of redData.vinculos) {
      if (!map.has(v.proveedor.empresa_id)) map.set(v.proveedor.empresa_id, v);
      if (!map.has(v.cliente.empresa_id)) map.set(v.cliente.empresa_id, v);
    }
    return map;
  }, [redData.vinculos]);

  // Solo las 5 cotizantes líderes en la portada; el universo completo vive en /empresas
  const topListedEntries = useMemo(() => {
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
    return out.slice(0, 5);
  }, [empresas, liveMercadoById, tiposCambio, dolarCasa]);

  const grupos = redData.gruposMultiCuit;
  const activeGrupoId = grupos[activeGrupoIdx]?.matriz.empresa_id;

  const handleCardSwapChange = useCallback(
    (id: string) => {
      const idx = grupos.findIndex((g) => g.matriz.empresa_id === id);
      if (idx !== -1) setActiveGrupoIdx(idx);
    },
    [grupos]
  );

  // Halo atmosférico siguiendo al cursor dentro de la placa marino (solo puntero fino, directo a ref sin re-renders)
  const handlePlatePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const plate = plateRef.current;
    const spot = spotlightRef.current;
    if (!plate || !spot) return;
    const rect = plate.getBoundingClientRect();
    const x = e.clientX - rect.left - 210;
    const y = e.clientY - rect.top - 210;
    spot.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    spot.style.opacity = '1';
  }, []);

  const handlePlatePointerLeave = useCallback(() => {
    const spot = spotlightRef.current;
    if (spot) spot.style.opacity = '0';
  }, []);

  const cardSwapItems = useMemo<CardSwapItem[]>(
    () =>
      grupos.map((grupo) => {
        const groupName = cleanGroupDisplayName(grupo.matriz.razon_social);
        const plantasText =
          grupo.plantasTotales === 1 ? '1 planta' : `${grupo.plantasTotales} plantas`;
        const empresasText =
          grupo.entidadesTotales === 1
            ? '1 empresa'
            : `${grupo.entidadesTotales} empresas vinculadas`;

        return {
          id: grupo.matriz.empresa_id,
          ariaLabel: `${groupName} (${plantasText}, ${empresasText})`,
          content: (
            <div className="flex h-full flex-col justify-between gap-4 p-5 sm:p-6">
              <div className="space-y-4">
                {/* Encabezado limpio y humano: logo, nombre y escala real en una línea */}
                <div className="flex items-center gap-3.5">
                  <CompanyLogo
                    empresaId={grupo.matriz.empresa_id}
                    empresaNombre={grupo.matriz.razon_social}
                    size="md"
                  />
                  <div className="min-w-0">
                    <h4 className="truncate font-display text-[19px] font-normal leading-snug tracking-[-0.015em] text-ink">
                      {groupName}
                    </h4>
                    <p className="mt-0.5 text-[12.5px] text-ink-muted tabular-nums">
                      {plantasText} · {empresasText}
                    </p>
                  </div>
                </div>

                {/* Lista plana por filetes: cada empresa vinculada con su función real en lenguaje cotidiano */}
                <div className="border-t border-ink/10 pt-3.5">
                  <p className="text-[11.5px] font-medium text-ink-muted">
                    Qué hace cada empresa del grupo
                  </p>
                  <ul className="mt-2 divide-y divide-ink/8">
                    {grupo.filiales.slice(0, 4).map((f) => {
                      const plainRole = resolvePlainSubsidiaryRole(f, vinculoByEmpresa);
                      return (
                        <li key={f.empresa_id}>
                          <a
                            href={`/empresas/${f.empresa_id}`}
                            className="group/item flex items-center justify-between gap-3 py-2 text-[13px] transition-colors duration-150 hover:text-cobalt"
                          >
                            <span className="truncate font-medium text-ink transition-colors duration-150 group-hover/item:text-cobalt">
                              {cleanSubsidiaryName(f.razon_social)}
                            </span>
                            <span className="shrink-0 text-[12px] text-ink-muted">
                              {plainRole}
                            </span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                  {grupo.filiales.length > 4 && (
                    <p className="mt-1.5 text-[12px] text-ink-muted tabular-nums">
                      +{grupo.filiales.length - 4} empresas más en la ficha
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-ink/10 pt-3.5">
                <span className="truncate text-[12px] text-ink-muted">
                  {grupo.provinciasNombres.slice(0, 3).join(', ') || 'Alcance nacional'}
                </span>
                <a
                  href={`/empresas/${grupo.matriz.empresa_id}`}
                  className="bencho-press inline-flex min-h-[38px] shrink-0 items-center rounded-sm bg-ochre-metal px-3.5 py-1.5 text-[12.5px] font-medium text-white transition-colors duration-150 hover:bg-[#B84C1C]"
                >
                  Ver ficha del grupo
                </a>
              </div>
            </div>
          ),
        };
      }),
    [grupos, vinculoByEmpresa]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-8 lg:space-y-10">
        {/* Apertura horizontal conducida por scroll con las 12 empresas cotizantes y su valuación */}
        <EconomyOrbitalIntro
          empresas={empresas}
          empresasMercado={empresasMercado}
          tiposCambio={tiposCambio}
          dolarCasa={dolarCasa}
          totalEmpresas={redData.resumen.totalEmpresas}
          gruposCount={grupos.length}
          cotizantesCount={redData.resumen.cotizantesCount}
        />

        {/* Contraste de polaridad: placa marino con luz interactiva + lista aireada de cotizantes */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Izquierda (6 cols): Placa marino profunda con halo que sigue al cursor + Bencho CardSwap */}
          <div
            ref={plateRef}
            onPointerMove={handlePlatePointerMove}
            onPointerLeave={handlePlatePointerLeave}
            className="atlas-navy-plate min-w-0 overflow-hidden rounded-[12px] border border-white/10 px-5 pb-7 pt-6 text-white shadow-[0_20px_50px_-28px_rgba(12,29,51,0.55)] sm:px-7 sm:pb-9 sm:pt-7 lg:col-span-6"
          >
            {/* Halo luminoso suave que responde al cursor (composite-only, 0 re-renders) */}
            <div
              ref={spotlightRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-0 h-[420px] w-[420px] rounded-full opacity-0 transition-opacity duration-300"
              style={{
                background:
                  'radial-gradient(circle, rgba(56, 163, 232, 0.2) 0%, rgba(14, 107, 168, 0.08) 42%, transparent 72%)',
              }}
            />

            {/* Esquineros arquitectónicos de 1px */}
            <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-white/25" />
            <span aria-hidden="true" className="pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t border-white/25" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-white/25" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-white/25" />

            <div className="relative z-10">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display text-[22px] font-normal tracking-[-0.016em] text-white">
                  Grupos con empresas vinculadas
                </h3>
                <span className="shrink-0 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.07em] text-sky-light/80 tabular-nums">
                  {grupos.length} grupos
                </span>
              </div>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/75">
                Tocá o arrastrá la tarjeta frontal para recorrer cómo se conectan las fábricas y
                servicios dentro de cada grupo.
              </p>

              {/* Selector sobrio por subrayado con área táctil cómoda */}
              <div
                role="tablist"
                aria-label="Elegir grupo empresario"
                className="atlas-no-scrollbar mt-4 flex items-center gap-4 overflow-x-auto border-b border-white/15"
              >
                {grupos.slice(0, 6).map((g, idx) => {
                  const active = idx === activeGrupoIdx;
                  return (
                    <button
                      key={g.matriz.empresa_id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveGrupoIdx(idx)}
                      className={`-mb-px inline-flex min-h-[44px] shrink-0 cursor-pointer items-center border-b-2 px-0.5 text-[13px] font-medium transition-colors duration-150 ${
                        active
                          ? 'border-ochre-metal text-white'
                          : 'border-transparent text-white/60 hover:text-white/92'
                      }`}
                    >
                      {shortCompanyLabel(g.matriz.razon_social)}
                    </button>
                  );
                })}
              </div>

              {/* Mazo apilado con física real CardSwap (Bencho MIT) y margen inferior limpio */}
              <div className="mt-4 pb-3">
                <CardSwap
                  items={cardSwapItems}
                  activeId={activeGrupoId}
                  onActiveChange={handleCardSwapChange}
                />
              </div>
            </div>
          </div>

          {/* Derecha (6 cols): Cuánto valen en bolsa las 5 líderes en lenguaje claro */}
          <div className="min-w-0 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
              <div>
                <h3 className="font-display text-[22px] font-normal tracking-[-0.016em] text-ink">
                  Cuánto valen en bolsa
                </h3>
                <p className="mt-1 text-[13.5px] text-ink-muted">
                  Valor de mercado de las principales empresas abiertas, expresado al dólar elegido.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div
                  role="tablist"
                  aria-label="Dólar de referencia"
                  className="inline-flex rounded-sm border border-ink/14 bg-white/85 p-0.5 text-[12px]"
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
                        className={`relative min-h-[36px] cursor-pointer rounded-sm px-2.5 py-1 font-medium transition-colors tabular-nums ${
                          active ? 'text-white' : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="home-dolar-tab"
                            transition={SPRING_TAB}
                            className="absolute inset-0 rounded-sm bg-cobalt shadow-2xs"
                          />
                        )}
                        <span className="relative z-10">
                          {opt.label}
                          {fx ? ` $${Math.round(fx.venta).toLocaleString('es-AR')}` : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => void refreshNow()}
                  disabled={isRefreshing}
                  aria-label="Actualizar cotizaciones"
                  title={
                    mode === 'live_edge'
                      ? 'Bolsa y dólar actualizados'
                      : mode === 'live_dolarapi'
                        ? 'Dólar actualizado'
                        : 'Último cierre disponible'
                  }
                  className="bencho-press flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-ink/14 bg-white/88 text-ink-muted transition-colors duration-150 hover:border-cobalt hover:text-cobalt disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {/* Lista editorial limpia de 5 cotizantes separada por filetes finos (cero cajas repetidas) */}
            <ul className="divide-y divide-ink/10 border-y border-ink/14">
              {topListedEntries.map(({ entry, mercado }) => {
                const val = computeValuationArsUsd(mercado, tiposCambio, dolarCasa);
                const varPct = mercado.variacion_dia_pct;
                const isPositive = (varPct ?? 0) >= 0;

                return (
                  <li key={entry.empresa.empresa_id}>
                    <a
                      href={`/empresas/${entry.empresa.empresa_id}`}
                      className="group flex items-center justify-between gap-4 px-2 py-3.5 transition-colors duration-150 hover:bg-white/80 sm:px-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <CompanyLogo
                          empresaId={entry.empresa.empresa_id}
                          empresaNombre={entry.empresa.razon_social}
                          size="sm"
                          fallbackIconId={entry.productos[0]?.icono_id}
                        />
                        <div className="min-w-0">
                          <p className="truncate font-display text-[17px] font-normal text-ink transition-colors duration-150 group-hover:text-cobalt">
                            {cleanGroupDisplayName(entry.empresa.razon_social)}
                          </p>
                          <p className="mt-0.5 text-[12px] text-ink-muted tabular-nums">
                            {formatExchangeLabel(mercado.bolsa, mercado.ticker)}
                            {mercado.tipo_cotizacion === 'matriz_global' ? ' · Casa matriz' : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-4 text-right tabular-nums">
                        {val && (
                          <div>
                            <p className="font-display text-[17px] font-normal text-ink">
                              {formatMarketCap(val.marketCapUsd, 'USD')}
                            </p>
                            <p className="text-[11.5px] text-ink-muted">
                              {formatMarketCap(val.marketCapArs, 'ARS')}
                            </p>
                          </div>
                        )}

                        {varPct !== null && (
                          <span
                            className={`hidden min-w-[64px] items-center justify-end gap-0.5 text-[12.5px] font-medium sm:inline-flex ${
                              isPositive ? 'text-emerald-react' : 'text-signal-red'
                            }`}
                          >
                            {isPositive ? (
                              <TrendingUp className="h-3.5 w-3.5" />
                            ) : (
                              <TrendingDown className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {isPositive ? '+' : ''}
                              {varPct.toLocaleString('es-AR', {
                                minimumFractionDigits: 1,
                                maximumFractionDigits: 1,
                              })}
                              %
                            </span>
                          </span>
                        )}
                      </div>
                    </a>
                  </li>
                );
              })}
            </ul>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="max-w-[46ch] text-[13.5px] leading-relaxed text-ink-muted tabular-nums">
                Relevamos {redData.resumen.totalEmpresas} empresas en actividad,{' '}
                {redData.resumen.cotizantesCount} cotizantes en bolsa y{' '}
                {redData.resumen.vinculosB2BCount} relaciones comerciales documentadas entre plantas,
                ductos y energía.
              </p>
              <a
                href="/empresas#red-b2b"
                className="bencho-press inline-flex min-h-[44px] shrink-0 items-center rounded-sm bg-cobalt px-4 py-2 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#0B5688]"
              >
                Ver mapa de vínculos
              </a>
            </div>
          </div>
        </div>

        {/* Cinta editorial controlable de operadoras industriales (pausa explícita + hover/focus + reduced-motion) */}
        <OperatorsMarquee empresas={empresas} totalEmpresas={redData.resumen.totalEmpresas} />
      </div>
    </MotionConfig>
  );
}
