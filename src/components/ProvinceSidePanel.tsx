import { memo, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Building2, Crosshair, MapPin, Search, X } from 'lucide-react';
import type { CoberturaDatos, Departamento, Producto } from '@/schemas';
import type { GeoManifest, MapaDepartamentoResumen, MapaProvinciaResumen } from '@/data';
import { CompanyLogo } from './CompanyLogo';
import { ProductIcon } from './ProductIcon';

interface ProvinceSidePanelProps {
  selected: MapaProvinciaResumen | null;
  selectedDepartamento: MapaDepartamentoResumen | null;
  selectedPlantaId?: string | null;
  allProvincias: MapaProvinciaResumen[];
  onSelectProvincia: (provinciaId: string | null) => void;
  onSelectDepartamento: (departamentoId: string | null) => void;
  onSelectPlantaId?: (plantaId: string | null, departamentoId?: string | null) => void;
  onZoomToSelected?: () => void;
  onZoomToDepartamento?: () => void;
  esEjemplo: boolean;
  geoManifest: GeoManifest;
  categoryAccent: (categoria: Producto['categoria']) => string;
}

const PANEL_EASE = [0.22, 1, 0.36, 1] as const;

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
  polo_industrial: { label: 'Polo industrial', color: '#0A42E0' },
  minero: { label: 'Zona minera', color: '#0B7A53' },
  agro: { label: 'Núcleo agroindustrial', color: '#C86A11' },
  energetico: { label: 'Zona energética', color: '#D93025' },
  mixto: { label: 'Zona mixta', color: '#111214' },
};

const REGION_ORDER = ['Todas', 'Pampeana', 'Centro', 'NOA', 'NEA', 'Cuyo', 'Patagonia'] as const;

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

function shortChainLabel(prod: Producto): string {
  switch (prod.producto_id) {
    case 'petroquimica':
      return 'Petroquímica';
    case 'glp-gas-natural':
      return 'GLP y Gas';
    case 'galvanizado-caliente':
      return 'Galvanizado';
    case 'farmoquimica-ifa':
      return 'Farma (IFA)';
    case 'bioetanol-maiz':
      return 'Bioetanol maíz';
    case 'bioetanol-cana':
      return 'Bioetanol caña';
    case 'citricos-limoneno':
      return 'Limoneno';
    case 'resina-colofonia':
      return 'Colofonia';
    case 'tanino-quebracho':
      return 'Tanino';
    case 'aceite-oliva':
      return 'Oliva V.E.';
    case 'celulosa-kraft':
      return 'Celulosa Kraft';
    case 'soda-solvay':
      return 'Soda Solvay';
    case 'cal-industrial':
      return 'Cal industrial';
    case 'sal-industrial':
      return 'Sal industrial';
    case 'cemento-clinker':
      return 'Cemento / Clinker';
    case 'oro-plata':
      return 'Oro y plata';
    case 'urea':
      return 'Urea';
    case 'litio':
      return 'Litio';
    case 'aluminio':
      return 'Aluminio';
    case 'algodon':
      return 'Algodón';
    case 'soja':
      return 'Soja';
    case 'biodiesel':
      return 'Biodiésel';
    case 'polipropileno':
      return 'Polipropileno';
    case 'metanol':
      return 'Metanol';
    default:
      return prod.nombre.split('(')[0]!.trim();
  }
}

export const ProvinceSidePanel = memo(function ProvinceSidePanel({
  selected,
  selectedDepartamento,
  selectedPlantaId = null,
  allProvincias,
  onSelectProvincia,
  onSelectDepartamento,
  onSelectPlantaId,
  onZoomToSelected,
  onZoomToDepartamento,
  esEjemplo,
  geoManifest,
  categoryAccent,
}: ProvinceSidePanelProps) {
  const [query, setQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('Todas');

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
    return indexedActivas.filter(({ item, haystack }) => {
      if (selectedRegion !== 'Todas' && item.provincia.region !== selectedRegion) return false;
      if (q && !haystack.includes(q)) return false;
      return true;
    });
  }, [indexedActivas, query, selectedRegion]);

  return (
    <aside
      aria-label="Ficha de jurisdicción o departamento seleccionado"
      className="flex h-full min-h-0 flex-col bg-stone-surface"
    >
      <AnimatePresence initial={false} mode="wait">
        {selectedDepartamento ? (
          <motion.div
            key={`dept-${selectedDepartamento.departamento.departamento_id}`}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2, ease: PANEL_EASE }}
            className="flex h-full min-h-0 flex-col max-h-[620px] lg:max-h-none"
          >
            <div className="shrink-0">
              {/* Filete superior según tipo de zona productiva */}
              <div
                className="h-1 w-full transition-colors duration-200"
                style={{
                  backgroundColor:
                    TIPO_ZONA_META[selectedDepartamento.departamento.tipo_zona]?.color ?? '#111214',
                }}
              />

              {/* Breadcrumb de retorno a la provincia padre */}
              <div className="flex items-center justify-between gap-2 border-b border-rule bg-stone-bg px-6 py-2.5 text-[13px]">
                <button
                  type="button"
                  onClick={() => onSelectDepartamento(null)}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-ink transition-colors duration-150 hover:text-cobalt"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Volver a {selectedDepartamento.provincia.nombre}</span>
                </button>
                <span className="text-ink-muted">Departamento</span>
              </div>

              {/* Cabecera departamental */}
              <div className="flex items-start justify-between gap-4 border-b border-rule px-6 py-5">
                <div>
                  <h2 className="font-display text-[20px] font-medium leading-[1.18] tracking-[-0.02em] text-ink">
                    {selectedDepartamento.departamento.nombre}
                  </h2>
                  <p className="mt-1.5 text-[13px] text-ink-muted tabular-nums">
                    {selectedDepartamento.provincia.nombre} ·{' '}
                    {TIPO_ZONA_META[selectedDepartamento.departamento.tipo_zona]?.label ??
                      selectedDepartamento.departamento.tipo_zona}{' '}
                    · Georef {selectedDepartamento.departamento.departamento_id}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  {onZoomToDepartamento && (
                    <button
                      type="button"
                      onClick={onZoomToDepartamento}
                      title="Acercar a este departamento"
                      aria-label="Acercar a este departamento"
                      className="cursor-pointer p-2 text-ink-muted transition-colors duration-150 hover:bg-stone-subtle hover:text-ink"
                    >
                      <Crosshair className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectProvincia(null)}
                    aria-label="Volver al resumen nacional"
                    className="cursor-pointer p-2 text-ink-muted transition-colors duration-150 hover:bg-ink hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

              <div className="min-h-0 flex-1 divide-y divide-rule overflow-y-auto overscroll-contain px-6">
                {/* Cobertura y nota departamental */}
                {(() => {
                  const cov = COBERTURA_META[selectedDepartamento.departamento.cobertura_datos];
                  return (
                    <div className="py-5">
                      <div className="flex items-center justify-between gap-2 text-[13px]">
                        <span className="inline-flex items-center gap-2 font-medium text-ink">
                          <span className={`h-2 w-2 rounded-full ${cov.dotClass}`} />
                          {cov.label}
                        </span>
                        <span className="font-medium text-emerald-react">Datos confiables</span>
                      </div>
                      <p className="mt-2 text-[14px] text-ink-muted">
                        {selectedDepartamento.departamento.nota_cobertura ?? cov.fallback}
                      </p>
                    </div>
                  );
                })()}

                {/* Cadenas presentes en el departamento */}
                <div className="py-5">
                  <div className="flex items-baseline justify-between text-[13px] font-medium text-ink-muted">
                    <span>Cadenas en este departamento</span>
                    <span className="tabular-nums text-ink">
                      {selectedDepartamento.productos.length}
                    </span>
                  </div>
                  <ul className="mt-4 divide-y divide-rule">
                    {selectedDepartamento.productos.map((prod) => {
                      const accent = categoryAccent(prod.categoria);
                      return (
                        <li key={prod.producto_id} className="py-4 first:pt-0 last:pb-0">
                          <div className="flex items-start gap-3.5">
                            <span
                              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center text-white"
                              style={{ backgroundColor: accent }}
                            >
                              <ProductIcon iconId={prod.icono_id} size={18} />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h3 className="text-[15px] font-medium text-ink">
                                  {prod.nombre}
                                </h3>
                                {prod.formula_quimica && (
                                  <span className="text-[13px] font-medium text-ink-muted tabular-nums">
                                    {prod.formula_quimica}
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-[14px] text-ink-muted">
                                {prod.descripcion_corta}
                              </p>
                              {(selectedDepartamento.rutasPorProducto?.[prod.producto_id]?.length ?? 0) > 0 && (
                                <div className="mt-2.5 border border-rule bg-stone-bg px-3 py-2">
                                  <p className="text-[11px] font-medium tracking-[0.06em] text-ink-muted uppercase">
                                    Ruta tecnológica en este departamento
                                  </p>
                                  <ul className="mt-1.5 space-y-1.5">
                                    {selectedDepartamento.rutasPorProducto[prod.producto_id].map((ruta) => (
                                      <li key={ruta.procesoId} className="text-[12px] text-ink">
                                        <span className="font-medium">{ruta.etiquetaCorta}</span>
                                        <span className="block text-[11px] text-ink-muted">
                                          {ruta.detalle}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              {prod.estado_mvp === 'validado' && (() => {
                                const rutas = selectedDepartamento.rutasPorProducto?.[prod.producto_id] ?? [];
                                const firstRuta = rutas[0]?.procesoId;
                                const targetHref = firstRuta
                                  ? `/productos/${prod.producto_id}?ruta=${firstRuta}#diagrama`
                                  : `/productos/${prod.producto_id}`;
                                return (
                                  <div className="mt-3 flex flex-wrap gap-2">
                                    <a
                                      href={targetHref}
                                      className="bencho-press inline-flex items-center gap-2 bg-ink px-3.5 py-2 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-cobalt"
                                    >
                                      <span>
                                        {rutas.length > 1
                                          ? 'Explorar rutas y PFDs'
                                          : 'Abrir ficha completa y diagrama'}
                                      </span>
                                      <ArrowRight className="h-3.5 w-3.5" />
                                    </a>
                                    {rutas.length > 1 &&
                                      rutas.map((ruta) => (
                                        <a
                                          key={ruta.procesoId}
                                          href={`/productos/${prod.producto_id}?ruta=${ruta.procesoId}#diagrama`}
                                          className="bencho-press inline-flex items-center border border-rule bg-stone-surface px-2.5 py-2 text-[12px] font-medium text-ink transition-colors duration-150 hover:border-cobalt hover:text-cobalt"
                                        >
                                          {ruta.etiquetaCorta}
                                        </a>
                                      ))}
                                  </div>
                                );
                              })()}
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Plantas georreferenciadas dentro del departamento */}
                {selectedDepartamento.plantas.length > 0 && (
                  <div className="py-5">
                    <div className="flex items-center justify-between gap-2 text-[13px] font-medium text-ink-muted">
                      <span className="inline-flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-ink" />
                        <span>
                          Fábricas y plantas en {selectedDepartamento.departamento.nombre} (
                          {selectedDepartamento.plantas.length})
                        </span>
                      </span>
                      {selectedDepartamento.plantas.length > 1 && (
                        <span className="text-[12px] text-cobalt">Ubicadas en mapa real</span>
                      )}
                    </div>
                    <ul className="mt-3 space-y-2.5">
                      {selectedDepartamento.plantas.map((pl) => {
                        const isPlSelected = selectedPlantaId === pl.planta_id;
                        const prodPl = selectedDepartamento.productos.find(
                          (p) => p.producto_id === pl.producto_id
                        );
                        const plAccent = prodPl ? categoryAccent(prodPl.categoria) : '#0A42E0';
                        return (
                          <li key={pl.planta_id}>
                            <div
                              onClick={() =>
                                onSelectPlantaId?.(
                                  isPlSelected ? null : pl.planta_id,
                                  pl.departamento_id
                                )
                              }
                              className={`cursor-pointer border p-3 transition-colors duration-150 ${isPlSelected
                                ? 'border-cobalt bg-stone-bg ring-1 ring-cobalt'
                                : 'border-rule bg-stone-bg/60 hover:border-ink'
                                }`}
                            >
                              <div className="flex items-start justify-between gap-2.5">
                                <div className="flex items-start gap-2.5">
                                  <CompanyLogo
                                    empresaId={pl.empresa_id}
                                    empresaNombre={pl.empresaNombre}
                                    size="sm"
                                    accentColor={plAccent}
                                    fallbackIconId={prodPl?.icono_id}
                                    className="mt-0.5"
                                  />
                                  <div>
                                    <p className="text-[14px] font-medium text-ink">{pl.nombre}</p>
                                    <p className="mt-0.5 text-[12.5px] text-ink-muted tabular-nums">
                                      {pl.localidad} · {pl.empresaNombre ?? 'Operador registrado'}
                                    </p>
                                  </div>
                                </div>
                              </div>
                              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-rule/70 pt-2 text-[12px] text-ink-muted tabular-nums">
                                <span>
                                  Capacidad:{' '}
                                  {pl.capacidad.estado === 'dato'
                                    ? `${pl.capacidad.valor.toLocaleString('es-AR')} ${pl.capacidad.unidad}`
                                    : 'Sin datos públicos'}
                                </span>
                                <a
                                  href={`/productos/${pl.producto_id}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 font-medium text-cobalt hover:underline"
                                >
                                  <span>Ver planta 3D</span>
                                  <ArrowRight className="h-3 w-3" />
                                </a>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                <div className="py-4 text-[13px] text-ink-muted">
                  Los departamentos con plantas verificadas se elevan en relieve 3D cromático sobre
                  los partidos vecinos de referencia cartográfica.
                </div>
              </div>

            <div className="shrink-0 border-t border-rule px-6 py-3 text-[12.5px] text-ink-muted tabular-nums">
              Límites departamentales: IGN / API Georef v2.0 (
              {geoManifest.departamentos_oficial?.fecha_descarga ?? geoManifest.fecha_descarga})
            </div>
          </motion.div>
        ) : selected ? (
          <motion.div
            key={selected.provincia.provincia_id}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2, ease: PANEL_EASE }}
            className="flex h-full min-h-0 flex-col max-h-[620px] lg:max-h-none"
          >
            <div className="shrink-0">
              {/* Filete superior de ruptura cromática según cadena dominante */}
              <div
                className="h-1 w-full transition-colors duration-200"
                style={{
                  backgroundColor: selected.dominante
                    ? categoryAccent(selected.dominante.categoria)
                    : '#111214',
                }}
              />

              {/* Cabecera limpia sin chips decorativos */}
              <div className="flex items-start justify-between gap-4 border-b border-rule px-6 py-5">
                <div>
                  <h2 className="font-display text-[20px] font-medium leading-[1.18] tracking-[-0.02em] text-ink">
                    {selected.provincia.nombre}
                  </h2>
                  <p className="mt-1.5 text-[13px] text-ink-muted tabular-nums">
                    Región {selected.provincia.region} · Código Georef{' '}
                    {selected.provincia.provincia_id} ({selected.provincia.iso_3166_2})
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  {onZoomToSelected && (
                    <button
                      type="button"
                      onClick={onZoomToSelected}
                      title="Acercar a esta provincia"
                      aria-label="Acercar a esta provincia"
                      className="cursor-pointer p-2 text-ink-muted transition-colors duration-150 hover:bg-stone-subtle hover:text-ink"
                    >
                      <Crosshair className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectProvincia(null)}
                    aria-label="Volver al resumen nacional"
                    className="cursor-pointer p-2 text-ink-muted transition-colors duration-150 hover:bg-ink hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

              <div className="min-h-0 flex-1 divide-y divide-rule overflow-y-auto overscroll-contain px-6">
                {/* Cobertura de datos con jerarquía tipográfica pura */}
                {(() => {
                  const cov = COBERTURA_META[selected.provincia.cobertura_datos];
                  return (
                    <div className="py-5">
                      <div className="flex items-center justify-between gap-2 text-[13px]">
                        <span className="inline-flex items-center gap-2 font-medium text-ink">
                          <span className={`h-2 w-2 rounded-full ${cov.dotClass}`} />
                          {cov.label}
                        </span>
                        {selected.provincia.cobertura_datos === 'completa' ? (
                          <span className="font-medium text-emerald-react">Fuentes oficiales</span>
                        ) : (
                          esEjemplo && <span className="text-ink-muted">Pendiente Etapa 6</span>
                        )}
                      </div>
                      <p className="mt-2 text-[14px] text-ink-muted">
                        {selected.provincia.nota_cobertura ?? cov.fallback}
                      </p>
                    </div>
                  );
                })()}

                {/* Departamentos con datos confiables (interactivos: abren zoom y ficha departamental) */}
                {selected.departamentosConfiables.length > 0 && (
                  <div className="py-5">
                    <div className="flex items-center justify-between gap-2 text-[13px] font-medium text-ink-muted">
                      <span className="inline-flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-ink" />
                        <span>Departamentos con datos ({selected.departamentosConfiables.length})</span>
                      </span>
                      <span className="text-[13px] text-ink-muted">Click para acercar</span>
                    </div>
                    <ul className="mt-3 space-y-2">
                      {selected.departamentosConfiables.map((d) => {
                        const zm = TIPO_ZONA_META[d.tipo_zona];
                        return (
                          <li key={d.departamento_id}>
                            <button
                              type="button"
                              onClick={() => onSelectDepartamento(d.departamento_id)}
                              className="group flex w-full cursor-pointer items-center justify-between gap-3 border border-rule bg-stone-bg px-3.5 py-2.5 text-left transition-colors duration-150 hover:border-ink hover:bg-stone-surface"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span
                                    className="inline-block h-2 w-2 shrink-0 rounded-full"
                                    style={{ backgroundColor: zm?.color ?? '#111214' }}
                                  />
                                  <span className="truncate text-[14px] font-medium text-ink group-hover:text-cobalt">
                                    {d.nombre}
                                  </span>
                                </div>
                                <p className="mt-0.5 text-[13px] text-ink-muted tabular-nums">
                                  {zm?.label ?? d.tipo_zona} · Georef {d.departamento_id}
                                </p>
                              </div>
                              <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-cobalt" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {/* Cadenas productivas de la jurisdicción */}
                <div className="py-5">
                  <div className="flex items-baseline justify-between text-[13px] font-medium text-ink-muted">
                    <span>Cadenas y productos</span>
                    <span className="tabular-nums text-ink">
                      {selected.dominante ? 1 + selected.secundarios.length : 0}
                    </span>
                  </div>

                  {selected.dominante ? (
                    <ul className="mt-4 divide-y divide-rule">
                      {[selected.dominante, ...selected.secundarios].map((prod, index) => {
                        const rel = selected.relaciones.find(
                          (r) => r.producto_id === prod.producto_id
                        );
                        const accent = categoryAccent(prod.categoria);
                        const isDom = index === 0;

                        return (
                          <li key={prod.producto_id} className="py-4 first:pt-0 last:pb-0">
                            <div className="flex items-start gap-3.5">
                              <span
                                className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center text-white"
                                style={{ backgroundColor: isDom ? accent : '#111214' }}
                              >
                                <ProductIcon iconId={prod.icono_id} size={18} />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                  <h3 className="text-[15px] font-medium text-ink">
                                    {prod.nombre}
                                  </h3>
                                  {prod.formula_quimica && (
                                    <span className="text-[13px] font-medium text-ink-muted tabular-nums">
                                      {prod.formula_quimica}
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 text-[14px] text-ink-muted">
                                  {prod.descripcion_corta}
                                </p>
                                {rel && (
                                  <p className="mt-2 text-[13px] text-ink-muted tabular-nums">
                                    {isDom ? 'Producto dominante' : 'Cadena secundaria'} ·{' '}
                                    {ROL_LABEL[rel.rol_en_cadena] ?? rel.rol_en_cadena} · Año{' '}
                                    {rel.procedencia.anio}
                                  </p>
                                )}
                                {(selected.rutasPorProducto?.[prod.producto_id]?.length ?? 0) > 0 && (
                                  <div className="mt-2.5 border border-rule bg-stone-bg px-3 py-2">
                                    <p className="text-[11px] font-medium tracking-[0.06em] text-ink-muted uppercase">
                                      Ruta tecnológica en {selected.provincia.nombre}
                                    </p>
                                    <ul className="mt-1.5 space-y-1.5">
                                      {selected.rutasPorProducto[prod.producto_id].map((ruta) => (
                                        <li key={ruta.procesoId} className="text-[12px] text-ink">
                                          <span className="font-medium">{ruta.etiquetaCorta}</span>
                                          <span className="block text-[11px] text-ink-muted">
                                            {ruta.detalle}
                                          </span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                                {prod.estado_mvp === 'validado' && (() => {
                                  const rutas = selected.rutasPorProducto?.[prod.producto_id] ?? [];
                                  const firstRuta = rutas[0]?.procesoId;
                                  const targetHref = firstRuta
                                    ? `/productos/${prod.producto_id}?ruta=${firstRuta}#diagrama`
                                    : `/productos/${prod.producto_id}`;
                                  return (
                                    <div className="mt-3 flex flex-wrap gap-2">
                                      <a
                                        href={targetHref}
                                        className="bencho-press inline-flex items-center gap-2 bg-ink px-3.5 py-2 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-cobalt"
                                      >
                                        <span>
                                          {rutas.length > 1
                                            ? 'Explorar rutas y PFDs'
                                            : 'Abrir ficha completa y diagrama'}
                                        </span>
                                        <ArrowRight className="h-3.5 w-3.5" />
                                      </a>
                                      {rutas.length > 1 &&
                                        rutas.map((ruta) => (
                                          <a
                                            key={ruta.procesoId}
                                            href={`/productos/${prod.producto_id}?ruta=${ruta.procesoId}#diagrama`}
                                            className="bencho-press inline-flex items-center border border-rule bg-stone-surface px-2.5 py-2 text-[12px] font-medium text-ink transition-colors duration-150 hover:border-cobalt hover:text-cobalt"
                                          >
                                            {ruta.etiquetaCorta}
                                          </a>
                                        ))}
                                    </div>
                                  );
                                })()}
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="mt-3 text-[15px] text-ink-muted">
                      Esta provincia no tiene cadenas productivas cargadas todavía. Nunca estimamos
                      cifras faltantes: cuando se incorporen fuentes oficiales aparecerán en este
                      panel.
                    </p>
                  )}
                </div>

                {/* Plantas georreferenciadas */}
                {selected.plantas.length > 0 && (
                  <div className="py-5">
                    <div className="flex items-center justify-between gap-2 text-[13px] font-medium text-ink-muted">
                      <span className="inline-flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-ink" />
                        <span>Fábricas registradas en la provincia ({selected.plantas.length})</span>
                      </span>
                      <span className="text-[12px] text-ink-muted">Click para enfocar</span>
                    </div>
                    <ul className="mt-3 space-y-2.5">
                      {selected.plantas.map((pl) => {
                        const isPlSelected = selectedPlantaId === pl.planta_id;
                        const allProdsProv = selected.dominante
                          ? [selected.dominante, ...selected.secundarios]
                          : [];
                        const prodPl = allProdsProv.find((p) => p.producto_id === pl.producto_id);
                        const plAccent = prodPl ? categoryAccent(prodPl.categoria) : '#0A42E0';
                        return (
                          <li key={pl.planta_id}>
                            <div
                              onClick={() =>
                                onSelectPlantaId?.(pl.planta_id, pl.departamento_id)
                              }
                              className={`cursor-pointer border p-3 transition-colors duration-150 ${isPlSelected
                                ? 'border-cobalt bg-stone-bg ring-1 ring-cobalt'
                                : 'border-rule bg-stone-bg/60 hover:border-ink'
                                }`}
                            >
                              <div className="flex items-start gap-2.5">
                                <CompanyLogo
                                  empresaId={pl.empresa_id}
                                  empresaNombre={pl.empresaNombre}
                                  size="sm"
                                  accentColor={plAccent}
                                  fallbackIconId={prodPl?.icono_id}
                                  className="mt-0.5"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-[14px] font-medium text-ink">{pl.nombre}</p>
                                  <p className="mt-0.5 text-[12.5px] text-ink-muted tabular-nums">
                                    {pl.localidad} · {pl.empresaNombre ?? 'Operador registrado'}
                                  </p>
                                </div>
                              </div>
                              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-rule/70 pt-2 text-[12px] text-ink-muted tabular-nums">
                                <span>
                                  Capacidad:{' '}
                                  {pl.capacidad.estado === 'dato'
                                    ? `${pl.capacidad.valor.toLocaleString('es-AR')} ${pl.capacidad.unidad}`
                                    : 'Sin datos públicos'}
                                </span>
                                <a
                                  href={`/productos/${pl.producto_id}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 font-medium text-cobalt hover:underline"
                                >
                                  <span>Ver planta 3D</span>
                                  <ArrowRight className="h-3 w-3" />
                                </a>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>

            <div className="shrink-0 border-t border-rule px-6 py-3 text-[12.5px] text-ink-muted tabular-nums">
              Límites oficiales IGN / API Georef v2.0 ({geoManifest.fecha_descarga})
            </div>
          </motion.div>
        ) : (
          /* Estado inicial del panel: explorador compacto con buscador por provincia, región o cadena */
          <motion.div
            key="overview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: PANEL_EASE }}
            className="flex h-full max-h-[640px] min-h-0 flex-col lg:max-h-none"
          >
            {/* Cabecera compacta + cobertura + buscador + filtros de región */}
            <div className="shrink-0 space-y-3 border-b border-rule px-5 py-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-[19px] font-medium leading-[1.15] tracking-[-0.02em] text-ink">
                    Explorá el territorio
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-ink-muted tabular-nums">
                    {activas.length} de {allProvincias.length} jurisdicciones · {totalDeptosConfiables}{' '}
                    deptos verificados
                    {sinDatosCount > 0 ? ` · ${sinDatosCount} sin datos` : ''}
                  </p>
                </div>
                <a
                  href="/cobertura"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-rule bg-stone-bg px-2.5 py-1 text-[11.5px] font-medium text-cobalt transition-colors duration-150 hover:border-cobalt"
                >
                  <span>Cobertura</span>
                  <ArrowRight className="h-3 w-3" />
                </a>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-subtle">
                <div
                  className="h-full rounded-full bg-cobalt transition-all duration-300"
                  style={{ width: `${(activas.length / allProvincias.length) * 100}%` }}
                />
              </div>

              {/* Buscador instantáneo en vivo */}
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

              {/* Filtros compactos por región */}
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

            {/* Lista scrolleable compacta con cadenas visibles por provincia */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3">
              {filteredActivas.length > 0 ? (
                <ul className="space-y-2">
                  {filteredActivas.map(({ item, allProds }) => {
                    const dom = item.dominante!;
                    const domAccent = categoryAccent(dom.categoria);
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
                          className="group flex w-full cursor-pointer flex-col gap-2 rounded-xl border border-rule/90 bg-[#F6FAFE] p-2.5 text-left transition-colors duration-150 hover:border-cobalt/55 hover:bg-white hover:shadow-[0_10px_24px_-14px_rgba(14,107,168,0.28)]"
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-stone-subtle text-ink transition-colors duration-150 group-hover:bg-[var(--hover-accent)] group-hover:text-white"
                                style={{ ['--hover-accent' as string]: domAccent }}
                              >
                                <ProductIcon iconId={dom.icono_id} size={14} />
                              </span>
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
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-cobalt" />
                          </div>

                          {/* Chips legibles de cadenas que produce la jurisdicción */}
                          <div className="flex flex-wrap items-center gap-1 pl-9.5">
                            {shownProds.map((p) => (
                              <span
                                key={p.producto_id}
                                className="inline-flex items-center gap-1 rounded-md border border-rule/80 bg-white px-1.5 py-0.5 text-[11px] font-medium text-ink"
                              >
                                <span
                                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                                  style={{ backgroundColor: categoryAccent(p.categoria) }}
                                />
                                <span>{shortChainLabel(p)}</span>
                              </span>
                            ))}
                            {extraCount > 0 && (
                              <span className="rounded-md border border-rule bg-stone-subtle px-1.5 py-0.5 text-[11px] font-medium text-ink-muted tabular-nums">
                                +{extraCount}
                              </span>
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="rounded-xl border border-rule bg-stone-bg p-5 text-center">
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

            <div className="shrink-0 border-t border-rule px-5 py-3 text-[12.5px] text-ink-muted">
              Mapa bicontinental según Ley 26.651 · {geoManifest.organismo}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
});
