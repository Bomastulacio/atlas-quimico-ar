import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { ChevronDown, Search, X } from './AtlasIcons';
import type { CoberturaDatos, Fuente, Provincia } from '@/schemas';
import type { CoberturaDetallada } from '@/data';
import { shortChainLabel } from '@/lib/chainLabels';
import { ProvinceFlag } from './ProvinceFlag';
import { SourcesCatalog } from './SourcesCatalog';

interface CoverageDashboardProps {
  cobertura: CoberturaDetallada;
  fuentes: Fuente[];
}

type WorkspaceView = 'territorio' | 'fuentes' | 'criterio';
type SortMode = 'plantas' | 'nombre';

const TAB_SPRING = { type: 'spring' as const, bounce: 0, duration: 0.28 };

const NIVEL_LABEL: Record<CoberturaDatos, string> = {
  completa: 'Completa',
  parcial: 'Parcial',
  baja: 'Baja',
  sin_datos: 'Sin datos',
};

function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function CoverageDashboard({ cobertura, fuentes }: CoverageDashboardProps) {
  const [view, setView] = useState<WorkspaceView>('territorio');
  const [selectedRegion, setSelectedRegion] = useState<Provincia['region'] | 'todas'>('todas');
  const [selectedNivel, setSelectedNivel] = useState<CoberturaDatos | 'todas'>('todas');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortMode>('plantas');
  const [expandedProvId, setExpandedProvId] = useState<string | null>(null);

  // Abrir directamente la pestaña de fuentes si el usuario llega con #catalogo-fuentes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncHash = () => {
      if (window.location.hash === '#catalogo-fuentes') {
        setView('fuentes');
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const hasMixedCoverage = useMemo(() => {
    const { parcial, baja, sin_datos } = cobertura.resumen.porNivel;
    return parcial > 0 || baja > 0 || sin_datos > 0;
  }, [cobertura.resumen.porNivel]);

  const indexedProvincias = useMemo(
    () =>
      cobertura.provincias.map((item) => ({
        item,
        chainShortLabels: item.cadenas.map((c) => shortChainLabel(c)),
        haystack: normalizeSearch(
          [
            item.provincia.nombre,
            item.provincia.region,
            item.provincia.iso_3166_2,
            item.provincia.nota_cobertura ?? '',
            ...item.cadenas.map((c) => `${c.nombre} ${shortChainLabel(c)}`),
          ].join(' ')
        ),
      })),
    [cobertura.provincias]
  );

  const filteredProvincias = useMemo(() => {
    const q = normalizeSearch(query.trim());
    const matched = indexedProvincias.filter(({ item, haystack }) => {
      if (selectedRegion !== 'todas' && item.provincia.region !== selectedRegion) return false;
      if (
        hasMixedCoverage &&
        selectedNivel !== 'todas' &&
        item.provincia.cobertura_datos !== selectedNivel
      ) {
        return false;
      }
      if (q && !haystack.includes(q)) return false;
      return true;
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'plantas') {
        return (
          b.item.plantasCount - a.item.plantasCount ||
          b.item.cadenas.length - a.item.cadenas.length ||
          a.item.provincia.nombre.localeCompare(b.item.provincia.nombre, 'es')
        );
      }
      return a.item.provincia.nombre.localeCompare(b.item.provincia.nombre, 'es');
    });
  }, [indexedProvincias, selectedRegion, selectedNivel, hasMixedCoverage, query, sortBy]);

  const toggleExpand = useCallback((provId: string) => {
    setExpandedProvId((curr) => (curr === provId ? null : provId));
  }, []);

  const tabs: ReadonlyArray<{ id: WorkspaceView; label: string; mobileLabel: string; count?: number }> = [
    { id: 'territorio', label: 'Territorio', mobileLabel: 'Territorio', count: cobertura.totales.totalProvincias },
    { id: 'fuentes', label: 'Fuentes públicas', mobileLabel: 'Fuentes', count: fuentes.length },
    { id: 'criterio', label: 'Vacíos y criterio', mobileLabel: 'Criterio' },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-6">
        {/* Control segmentado principal estilo glass: una sola tarea visible por vez */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Secciones de cobertura y fuentes"
            className="atlas-glass-track atlas-no-scrollbar grid w-full grid-cols-3 gap-1 rounded-[13px] p-1 sm:inline-flex sm:w-auto"
          >
            {tabs.map((tab) => {
              const active = view === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setView(tab.id)}
                  className={`relative flex shrink-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-[10px] px-2.5 py-2 text-[13px] font-medium transition-colors duration-150 tabular-nums sm:gap-1.5 sm:px-4 sm:text-[13.5px] ${
                    active ? 'text-ink' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="cobertura-workspace-tab"
                      transition={TAB_SPRING}
                      className="absolute inset-0 rounded-[10px] bg-white shadow-[0_2px_10px_-3px_rgba(12,29,51,0.18),0_0_0_1px_rgba(12,29,51,0.06)]"
                    />
                  )}
                  <span className="relative z-10 sm:hidden">{tab.mobileLabel}</span>
                  <span className="relative z-10 hidden sm:inline">{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={`relative z-10 text-[11.5px] sm:text-[12px] ${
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
        </div>

        {/* VISTA 1: TERRITORIO (24 jurisdicciones compactas con despliegue inline bajo demanda) */}
        {view === 'territorio' && (
          <section aria-label="Cobertura por jurisdicción" className="space-y-4">
            {/* Barra única de filtros: buscador + regiones + orden (sin 6 tarjetas gigantes ni pestañas en 0) */}
            <div className="atlas-map-glass-pill flex flex-col gap-3 rounded-[16px] p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative min-w-[220px] flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cobalt/75" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar provincia, región o cadena productiva..."
                    aria-label="Buscar provincia, región o cadena productiva"
                    className="w-full rounded-[11px] border border-white/80 bg-white/75 py-2 pl-9 pr-9 text-[13.5px] text-ink shadow-[0_0_0_1px_rgba(12,29,51,0.07)] placeholder:text-ink-muted focus:border-cobalt/50 focus:bg-white focus:outline-none"
                  />
                  {query !== '' && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Limpiar búsqueda territorial"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-ink-muted hover:text-ink"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Orden sobrio */}
                <div
                  role="group"
                  aria-label="Ordenar jurisdicciones"
                  className="atlas-glass-track inline-flex rounded-[10px] p-0.5 text-[12.5px]"
                >
                  {(
                    [
                      { id: 'plantas', label: 'Más plantas' },
                      { id: 'nombre', label: 'A a Z' },
                    ] as const
                  ).map((opt) => {
                    const active = sortBy === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSortBy(opt.id)}
                        className={`cursor-pointer rounded-[8px] px-2.5 py-1 font-medium transition-colors duration-150 ${
                          active
                            ? 'bg-white text-ink shadow-2xs'
                            : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Regiones en una fila compacta */}
              <div className="atlas-no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  aria-pressed={selectedRegion === 'todas'}
                  onClick={() => setSelectedRegion('todas')}
                  className={`bencho-press inline-flex min-h-[36px] shrink-0 cursor-pointer items-center rounded-full px-3 py-1 text-[12.5px] font-medium tabular-nums transition-colors duration-150 sm:min-h-0 ${
                    selectedRegion === 'todas'
                      ? 'bg-cobalt text-white shadow-2xs'
                      : 'border border-white/80 bg-white/70 text-ink-muted shadow-[0_0_0_1px_rgba(12,29,51,0.07)] hover:bg-white hover:text-ink'
                  }`}
                >
                  Todas ({cobertura.totales.totalProvincias})
                </button>
                {cobertura.porRegion.map((reg) => {
                  const active = selectedRegion === reg.region;
                  return (
                    <button
                      key={reg.region}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setSelectedRegion((curr) => (curr === reg.region ? 'todas' : reg.region))
                      }
                      className={`bencho-press inline-flex min-h-[36px] shrink-0 cursor-pointer items-center rounded-full px-3 py-1 text-[12.5px] font-medium tabular-nums transition-colors duration-150 sm:min-h-0 ${
                        active
                          ? 'bg-cobalt text-white shadow-2xs'
                          : 'border border-white/80 bg-white/70 text-ink-muted shadow-[0_0_0_1px_rgba(12,29,51,0.07)] hover:bg-white hover:text-ink'
                      }`}
                    >
                      {reg.region} ({reg.total})
                    </button>
                  );
                })}
              </div>

              {/* Solo se muestran filtros de estado si existen jurisdicciones incompletas */}
              {hasMixedCoverage && (
                <div className="flex flex-wrap items-center gap-1.5 border-t border-ink/8 pt-2.5">
                  {(
                    [
                      { id: 'todas', label: `Todos los estados` },
                      {
                        id: 'completa',
                        label: `Completa (${cobertura.resumen.porNivel.completa})`,
                      },
                      {
                        id: 'parcial',
                        label: `Parcial (${cobertura.resumen.porNivel.parcial})`,
                      },
                      { id: 'baja', label: `Baja (${cobertura.resumen.porNivel.baja})` },
                      {
                        id: 'sin_datos',
                        label: `Sin datos (${cobertura.resumen.porNivel.sin_datos})`,
                      },
                    ] as const
                  )
                    .filter(
                      (item) =>
                        item.id === 'todas' || cobertura.resumen.porNivel[item.id] > 0
                    )
                    .map((item) => {
                      const active = selectedNivel === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSelectedNivel(item.id)}
                          className={`cursor-pointer rounded-full px-2.5 py-1 text-[12px] font-medium tabular-nums transition-colors duration-150 ${
                            active
                              ? 'bg-ink text-white'
                              : 'bg-white/70 text-ink-muted hover:text-ink'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                </div>
              )}
            </div>

            {/* Listado editorial limpio: desktop tabla respirable + móvil tarjetas compactas */}
            <div className="overflow-hidden rounded-[18px] border border-white/85 bg-white/85 shadow-[0_0_0_1px_rgba(12,29,51,0.07),0_16px_40px_-24px_rgba(12,29,51,0.16)]">
              {/* Vista desktop (md+): table-fixed + colgroup evitan CLS al cargar fuentes y banderas */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full table-fixed border-collapse text-left text-[14px]">
                  <colgroup>
                    <col className="w-[24%]" />
                    <col className={hasMixedCoverage ? 'w-[34%]' : 'w-[44%]'} />
                    {hasMixedCoverage && <col className="w-[10%]" />}
                    <col className="w-[9%]" />
                    <col className="w-[9%]" />
                    <col className="w-[14%]" />
                  </colgroup>
                  <thead>
                    <tr className="border-b border-rule/80 bg-[#F4F9FD]/90 text-[12.5px] text-ink-muted">
                      <th className="py-3 pl-5 pr-4 font-medium">Jurisdicción</th>
                      <th className="px-4 py-3 font-medium">Principales cadenas</th>
                      {hasMixedCoverage && <th className="px-4 py-3 font-medium">Estado</th>}
                      <th className="px-4 py-3 text-right font-medium">Deptos</th>
                      <th className="px-4 py-3 text-right font-medium">Plantas</th>
                      <th className="py-3 pl-4 pr-5 text-right font-medium">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule/75">
                    {filteredProvincias.length > 0 ? (
                      filteredProvincias.map(({ item, chainShortLabels }) => {
                        const isOpen = expandedProvId === item.provincia.provincia_id;
                        const previewChains = chainShortLabels.slice(0, 3);
                        const extraCount = Math.max(0, chainShortLabels.length - previewChains.length);
                        const colSpan = hasMixedCoverage ? 6 : 5;

                        return (
                          <Fragment key={item.provincia.provincia_id}>
                            <tr
                              onClick={() => toggleExpand(item.provincia.provincia_id)}
                              className={`cursor-pointer transition-colors duration-150 ${
                                isOpen ? 'bg-[#EFF6FD]/80' : 'hover:bg-[#F7FBFF]'
                              }`}
                            >
                              <td className="py-3.5 pl-5 pr-4">
                                <div className="flex items-center gap-3">
                                  <ProvinceFlag
                                    provinciaId={item.provincia.provincia_id}
                                    size="sm"
                                    decorative
                                  />
                                  <div className="min-w-0">
                                    <p className="font-medium leading-snug text-ink">
                                      {item.provincia.nombre}
                                    </p>
                                    <p className="text-[12px] text-ink-muted">
                                      {item.provincia.region}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="max-w-[440px] px-4 py-3.5">
                                {previewChains.length > 0 ? (
                                  <div className="flex items-center gap-2">
                                    <p className="truncate text-[13.5px] text-ink/90">
                                      {previewChains.join(', ')}
                                    </p>
                                    {extraCount > 0 && (
                                      <span className="shrink-0 rounded-full bg-stone-subtle/90 px-2 py-0.5 text-[11.5px] font-medium text-cobalt tabular-nums">
                                        +{extraCount}
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-[13px] text-ink-muted">Sin cadenas</span>
                                )}
                              </td>

                              {hasMixedCoverage && (
                                <td className="px-4 py-3.5 text-[13px] text-ink-muted">
                                  {NIVEL_LABEL[item.provincia.cobertura_datos]}
                                </td>
                              )}

                              <td className="px-4 py-3.5 text-right text-[13.5px] text-ink-muted tabular-nums">
                                {item.departamentosConfiables.length}
                              </td>

                              <td className="px-4 py-3.5 text-right text-[14px] font-medium text-ink tabular-nums">
                                {item.plantasCount}
                              </td>

                              <td className="py-3.5 pl-4 pr-5 text-right">
                                <div className="inline-flex items-center gap-3">
                                  <a
                                    href={`/?provincia=${item.provincia.provincia_id}#mapa`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-[13px] font-medium text-cobalt hover:underline"
                                  >
                                    Ver mapa
                                  </a>
                                  <button
                                    type="button"
                                    aria-expanded={isOpen}
                                    aria-label={
                                      isOpen
                                        ? `Ocultar detalle de ${item.provincia.nombre}`
                                        : `Ver detalle de ${item.provincia.nombre}`
                                    }
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleExpand(item.provincia.provincia_id);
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
                              </td>
                            </tr>

                            {isOpen && (
                              <tr className="bg-[#F6FAFE]/95">
                                <td colSpan={colSpan} className="px-5 py-4">
                                  <div className="space-y-3 pl-9">
                                    {item.cadenas.length > 0 && (
                                      <div>
                                        <p className="text-[12px] font-medium text-ink-muted">
                                          Cadenas relevadas ({item.cadenas.length})
                                        </p>
                                        <div className="mt-2 flex flex-wrap gap-1.5">
                                          {item.cadenas.map((c) => (
                                            <a
                                              key={c.producto_id}
                                              href={`/productos/${c.producto_id}`}
                                              className="bencho-press rounded-full border border-rule bg-white px-3 py-1 text-[12.5px] font-medium text-ink transition-colors duration-150 hover:border-cobalt/55 hover:text-cobalt"
                                            >
                                              {c.nombre}
                                            </a>
                                          ))}
                                        </div>
                                      </div>
                                    )}

                                    {item.provincia.nota_cobertura && (
                                      <p className="max-w-3xl text-[13px] leading-relaxed text-ink-muted">
                                        {item.provincia.nota_cobertura}
                                      </p>
                                    )}

                                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[12px] text-ink-muted tabular-nums">
                                      <span>
                                        Código IGN {item.provincia.provincia_id} ·{' '}
                                        {item.provincia.iso_3166_2}
                                        {item.ultimoAnioDato
                                          ? ` · Último año relevado ${item.ultimoAnioDato}`
                                          : ''}
                                      </span>
                                      <a
                                        href={`/?provincia=${item.provincia.provincia_id}#mapa`}
                                        className="font-medium text-cobalt hover:underline"
                                      >
                                        Abrir {item.provincia.nombre} en el mapa
                                      </a>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        );
                      })
                    ) : (
                      <tr>
                        <td
                          colSpan={hasMixedCoverage ? 6 : 5}
                          className="px-5 py-10 text-center text-[14px] text-ink-muted"
                        >
                          No encontramos jurisdicciones para ese filtro.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Vista mobile (< md): filas compactas expansibles */}
              <div className="divide-y divide-rule/75 md:hidden">
                {filteredProvincias.length > 0 ? (
                  filteredProvincias.map(({ item, chainShortLabels }) => {
                    const isOpen = expandedProvId === item.provincia.provincia_id;
                    const previewChains = chainShortLabels.slice(0, 2);
                    const extraCount = Math.max(0, chainShortLabels.length - previewChains.length);

                    return (
                      <article key={item.provincia.provincia_id} className="px-4 py-3.5">
                        <div
                          onClick={() => toggleExpand(item.provincia.provincia_id)}
                          className="flex cursor-pointer items-start justify-between gap-3"
                        >
                          <div className="flex min-w-0 items-start gap-2.5">
                            <ProvinceFlag
                              provinciaId={item.provincia.provincia_id}
                              size="sm"
                              decorative
                              className="mt-0.5 shrink-0"
                            />
                            <div className="min-w-0">
                              <h2 className="text-[15px] font-medium leading-snug text-ink">
                                {item.provincia.nombre}
                              </h2>
                              <p className="mt-0.5 text-[12.5px] text-ink-muted tabular-nums">
                                {item.provincia.region} · {item.plantasCount}{' '}
                                {item.plantasCount === 1 ? 'planta' : 'plantas'} ·{' '}
                                {item.departamentosConfiables.length}{' '}
                                {item.departamentosConfiables.length === 1 ? 'depto' : 'deptos'}
                              </p>
                              {previewChains.length > 0 && (
                                <p className="mt-1 truncate text-[12.5px] text-ink/85">
                                  {previewChains.join(', ')}
                                  {extraCount > 0 ? ` +${extraCount}` : ''}
                                </p>
                              )}
                            </div>
                          </div>

                          <ChevronDown
                            className={`mt-1 h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-cobalt' : ''
                            }`}
                          />
                        </div>

                        {isOpen && (
                          <div className="mt-3 space-y-2.5 border-t border-rule/60 pt-3">
                            {item.cadenas.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {item.cadenas.map((c) => (
                                  <a
                                    key={c.producto_id}
                                    href={`/productos/${c.producto_id}`}
                                    className="rounded-full border border-rule bg-stone-bg px-2.5 py-1 text-[12px] font-medium text-ink"
                                  >
                                    {c.nombre}
                                  </a>
                                ))}
                              </div>
                            )}
                            {item.provincia.nota_cobertura && (
                              <p className="text-[12.5px] leading-relaxed text-ink-muted">
                                {item.provincia.nota_cobertura}
                              </p>
                            )}
                            <a
                              href={`/?provincia=${item.provincia.provincia_id}#mapa`}
                              className="inline-block text-[12.5px] font-medium text-cobalt hover:underline"
                            >
                              Abrir en el mapa
                            </a>
                          </div>
                        )}
                      </article>
                    );
                  })
                ) : (
                  <p className="px-4 py-8 text-center text-[13.5px] text-ink-muted">
                    No encontramos jurisdicciones para ese filtro.
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* VISTA 2: CATÁLOGO DE FUENTES PÚBLICAS (a 1 clic, sin enterrarlas al final de la página) */}
        {view === 'fuentes' && <SourcesCatalog fuentes={fuentes} embedded />}

        {/* VISTA 3: VACÍOS DECLARADOS Y CRITERIO EDITORIAL (sin tarjetas blandas ni checkmarks verdes) */}
        {view === 'criterio' && (
          <section
            aria-label="Vacíos declarados y criterio editorial"
            className="grid gap-10 rounded-[18px] border border-white/85 bg-white/85 p-6 shadow-[0_0_0_1px_rgba(12,29,51,0.07),0_16px_40px_-24px_rgba(12,29,51,0.16)] sm:p-8 lg:grid-cols-2 lg:gap-12"
          >
            <div>
              <h2 className="font-display text-[21px] font-normal leading-tight tracking-[-0.02em] text-ink">
                Vacíos declarados hoy
              </h2>
              <p className="mt-2.5 text-[14px] leading-relaxed text-ink-muted">
                Cuando una empresa o un organismo no publica una capacidad nominal o una serie de
                producción, el dato queda vacío de forma explícita.
              </p>

              <dl className="mt-5 divide-y divide-rule/80 text-[14px] tabular-nums">
                {cobertura.totales.provinciasSinDatos > 0 && (
                  <div className="flex items-baseline justify-between gap-4 py-3">
                    <dt className="text-ink-muted">Jurisdicciones sin cadenas relevadas</dt>
                    <dd className="shrink-0 font-medium text-ink">
                      {cobertura.totales.provinciasSinDatos} de {cobertura.totales.totalProvincias}
                    </dd>
                  </div>
                )}
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-ink-muted">Plantas sin capacidad nominal publicada</dt>
                  <dd className="shrink-0 font-medium text-ink">
                    {cobertura.totales.plantasSinCapacidadPublica} de{' '}
                    {cobertura.totales.plantasGeorreferenciadas}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-ink-muted">Series de producción sin reporte público</dt>
                  <dd className="shrink-0 font-medium text-ink">
                    {cobertura.totales.seriesProduccionSinDatos} registros
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-ink-muted">Series de comercio exterior parciales</dt>
                  <dd className="shrink-0 font-medium text-ink">
                    {cobertura.totales.seriesComexParciales} registros
                  </dd>
                </div>
              </dl>

              {cobertura.totales.provinciasSinDatos === 0 && (
                <p className="mt-4 text-[13px] text-ink-muted">
                  Las {cobertura.totales.totalProvincias} jurisdicciones del país cuentan hoy con
                  cadenas y plantas registradas.
                </p>
              )}
            </div>

            <div className="border-t border-rule/80 pt-7 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <h2 className="font-display text-[21px] font-normal leading-tight tracking-[-0.02em] text-ink">
                Criterio de verificación
              </h2>
              <ol className="mt-4 space-y-4 text-[14px] leading-relaxed text-ink-muted">
                <li className="flex gap-3">
                  <span className="shrink-0 font-medium text-cobalt tabular-nums">1.</span>
                  <span>
                    <strong className="font-medium text-ink">Respaldo primario público.</strong>{' '}
                    Cada cifra remite a un organismo oficial, memoria auditada o reporte técnico
                    con año y enlace directo ({cobertura.totales.fuentesVerificadas} fuentes
                    vigentes).
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="shrink-0 font-medium text-cobalt tabular-nums">2.</span>
                  <span>
                    <strong className="font-medium text-ink">Consistencia de proceso.</strong>{' '}
                    Las rutas químicas, materias primas y partidas aduaneras se cruzan antes de
                    publicar cada cadena industrial.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="shrink-0 font-medium text-cobalt tabular-nums">3.</span>
                  <span>
                    <strong className="font-medium text-ink">Ubicación territorial exacta.</strong>{' '}
                    Cada planta se valida dentro de su departamento oficial del IGN (
                    {cobertura.totales.departamentosConDatos} departamentos activos en el mapa).
                  </span>
                </li>
              </ol>

              <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-rule/80 pt-5 text-[13.5px]">
                <a
                  href="/empresas"
                  className="bencho-press rounded-lg bg-cobalt px-4 py-2 font-medium text-white shadow-2xs transition-colors duration-150 hover:bg-[#0B5688]"
                >
                  Directorio de empresas
                </a>
                <a href="/#mapa" className="font-medium text-ink transition-colors hover:text-cobalt">
                  Explorar el mapa
                </a>
              </div>
            </div>
          </section>
        )}
      </div>
    </MotionConfig>
  );
}
