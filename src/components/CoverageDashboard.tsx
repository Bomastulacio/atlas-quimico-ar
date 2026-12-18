import { useCallback, useMemo, useRef, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { AlertCircle, ArrowRight, CheckCircle2, MapPin, ShieldCheck, X } from './AtlasIcons';
import type { CoberturaDatos, Provincia } from '@/schemas';
import type { CoberturaDetallada } from '@/data';
import { ProvinceFlag } from './ProvinceFlag';

interface CoverageDashboardProps {
  cobertura: CoberturaDetallada;
}

const SPRING_TAB = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
  mass: 0.85,
};

const NIVEL_META: Record<
  CoberturaDatos,
  { label: string; dotClass: string; badgeClass: string }
> = {
  completa: {
    label: 'Completa',
    dotClass: 'bg-emerald-react',
    badgeClass: 'text-emerald-react',
  },
  parcial: {
    label: 'Parcial',
    dotClass: 'bg-cobalt',
    badgeClass: 'text-cobalt',
  },
  baja: {
    label: 'Baja',
    dotClass: 'bg-ochre-metal',
    badgeClass: 'text-ochre-metal',
  },
  sin_datos: {
    label: 'Sin datos',
    dotClass: 'bg-ink-muted',
    badgeClass: 'text-ink-muted',
  },
};

export function CoverageDashboard({ cobertura }: CoverageDashboardProps) {
  const [selectedNivel, setSelectedNivel] = useState<CoberturaDatos | 'todas'>('todas');
  const [selectedRegion, setSelectedRegion] = useState<Provincia['region'] | 'todas'>('todas');
  const jurisdictionsRef = useRef<HTMLElement | null>(null);

  const scrollToJurisdictionsOnMobile = useCallback(() => {
    if (typeof window === 'undefined' || window.innerWidth >= 768) return;
    requestAnimationFrame(() => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      jurisdictionsRef.current?.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  }, []);

  const handleSelectRegion = useCallback(
    (region: Provincia['region'] | 'todas', options?: { scrollOnMobile?: boolean }) => {
      setSelectedRegion((curr) => {
        const next = region === 'todas' || curr === region ? 'todas' : region;
        if (options?.scrollOnMobile && next !== 'todas') {
          scrollToJurisdictionsOnMobile();
        }
        return next;
      });
    },
    [scrollToJurisdictionsOnMobile]
  );

  const filteredProvincias = useMemo(() => {
    return cobertura.provincias.filter((item) => {
      if (selectedNivel !== 'todas' && item.provincia.cobertura_datos !== selectedNivel) {
        return false;
      }
      if (selectedRegion !== 'todas' && item.provincia.region !== selectedRegion) {
        return false;
      }
      return true;
    });
  }, [cobertura.provincias, selectedNivel, selectedRegion]);

  const pctNacional = Math.round(
    (cobertura.totales.provinciasConDatos / cobertura.totales.totalProvincias) * 100
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-8 sm:space-y-10">
        {/* 1. Matriz regional interactiva: expone con claridad qué regiones faltan cubrir */}
        <section aria-labelledby="cobertura-regional-heading">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-4">
            <div>
              <h2
                id="cobertura-regional-heading"
                className="font-display text-[22px] font-normal leading-[1.15] tracking-[-0.022em] text-ink"
              >
                Cobertura por región argentina
              </h2>
              <p className="mt-1 text-[14px] text-ink-muted">
                {cobertura.totales.provinciasSinDatos === 0
                  ? `Las ${cobertura.totales.totalProvincias} jurisdicciones cuentan con cadenas productivas y plantas registradas. Seleccioná una región para filtrar el detalle.`
                  : `Seleccioná una región para filtrar la tabla. Actualmente el atlas cubre ${pctNacional}% del país (${cobertura.totales.provinciasConDatos} de ${cobertura.totales.totalProvincias}).`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSelectRegion('todas')}
              disabled={selectedRegion === 'todas'}
              aria-hidden={selectedRegion === 'todas'}
              className={`inline-flex items-center gap-1.5 text-[13px] font-medium text-cobalt transition-opacity duration-150 ${
                selectedRegion !== 'todas'
                  ? 'cursor-pointer hover:underline opacity-100'
                  : 'pointer-events-none opacity-0'
              }`}
            >
              <X className="h-3.5 w-3.5" />
              <span>Ver todas las regiones</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-5 sm:gap-4 lg:grid-cols-3">
            {cobertura.porRegion.map((reg) => {
              const isSelected = selectedRegion === reg.region;
              const isEmpty = reg.conDatos === 0;
              return (
                <button
                  key={reg.region}
                  type="button"
                  onClick={() => handleSelectRegion(reg.region, { scrollOnMobile: true })}
                  aria-pressed={isSelected}
                  className={`bencho-press flex cursor-pointer flex-col justify-between rounded-lg border p-3.5 text-left transition-colors duration-150 sm:p-5 ${
                    isSelected
                      ? 'border-cobalt bg-cobalt text-white shadow-sm'
                      : 'border-rule bg-white text-ink hover:border-cobalt/60'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2 tabular-nums">
                      <span className="font-display text-[14.5px] font-normal tracking-[-0.015em] sm:text-[16px]">
                        {reg.region}
                      </span>
                      <span
                        className={`shrink-0 whitespace-nowrap text-[12px] font-medium sm:text-[13px] ${
                          isSelected
                            ? 'text-white/90'
                            : isEmpty
                              ? 'text-ink-muted'
                              : 'text-cobalt'
                        }`}
                      >
                        <span className="sm:hidden">
                          {reg.sinDatos === 0 ? `${reg.total} prov.` : `${reg.conDatos}/${reg.total}`}
                        </span>
                        <span className="hidden sm:inline">
                          {reg.sinDatos === 0
                            ? `${reg.total} ${reg.total === 1 ? 'jurisdicción' : 'jurisdicciones'}`
                            : `${reg.conDatos} de ${reg.total} (${reg.porcentaje}%)`}
                        </span>
                      </span>
                    </div>

                    {reg.sinDatos > 0 && (
                      <div
                        className={`mt-2.5 h-1.5 w-full overflow-hidden rounded-full sm:mt-3 ${
                          isSelected ? 'bg-white/20' : 'bg-stone-subtle'
                        }`}
                      >
                        <div
                          className={`h-full rounded-full transition-[width] duration-300 ${
                            isSelected
                              ? 'bg-white'
                              : isEmpty
                                ? 'bg-ink-muted/30'
                                : 'bg-cobalt'
                          }`}
                          style={{ width: `${reg.porcentaje}%` }}
                        />
                      </div>
                    )}
                  </div>

                  <p
                    className={`mt-1.5 text-[11.5px] sm:hidden ${
                      isSelected ? 'text-white/85' : 'text-ink-muted'
                    }`}
                  >
                    {isSelected
                      ? 'Filtro activo · Ver lista ↓'
                      : reg.sinDatos === 0
                        ? `${reg.provinciasConDatos.slice(0, 2).join(', ')}${reg.provinciasConDatos.length > 2 ? '…' : ''}`
                        : `${reg.porcentaje}% cubierta · Ver ↓`}
                  </p>

                  <p
                    className={`mt-2.5 hidden text-[13px] leading-relaxed sm:block ${
                      isSelected ? 'text-white/85' : 'text-ink-muted'
                    }`}
                  >
                    {reg.conDatos > 0
                      ? reg.sinDatos === 0
                        ? reg.provinciasConDatos.join(', ')
                        : `${reg.provinciasConDatos.join(', ')} · Restan ${reg.sinDatos} sin datos.`
                      : `Sin cadenas cargadas todavía (${reg.sinDatos} jurisdicciones en estado sin datos).`}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Tabla filtrable de las 24 jurisdicciones oficiales IGN */}
        <section
          ref={jurisdictionsRef}
          aria-labelledby="tabla-jurisdicciones-heading"
          className="scroll-mt-20"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2
                  id="tabla-jurisdicciones-heading"
                  className="font-display text-[22px] font-normal leading-[1.15] tracking-[-0.022em] text-ink"
                >
                  Detalle por jurisdicción
                </h2>
                {selectedRegion !== 'todas' && (
                  <button
                    type="button"
                    onClick={() => handleSelectRegion('todas')}
                    className="bencho-press inline-flex cursor-pointer items-center gap-1 rounded-sm border border-cobalt/35 bg-[#EBF4FC] px-2.5 py-0.5 text-[12px] font-medium text-cobalt hover:bg-cobalt hover:text-white"
                  >
                    <span>Región {selectedRegion}</span>
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
              <p className="mt-1 text-[14px] text-ink-muted">
                Si una provincia o departamento todavía no cuenta con fuentes primarias verificadas,
                el atlas declara explícitamente su estado sin datos.
              </p>

              {/* Tira de regiones directa sobre la lista en mobile para no tener que subir */}
              <div className="atlas-no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-1 md:hidden">
                <button
                  type="button"
                  onClick={() => handleSelectRegion('todas')}
                  className={`bencho-press shrink-0 whitespace-nowrap cursor-pointer rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                    selectedRegion === 'todas'
                      ? 'border-cobalt bg-cobalt text-white'
                      : 'border-rule bg-stone-bg text-ink-muted'
                  }`}
                >
                  Todas ({cobertura.totales.totalProvincias})
                </button>
                {cobertura.porRegion.map((reg) => {
                  const isActive = selectedRegion === reg.region;
                  return (
                    <button
                      key={reg.region}
                      type="button"
                      onClick={() => handleSelectRegion(reg.region)}
                      className={`bencho-press shrink-0 whitespace-nowrap cursor-pointer rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                        isActive
                          ? 'border-cobalt bg-cobalt text-white'
                          : 'border-rule bg-stone-bg text-ink-muted'
                      }`}
                    >
                      {reg.region} ({reg.total})
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Filtrar jurisdicciones por nivel de cobertura"
              className="atlas-no-scrollbar inline-flex max-w-full flex-nowrap overflow-x-auto rounded-sm bg-stone-subtle p-1 text-[13px] sm:flex-wrap"
            >
              {(
                [
                  { id: 'todas', label: `Todas (${cobertura.totales.totalProvincias})` },
                  { id: 'completa', label: `Completa (${cobertura.resumen.porNivel.completa})` },
                  { id: 'parcial', label: `Parcial (${cobertura.resumen.porNivel.parcial})` },
                  { id: 'baja', label: `Baja (${cobertura.resumen.porNivel.baja})` },
                  { id: 'sin_datos', label: `Sin datos (${cobertura.resumen.porNivel.sin_datos})` },
                ] as const
              ).map((tab) => {
                const isActive = selectedNivel === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedNivel(tab.id)}
                    className={`relative shrink-0 whitespace-nowrap cursor-pointer rounded-full px-3.5 py-1.5 font-medium transition-colors duration-150 ${
                      isActive ? 'text-white' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="cov-level-tab"
                        transition={SPRING_TAB}
                        className="absolute inset-0 rounded-sm bg-cobalt"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vista mobile en tarjetas limpias para evitar la tabla aplastada */}
          <div className="mt-4 space-y-3 md:hidden">
            {filteredProvincias.length > 0 ? (
              filteredProvincias.map((item) => {
                const meta = NIVEL_META[item.provincia.cobertura_datos];
                return (
                  <article
                    key={item.provincia.provincia_id}
                    className="atlas-surface rounded-lg p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-2.5">
                        <ProvinceFlag
                          provinciaId={item.provincia.provincia_id}
                          size="sm"
                          decorative
                          className="mt-0.5"
                        />
                        <div className="min-w-0">
                          <h3 className="font-display text-[15.5px] font-normal leading-snug text-ink">
                            {item.provincia.nombre}
                          </h3>
                          <p className="mt-0.5 text-[11.5px] text-ink-muted tabular-nums">
                            Cód. IGN {item.provincia.provincia_id} · {item.provincia.iso_3166_2} ·{' '}
                            {item.provincia.region}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-stone-bg px-2.5 py-1 text-[12px] font-medium ${meta.badgeClass}`}
                      >
                        <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                        <span>{meta.label}</span>
                      </span>
                    </div>

                    {item.cadenas.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {item.cadenas.map((c) => (
                          <a
                            key={c.producto_id}
                            href={`/productos/${c.producto_id}`}
                            className="bencho-press rounded-sm border border-rule bg-stone-bg px-2.5 py-1 text-[11.5px] font-medium text-ink transition-colors hover:border-cobalt/50 hover:text-cobalt"
                          >
                            {c.nombre}
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2.5 text-[12px] font-medium text-ink-muted">
                        Sin cadenas cargadas todavía.
                      </p>
                    )}

                    <p className="mt-2.5 text-[12.5px] leading-relaxed text-ink-muted">
                      {item.provincia.nota_cobertura ?? 'Sin cadenas productivas cargadas todavía.'}
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-rule/75 pt-2.5 text-[12px] tabular-nums">
                      <span className="text-ink-muted">
                        Deptos: <strong className="font-medium text-ink">{item.departamentosConfiables.length}</strong>{' '}
                        · Plantas: <strong className="font-medium text-ink">{item.plantasCount}</strong>
                      </span>
                      <a
                        href={`/?provincia=${item.provincia.provincia_id}#mapa`}
                        className="bencho-press inline-flex shrink-0 items-center gap-1 font-medium text-cobalt"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        <span>Abrir en mapa</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="atlas-surface rounded-lg px-4 py-8 text-center text-[13.5px] text-ink-muted">
                No hay jurisdicciones con este filtro combinado.
              </div>
            )}
          </div>

          {/* Vista tablet y desktop en tabla completa */}
          <div className="mt-5 hidden overflow-x-auto rounded-lg border border-rule bg-white md:block">
            <table className="w-full border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b border-rule bg-stone-subtle text-[13px] text-ink-muted">
                  <th className="px-4 py-3 font-medium">Jurisdicción</th>
                  <th className="px-4 py-3 font-medium">Región</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium">Cadenas y cobertura</th>
                  <th className="px-4 py-3 text-right font-medium">Deptos</th>
                  <th className="px-4 py-3 text-right font-medium">Plantas</th>
                  <th className="px-4 py-3 text-right font-medium">Mapa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {filteredProvincias.length > 0 ? (
                  filteredProvincias.map((item) => {
                    const meta = NIVEL_META[item.provincia.cobertura_datos];
                    return (
                      <tr key={item.provincia.provincia_id} className="align-top">
                        <td className="px-4 py-3.5">
                          <div className="flex items-start gap-2.5">
                            <ProvinceFlag
                              provinciaId={item.provincia.provincia_id}
                              size="sm"
                              decorative
                              className="mt-0.5"
                            />
                            <div>
                              <p className="font-medium text-ink">{item.provincia.nombre}</p>
                              <p className="mt-0.5 text-[12px] text-ink-muted tabular-nums">
                                Cód. IGN {item.provincia.provincia_id} · {item.provincia.iso_3166_2}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-ink-muted">{item.provincia.region}</td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center gap-2 text-[13px] font-medium ${meta.badgeClass}`}
                          >
                            <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                            <span>{meta.label}</span>
                          </span>
                        </td>
                        <td className="max-w-md px-4 py-3.5">
                          {item.cadenas.length > 0 && (
                            <div className="mb-1.5 flex flex-wrap gap-1.5">
                              {item.cadenas.map((c) => (
                                <a
                                  key={c.producto_id}
                                  href={`/productos/${c.producto_id}`}
                                  className="border border-rule bg-stone-bg px-2 py-0.5 text-[12px] font-medium text-ink transition-colors duration-150 hover:border-ink hover:text-cobalt"
                                >
                                  {c.nombre}
                                </a>
                              ))}
                            </div>
                          )}
                          <p className="text-[13px] text-ink-muted">
                            {item.provincia.nota_cobertura ??
                              'Sin cadenas productivas cargadas todavía.'}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-right tabular-nums text-ink">
                          {item.departamentosConfiables.length}
                        </td>
                        <td className="px-4 py-3.5 text-right tabular-nums text-ink">
                          {item.plantasCount}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <a
                            href={`/?provincia=${item.provincia.provincia_id}#mapa`}
                            className="inline-flex items-center gap-1 text-[13px] font-medium text-cobalt hover:underline"
                          >
                            <MapPin className="h-3.5 w-3.5" />
                            <span>Abrir</span>
                          </a>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-[14px] text-ink-muted">
                      No hay jurisdicciones con cobertura «
                      {selectedNivel === 'todas'
                        ? 'Todas'
                        : NIVEL_META[selectedNivel]?.label ?? selectedNivel}
                      » en este filtro.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* 3. Transparencia de vacíos y auditoría de datos faltantes */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="atlas-surface rounded-lg p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-ochre-metal" />
              <h3 className="font-display text-[16px] font-normal tracking-[-0.015em] text-ink">
                Faltantes declarados explícitamente como sin datos
              </h3>
            </div>
            <p className="mt-2 text-[14px] text-ink-muted">
              Por regla de integridad del proyecto, ningún algoritmo ni editor estima cifras
              faltantes. Cuando un organismo oficial o una memoria auditada no publica un dato,
              queda registrado como <span className="font-medium text-ink">sin datos</span>:
            </p>
            <ul className="mt-4 divide-y divide-rule text-[14px] tabular-nums">
              <li className="flex items-center justify-between gap-4 py-2.5">
                <span className="text-ink-muted">Jurisdicciones todavía sin cadenas relevadas</span>
                <span className="shrink-0 whitespace-nowrap text-right font-medium text-ink">
                  {cobertura.totales.provinciasSinDatos} de {cobertura.totales.totalProvincias}
                </span>
              </li>
              <li className="flex items-center justify-between gap-4 py-2.5">
                <span className="text-ink-muted">Plantas sin capacidad nominal pública oficial</span>
                <span className="shrink-0 whitespace-nowrap text-right font-medium text-ink">
                  {cobertura.totales.plantasSinCapacidadPublica} de{' '}
                  {cobertura.totales.plantasGeorreferenciadas}
                </span>
              </li>
              <li className="flex items-center justify-between gap-4 py-2.5">
                <span className="text-ink-muted">Series de producción sin reporte público oficial</span>
                <span className="shrink-0 whitespace-nowrap text-right font-medium text-ink">
                  {cobertura.totales.seriesProduccionSinDatos} registros
                </span>
              </li>
              <li className="flex items-center justify-between gap-4 py-2.5">
                <span className="text-ink-muted">
                  Series de comercio exterior con algún componente sin reporte
                </span>
                <span className="shrink-0 whitespace-nowrap text-right font-medium text-ink">
                  {cobertura.totales.seriesComexParciales} registros
                </span>
              </li>
            </ul>
          </div>

          <div className="atlas-surface flex flex-col justify-between rounded-lg p-5 sm:p-6">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-react" />
                <h3 className="font-display text-[16px] font-normal tracking-[-0.015em] text-ink">
                  Criterio para pasar una zona a cobertura verificada
                </h3>
              </div>
              <ul className="mt-3 space-y-2.5 text-[14px] text-ink-muted">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-react" />
                  <span>
                    Fuentes primarias oficiales verificadas por organismo, año y enlace público
                    ({cobertura.totales.fuentesVerificadas} fuentes consultadas actualmente).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-react" />
                  <span>
                    Procesos químicos validados por los 6 verificadores deterministas (balance
                    atómico, balance de masa, estequiometría, energía, grafo y comercio exterior).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-react" />
                  <span>
                    Polígonos departamentales IGN incorporados solo donde existen plantas o zonas
                    productivas con respaldo oficial ({cobertura.totales.departamentosConDatos}{' '}
                    departamentos activos).
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-rule pt-4 text-[13px]">
              <a
                href="/empresas"
                className="bencho-press inline-flex items-center gap-2 rounded-sm bg-cobalt px-4 py-2 font-medium text-white transition-colors duration-150 hover:bg-[#0B5688]"
              >
                <span>Ver directorio de empresas</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <a href="/#mapa" className="font-medium text-ink hover:text-cobalt">
                Explorar en el mapa territorial →
              </a>
            </div>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
