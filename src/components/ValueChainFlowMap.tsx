import { useMemo, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ArrowRight, ArrowUpRight, Check, GitBranch, Layers, Plus } from './AtlasIcons';
import type { CadenaValorTransversalData, ComparadorProductoItem, TroncoCadenaValor } from '@/data';
import { showAtlasToast } from '@/lib/atlasToast';
import { ProductSpecimen } from './ProductSpecimen';
import { ProvinceFlag } from './ProvinceFlag';

interface ValueChainFlowMapProps {
  data: CadenaValorTransversalData;
  selectedProductIds: string[];
  onCompareProducts: (productoIds: string[]) => void;
  onToggleProductInComparator: (productoId: string) => void;
}

const SPRING_PILL = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
  mass: 0.85,
};

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const ACCENT_HEX: Record<TroncoCadenaValor['acento'], string> = {
  cobalt: '#0E6BA8',
  emerald: '#0D8A6A',
  ochre: '#D95D24',
  red: '#C23B22',
};

const ACCENT_BAR: Record<TroncoCadenaValor['acento'], string> = {
  cobalt: 'bg-cobalt',
  emerald: 'bg-emerald-react',
  ochre: 'bg-ochre',
  red: 'bg-signal-red',
};

const ACCENT_TEXT: Record<TroncoCadenaValor['acento'], string> = {
  cobalt: 'text-cobalt',
  emerald: 'text-emerald-react',
  ochre: 'text-ochre-metal',
  red: 'text-signal-red',
};

function formatComexResumen(item: ComparadorProductoItem): {
  label: string;
  value: string;
  positive: boolean | null;
} {
  const comex = item.ultimoComexUsd;
  if (!comex) return { label: 'Saldo comercial', value: 'Sin datos', positive: null };
  if (comex.saldo_comercial.estado === 'dato') {
    const v = comex.saldo_comercial.valor;
    return {
      label: `Saldo USD (${comex.anio})`,
      value: `${v >= 0 ? '+' : ''}USD ${v.toLocaleString('es-AR', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })} M`,
      positive: v >= 0,
    };
  }
  if (comex.exportacion.estado === 'dato') {
    return {
      label: `Exportación (${comex.anio})`,
      value: `USD ${comex.exportacion.valor.toLocaleString('es-AR', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })} M`,
      positive: true,
    };
  }
  if (comex.importacion.estado === 'dato') {
    return {
      label: `Importación (${comex.anio})`,
      value: `USD ${comex.importacion.valor.toLocaleString('es-AR', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })} M`,
      positive: false,
    };
  }
  return { label: `Comercio exterior (${comex.anio})`, value: 'Sin datos', positive: null };
}

function formatProduccionCorta(item: ComparadorProductoItem): string {
  const prod = item.ultimoProduccion;
  if (!prod || prod.medicion.estado === 'sin_datos') return 'Sin datos';
  const v = prod.medicion.valor;
  if (v >= 1_000_000) {
    return `${(v / 1_000_000).toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} Mt (${prod.anio})`;
  }
  return `${Math.round(v).toLocaleString('es-AR')} ${prod.medicion.unidad} (${prod.anio})`;
}

export function ValueChainFlowMap({
  data,
  selectedProductIds,
  onCompareProducts,
  onToggleProductInComparator,
}: ValueChainFlowMapProps) {
  const [activeTroncoId, setActiveTroncoId] = useState<string>('todos');
  const [hoveredLinkId, setHoveredLinkId] = useState<string | null>(null);

  const productMap = useMemo(
    () => new Map(data.productos.map((p) => [p.producto.producto_id, p])),
    [data.productos]
  );

  const visibleTroncos = useMemo(
    () =>
      activeTroncoId === 'todos'
        ? data.troncos
        : data.troncos.filter((t) => t.troncoId === activeTroncoId),
    [data.troncos, activeTroncoId]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-6">
        {/* Filtro de troncos productivos con indicador animado + leyenda de flujo */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-4">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Filtrar por tronco de insumos"
          >
            {[
              { id: 'todos', label: `Todos (${data.troncos.length})` },
              ...data.troncos.map((t) => ({
                id: t.troncoId,
                label: t.titulo.replace('Tronco ', '').split(' · ')[0],
              })),
            ].map((tab) => {
              const active = activeTroncoId === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTroncoId(tab.id)}
                  className={`relative cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                    active ? 'text-white' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="tronco-filter-pill"
                      transition={SPRING_PILL}
                      className="absolute inset-0 rounded-full bg-cobalt shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[12px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-cobalt" />
              Insumo primario → proceso
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-ochre-metal" />
              Encadenamiento aguas abajo
            </span>
          </div>
        </div>

        {/* Láminas de troncos transversales */}
        <AnimatePresence mode="popLayout" initial={false}>
          <div className="space-y-6">
            {visibleTroncos.map((tronco) => {
              const isMultiChain = tronco.productoIds.length >= 2;
              const downstreamCount = tronco.vinculos.filter(
                (v) => v.tipo === 'encadenamiento_aguas_abajo'
              ).length;
              const accentHex = ACCENT_HEX[tronco.acento];
              const isTroncoHovered = tronco.vinculos.some((v) => v.id === hoveredLinkId);

              return (
                <motion.article
                  key={tronco.troncoId}
                  layout="position"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  className="overflow-hidden rounded-lg border border-rule bg-white shadow-[0_1px_2px_rgba(12,29,51,0.04),0_10px_24px_-16px_rgba(14,107,168,0.14)]"
                >
                  {/* Encabezado del tronco */}
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-rule bg-gradient-to-r from-[#F2F8FD] via-[#F7FBFE] to-white px-5 py-4 sm:px-6">
                    <div className="max-w-3xl">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: accentHex }}
                        />
                        <h3 className="font-display text-[18px] font-normal leading-snug tracking-[-0.015em] text-ink">
                          {tronco.titulo}
                        </h3>
                        {downstreamCount > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-ochre-metal/25 bg-[#FDF2EC] px-2.5 py-0.5 text-[11.5px] font-medium text-ochre-metal tabular-nums">
                            <GitBranch className="h-3 w-3" />
                            {downstreamCount}{' '}
                            {downstreamCount === 1
                              ? 'encadenamiento vertical'
                              : 'encadenamientos verticales'}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted">
                        {tronco.resumen}
                      </p>
                    </div>

                    {isMultiChain && (
                      <button
                        type="button"
                        onClick={() => {
                          onCompareProducts(tronco.productoIds.slice(0, 3));
                          showAtlasToast(
                            `Cargamos ${Math.min(3, tronco.productoIds.length)} cadenas del ${tronco.titulo.split(' · ')[0]} en el comparador`
                          );
                        }}
                        className="bencho-press inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-cobalt px-3.5 py-2 text-[12.5px] font-medium text-white transition-colors duration-150 hover:bg-[#0B5688]"
                      >
                        <Layers className="h-3.5 w-3.5" />
                        <span>
                          Comparar este tronco ({Math.min(3, tronco.productoIds.length)})
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Escenario técnico de flujo en 3 columnas */}
                  <div className="grid divide-y divide-rule lg:grid-cols-12 lg:divide-x lg:divide-y-0">
                    {/* Columna 1: Insumo primario y nodo territorial */}
                    <div
                      className={`atlas-drafting-grid flex flex-col justify-between p-5 transition-colors duration-150 lg:col-span-3 ${
                        isTroncoHovered ? 'bg-[#F4F9FE]' : 'bg-[#FAFBFD]'
                      }`}
                    >
                      <div>
                        <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">
                          01 · Insumo base
                        </span>
                        <p className="mt-2 font-display text-[16px] font-normal leading-snug text-ink">
                          {tronco.insumoBase}
                        </p>
                        <p
                          className={`mt-2 inline-block rounded-sm border border-rule bg-white px-2.5 py-1 text-[12.5px] font-medium tabular-nums ${ACCENT_TEXT[tronco.acento]}`}
                        >
                          {tronco.formulaInsumo}
                        </p>
                      </div>

                      <div className="mt-5 border-t border-rule/80 pt-3.5 text-[12px] text-ink-muted">
                        <p className="font-medium text-ink">Corredor territorial</p>
                        <p className="mt-0.5 leading-relaxed">{tronco.regionClave}</p>
                        <p className="mt-2.5 text-[11.5px] tabular-nums">
                          {tronco.vinculos.length}{' '}
                          {tronco.vinculos.length === 1 ? 'ruta conectada' : 'rutas conectadas'}
                        </p>
                      </div>
                    </div>

                    {/* Columna 2 y 3: Rutas químicas con conectores animados y productos */}
                    <div className="divide-y divide-rule/80 lg:col-span-9">
                      {tronco.vinculos.map((link) => {
                        const item = productMap.get(link.haciaProductoId);
                        if (!item) return null;
                        const upstreamItem = link.desdeProductoId
                          ? productMap.get(link.desdeProductoId)
                          : null;
                        const comex = formatComexResumen(item);
                        const isSelected = selectedProductIds.includes(item.producto.producto_id);
                        const isDownstream = link.tipo === 'encadenamiento_aguas_abajo';
                        const isHovered = hoveredLinkId === link.id;
                        const strokeColor = isDownstream ? '#D95D24' : '#0E6BA8';

                        return (
                          <div
                            key={link.id}
                            onMouseEnter={() => setHoveredLinkId(link.id)}
                            onMouseLeave={() => setHoveredLinkId(null)}
                            className={`grid gap-4 p-5 transition-colors duration-150 md:grid-cols-12 md:items-center ${
                              isHovered ? 'bg-[#F6FAFE]/85' : 'bg-white'
                            }`}
                          >
                            {/* Etapa 02: Flujo químico y conector direccional SVG */}
                            <div className="md:col-span-5">
                              <div className="flex items-center gap-1.5 text-[11.5px] font-medium">
                                {isDownstream ? (
                                  <span className="inline-flex items-center gap-1 text-ochre-metal">
                                    <GitBranch className="h-3.5 w-3.5" />
                                    <span>
                                      Aguas abajo desde{' '}
                                      {upstreamItem?.producto.nombre ?? link.desdeProductoId}
                                    </span>
                                  </span>
                                ) : (
                                  <span className="uppercase tracking-[0.05em] text-ink-muted">
                                    02 · Transformación química
                                  </span>
                                )}
                              </div>

                              <p className="mt-1 text-[13.5px] font-medium leading-snug text-ink">
                                {link.desdeEtiqueta}
                              </p>

                              {/* Conector SVG animado */}
                              <div className="my-2 flex items-center gap-2">
                                <svg
                                  viewBox="0 0 180 14"
                                  className="h-3.5 w-full max-w-[180px] overflow-visible"
                                  aria-hidden="true"
                                >
                                  <circle cx="4" cy="7" r="3" fill={strokeColor} />
                                  <line
                                    x1="8"
                                    y1="7"
                                    x2="168"
                                    y2="7"
                                    stroke={strokeColor}
                                    strokeOpacity={isHovered ? 0.35 : 0.2}
                                    strokeWidth="2"
                                  />
                                  <line
                                    x1="8"
                                    y1="7"
                                    x2="168"
                                    y2="7"
                                    stroke={strokeColor}
                                    strokeWidth={isHovered ? '2.2' : '1.6'}
                                    strokeDasharray="6 6"
                                    className="atlas-edge-flow"
                                  />
                                  <polygon points="175,7 166,3.5 166,10.5" fill={strokeColor} />
                                </svg>
                              </div>

                              <div
                                className={`flex items-start gap-2 rounded-md border px-3 py-2 text-[12px] leading-snug ${
                                  isDownstream
                                    ? 'border-ochre-metal/25 bg-[#FFF9F5] text-ink'
                                    : 'border-rule bg-[#F6FAFE] text-ink-muted'
                                }`}
                              >
                                <ArrowRight
                                  className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                                    isDownstream ? 'text-ochre-metal' : 'text-cobalt'
                                  }`}
                                />
                                <span>{link.flujoQuimico}</span>
                              </div>
                              <p className="mt-1.5 text-[11.5px] text-ink-muted">
                                {link.nodoTerritorial}
                              </p>
                            </div>

                            {/* Etapa 03: Producto final con espécimen fotográfico y banderas */}
                            <div
                              className={`rounded-md border p-4 transition-colors duration-150 md:col-span-7 ${
                                isSelected
                                  ? 'border-cobalt/55 bg-[#F2F8FD]/70'
                                  : 'border-rule bg-[#FAFBFD] hover:border-cobalt/40 hover:bg-white'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex min-w-0 flex-1 items-center gap-3">
                                  <ProductSpecimen
                                    productoId={item.producto.producto_id}
                                    size="sm"
                                    fallbackIconId={item.producto.icono_id}
                                  />
                                  <div className="min-w-0 flex-1">
                                    <a
                                      href={`/productos/${item.producto.producto_id}`}
                                      className="group/link inline-flex max-w-full items-center gap-1 font-display text-[15.5px] font-normal leading-tight tracking-[-0.015em] text-ink hover:text-cobalt"
                                    >
                                      <span className="truncate">{item.producto.nombre}</span>
                                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-150 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:text-cobalt" />
                                    </a>
                                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-ink-muted tabular-nums">
                                      {item.producto.formula_quimica && (
                                        <span className="font-medium text-ink/80">
                                          {item.producto.formula_quimica}
                                        </span>
                                      )}
                                      <span>
                                        {item.plantasCount}{' '}
                                        {item.plantasCount === 1 ? 'planta' : 'plantas'}
                                      </span>
                                      <span className="inline-flex min-w-0 items-center gap-1">
                                        {item.provincias.slice(0, 3).map((p) => (
                                          <ProvinceFlag
                                            key={p.provincia_id}
                                            provinciaId={p.provincia_id}
                                            size="xs"
                                            decorative
                                          />
                                        ))}
                                        <span className="truncate">
                                          {item.provincias
                                            .slice(0, 2)
                                            .map((p) =>
                                              p.provincia_id === '94'
                                                ? 'Tierra del Fuego'
                                                : p.provincia_id === '02'
                                                  ? 'CABA'
                                                  : p.nombre
                                            )
                                            .join(', ')}
                                          {item.provincias.length > 2
                                            ? ` +${item.provincias.length - 2}`
                                            : ''}
                                        </span>
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => {
                                    onToggleProductInComparator(item.producto.producto_id);
                                    if (!isSelected) {
                                      showAtlasToast(`${item.producto.nombre} sumado al comparador`);
                                    }
                                  }}
                                  className={`bencho-press inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 text-[12px] font-medium transition-colors duration-150 ${
                                    isSelected
                                      ? 'border-cobalt bg-cobalt text-white'
                                      : 'border-rule bg-white text-ink hover:border-cobalt hover:text-cobalt'
                                  }`}
                                >
                                  {isSelected ? (
                                    <>
                                      <Check className="h-3 w-3" />
                                      <span>En comparador</span>
                                    </>
                                  ) : (
                                    <>
                                      <Plus className="h-3 w-3" />
                                      <span>Comparar</span>
                                    </>
                                  )}
                                </button>
                              </div>

                              <dl className="mt-3 grid gap-3 border-t border-rule/80 pt-3 text-[12px] sm:grid-cols-3 tabular-nums">
                                <div>
                                  <dt className="text-ink-muted">Producción</dt>
                                  <dd className="mt-0.5 font-medium text-ink">
                                    {formatProduccionCorta(item)}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-ink-muted">{comex.label}</dt>
                                  <dd
                                    className={`mt-0.5 font-medium ${
                                      comex.positive === true
                                        ? 'text-emerald-react'
                                        : comex.positive === false
                                          ? 'text-signal-red'
                                          : 'text-ink-muted'
                                    }`}
                                  >
                                    {comex.value}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-ink-muted">Energía específica</dt>
                                  <dd className="mt-0.5 font-medium text-ink">
                                    {item.proceso?.energia_especifica.estado === 'dato'
                                      ? `${item.proceso.energia_especifica.valor.toLocaleString('es-AR', {
                                          maximumFractionDigits: 2,
                                        })} ${item.proceso.energia_especifica.unidad}`
                                      : 'Sin datos'}
                                  </dd>
                                </div>
                              </dl>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
