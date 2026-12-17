import { useEffect, useMemo, useState } from 'react';
import type { ProcesoRouteMeta } from '@/data/productPageConfig';
import type { VinculoB2B } from '@/schemas';

export interface FocusUnidadRef {
  unidad_id: string;
  proceso_id: string;
  nombre_unidad: string;
  rol_unidad: 'principal' | 'integrada' | 'subproducto' | 'servicios';
  capacidadTexto: string | null;
  anio: number;
  cita: string;
  fuente_id: string;
}

export interface FocusVinculoRef {
  vinculo_id: string;
  direccion: 'proveedor' | 'cliente';
  contraparte_id: string;
  contraparte_nombre: string;
  tipo_vinculo: VinculoB2B['tipo_vinculo'];
  insumo_o_servicio: string;
  volumenTexto: string | null;
  fuente_id: string;
}

export interface FocusPlantaDetail {
  planta_id: string;
  nombre: string;
  localidad: string;
  provinciaNombre: string;
  empresa_id: string;
  empresaNombre: string;
  empresaHechos: string | null;
  empresaWeb: string | null;
  capacidadTexto: string | null;
  hasExact3D: boolean;
  preferredProcesoId: string | null;
  unidades: FocusUnidadRef[];
  vinculos: FocusVinculoRef[];
  fuenteIds: string[];
}

export interface FocusProcesoDetail {
  proceso_id: string;
  nombre: string;
  ruta_tecnologica: string;
  descripcion: string;
  pfdNotaMetodologica: string | null;
  meta?: ProcesoRouteMeta;
  fuenteIds: string[];
}

interface ProductFocusDetailsProps {
  productoId: string;
  productoNombre: string;
  plantas: FocusPlantaDetail[];
  procesos: FocusProcesoDetail[];
  /** Si el ensayo MDX de la cadena corresponde solo a determinadas rutas (vacío = aplica a toda la cadena) */
  essayProcesoIds?: string[];
  totalFuentesCount: number;
}

const ROL_LABEL: Record<FocusUnidadRef['rol_unidad'], string> = {
  principal: 'Unidad principal',
  integrada: 'Integrada',
  subproducto: 'Subproducto',
  servicios: 'Servicios / logística',
};

const TIPO_B2B_LABEL: Record<VinculoB2B['tipo_vinculo'], string> = {
  energia_electrica: 'Energía y vapor',
  suministro_insumo: 'Suministro industrial',
  logistica_ducto: 'Ducto / transporte',
  logistica_puerto: 'Terminal portuaria',
  ingenieria_montaje: 'Ingeniería y montaje',
  comercializacion_producto: 'Comercialización',
};

function readFocusFromLocation(): {
  plantaId: string | null;
  rutaId: string | null;
  empresaId: string | null;
} {
  if (typeof window === 'undefined') {
    return { plantaId: null, rutaId: null, empresaId: null };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    plantaId: params.get('planta'),
    rutaId: params.get('ruta'),
    empresaId: params.get('empresa'),
  };
}

export function ProductFocusDetails({
  productoId,
  productoNombre,
  plantas,
  procesos,
  essayProcesoIds,
  totalFuentesCount,
}: ProductFocusDetailsProps) {
  // Estado inicial idéntico al SSR para evitar React hydration mismatch (#418); sincroniza en useEffect
  const [focus, setFocus] = useState<{
    plantaId: string | null;
    rutaId: string | null;
    empresaId: string | null;
  }>({ plantaId: null, rutaId: null, empresaId: null });
  const [showAllComex, setShowAllComex] = useState(false);
  const [showAllFuentes, setShowAllFuentes] = useState(false);

  useEffect(() => {
    const sync = () => {
      setFocus(readFocusFromLocation());
      setShowAllComex(false);
      setShowAllFuentes(false);
    };
    const onRouteChange = (ev: Event) => {
      const detail = (ev as CustomEvent<{ procesoId?: string | null; plantaId?: string | null }>).detail;
      setShowAllComex(false);
      setShowAllFuentes(false);
      if (detail && 'procesoId' in detail) {
        const nextRuta = detail.procesoId ?? null;
        const nextPlanta = detail.plantaId ?? null;
        setFocus((prev) => ({
          plantaId: nextPlanta,
          rutaId: nextRuta,
          empresaId: nextPlanta ? prev.empresaId : null,
        }));
      } else {
        setFocus(readFocusFromLocation());
      }
    };
    sync();
    window.addEventListener('popstate', sync);
    window.addEventListener('atlas:route-change', onRouteChange);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('atlas:route-change', onRouteChange);
    };
  }, []);

  const resolved = useMemo(() => {
    const { plantaId, rutaId, empresaId } = focus;

    let activePlanta = plantaId ? (plantas.find((p) => p.planta_id === plantaId) ?? null) : null;
    const activeProceso = rutaId
      ? (procesos.find((pr) => pr.proceso_id === rutaId) ?? null)
      : activePlanta?.preferredProcesoId
        ? (procesos.find((pr) => pr.proceso_id === activePlanta!.preferredProcesoId) ?? null)
        : null;

    if (!activePlanta && activeProceso) {
      const matchingByRoute = plantas.filter((p) => p.preferredProcesoId === activeProceso.proceso_id);
      if (matchingByRoute.length === 1) {
        activePlanta = matchingByRoute[0]!;
      } else if (empresaId) {
        const matchEmp = matchingByRoute.filter((p) => p.empresa_id === empresaId);
        if (matchEmp.length === 1) activePlanta = matchEmp[0]!;
      }
    }

    if (!activePlanta && empresaId) {
      const matchingByEmp = plantas.filter((p) => p.empresa_id === empresaId);
      if (matchingByEmp.length === 1) {
        activePlanta = matchingByEmp[0]!;
      }
    }

    const effectiveProceso =
      activeProceso ??
      (activePlanta?.preferredProcesoId
        ? (procesos.find((pr) => pr.proceso_id === activePlanta!.preferredProcesoId) ?? null)
        : null) ??
      (procesos.length === 1 ? procesos[0]! : null);

    const mode: 'planta' | 'ruta' | 'cadena' = activePlanta
      ? 'planta'
      : activeProceso && procesos.length > 1
        ? 'ruta'
        : 'cadena';

    // Determinar si el comercio exterior nacional pertenece a otra rama tecnológica
    const isUnrelatedNationalComex =
      mode !== 'cadena' &&
      effectiveProceso !== null &&
      ((productoId === 'petroquimica' &&
        effectiveProceso.proceso_id !== 'petroquimica-steam-cracking-polietileno' &&
        effectiveProceso.proceso_id !== 'petroquimica-cloro-alcali-pvc') ||
        (productoId === 'glp-gas-natural' &&
          effectiveProceso.proceso_id === 'glp-tratamiento-crudo-vaca-muerta'));

    // Determinar si el ensayo MDX estático corresponde a la ruta/planta enfocada
    const hideStaticEssay =
      mode !== 'cadena' &&
      Boolean(essayProcesoIds && essayProcesoIds.length > 0) &&
      Boolean(effectiveProceso && !essayProcesoIds!.includes(effectiveProceso.proceso_id));

    // Determinar si el boceto 3D pertenece a otra tecnología/planta
    const hideAnatomy3D =
      mode === 'planta' && activePlanta !== null && !activePlanta.hasExact3D;

    // Fuentes relevantes al foco activo
    const activeFuenteIds = new Set<string>();
    if (activePlanta) {
      for (const fid of activePlanta.fuenteIds) activeFuenteIds.add(fid);
    }
    if (effectiveProceso) {
      for (const fid of effectiveProceso.fuenteIds) activeFuenteIds.add(fid);
    }

    return {
      mode,
      activePlanta,
      activeProceso: effectiveProceso,
      isUnrelatedNationalComex,
      hideStaticEssay,
      hideAnatomy3D,
      activeFuenteIds,
    };
  }, [focus, plantas, procesos, productoId, essayProcesoIds]);

  // Sincronización limpia de secciones hermanas en [slug].astro según Modo Foco
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const {
      mode,
      activePlanta,
      activeProceso,
      isUnrelatedNationalComex,
      hideStaticEssay,
      hideAnatomy3D,
      activeFuenteIds,
    } = resolved;

    // 1) Boceto 3D (#anatomia) y su enlace de anclaje
    const anatomyEl = document.getElementById('anatomia');
    if (anatomyEl) {
      anatomyEl.hidden = hideAnatomy3D;
    }
    const anatomyNav = document.querySelector<HTMLElement>('a[href="#anatomia"]');
    if (anatomyNav) {
      anatomyNav.hidden = hideAnatomy3D;
    }

    // 2) Ensayo MDX (#ensayo-cadena)
    const essayEl = document.getElementById('ensayo-cadena');
    if (essayEl) {
      essayEl.hidden = hideStaticEssay;
    }

    // 3) Sección Producción y Comercio Exterior (#datos) y su enlace de anclaje
    const hideDatos = isUnrelatedNationalComex && !showAllComex;
    const datosEl = document.getElementById('datos');
    if (datosEl) {
      datosEl.hidden = hideDatos;
    }
    const datosNav = document.querySelector<HTMLElement>('a[href="#datos"]');
    if (datosNav) {
      datosNav.hidden = hideDatos;
    }

    // 4) Tarjetas de Plantas (#empresas): subir la planta/ruta enfocada al primer lugar
    const empresasHeading = document.querySelector<HTMLElement>('[data-empresas-heading]');
    if (empresasHeading) {
      if (mode === 'planta' && activePlanta) {
        empresasHeading.textContent = `Planta seleccionada y otras plantas de la cadena (${plantas.length})`;
      } else if (mode === 'ruta' && activeProceso) {
        empresasHeading.textContent = `Plantas de ${activeProceso.meta?.etiquetaCorta ?? activeProceso.nombre} y resto de la cadena (${plantas.length})`;
      } else {
        empresasHeading.textContent = `Plantas industriales y empresas operadoras (${plantas.length})`;
      }
    }

    const cards = document.querySelectorAll<HTMLElement>('[data-planta-card]');
    cards.forEach((card) => {
      const cardPlantaId = card.dataset.plantaCard;
      const cardProcesoId = card.dataset.procesoCard;
      const isFocusedPlanta = mode === 'planta' && activePlanta?.planta_id === cardPlantaId;
      const isFocusedRoute =
        mode === 'ruta' && activeProceso && cardProcesoId === activeProceso.proceso_id;

      card.style.order = isFocusedPlanta ? '-2' : isFocusedRoute ? '-1' : '';
      card.classList.toggle('border-cobalt', Boolean(isFocusedPlanta || isFocusedRoute));
      card.classList.toggle('ring-1', Boolean(isFocusedPlanta));
      card.classList.toggle('ring-cobalt/25', Boolean(isFocusedPlanta));

      const focusLink = card.querySelector<HTMLElement>('[data-focus-planta-link]');
      if (focusLink) {
        focusLink.hidden = Boolean(isFocusedPlanta);
      }
      const selectedTag = card.querySelector<HTMLElement>('[data-selected-planta-tag]');
      if (selectedTag) {
        selectedTag.hidden = !isFocusedPlanta;
      }
    });

    // 5) Tabla de Fuentes (#fuentes): mostrar primero las fuentes de la planta/ruta enfocada
    const fuenteRows = document.querySelectorAll<HTMLElement>('[data-fuente-row]');
    let visibleFuentes = 0;
    fuenteRows.forEach((row) => {
      const fid = row.dataset.fuenteRow ?? '';
      if (mode === 'cadena' || showAllFuentes || activeFuenteIds.size === 0) {
        row.hidden = false;
        visibleFuentes++;
      } else {
        const match = activeFuenteIds.has(fid);
        row.hidden = !match;
        if (match) visibleFuentes++;
      }
    });
    const fuentesHeading = document.querySelector<HTMLElement>('[data-fuentes-heading]');
    if (fuentesHeading) {
      if (mode !== 'cadena' && !showAllFuentes && activeFuenteIds.size > 0 && visibleFuentes < totalFuentesCount) {
        const label = activePlanta ? activePlanta.localidad : activeProceso?.meta?.etiquetaCorta ?? 'esta ruta';
        fuentesHeading.textContent = `Fuentes oficiales de ${label} (${visibleFuentes} de ${totalFuentesCount})`;
      } else {
        fuentesHeading.textContent = `Fuentes oficiales consultadas (${totalFuentesCount})`;
      }
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('atlas:fuentes-count', { detail: { visible: visibleFuentes } })
      );
    }
  }, [resolved, showAllComex, showAllFuentes, plantas.length, totalFuentesCount]);

  const { mode, activePlanta, activeProceso, isUnrelatedNationalComex, activeFuenteIds } = resolved;

  if (mode === 'cadena') {
    return null;
  }

  const unidadesFiltradas = activePlanta
    ? activePlanta.unidades.filter(
        (u) => !activeProceso || u.proceso_id === activeProceso.proceso_id
      )
    : [];
  const unidadesToShow =
    unidadesFiltradas.length > 0 ? unidadesFiltradas : (activePlanta?.unidades ?? []);
  const vinculosToShow = activePlanta?.vinculos ?? [];
  const hiddenFuentesCount =
    activeFuenteIds.size > 0 ? Math.max(0, totalFuentesCount - activeFuenteIds.size) : 0;

  return (
    <section id="detalle-foco" className="scroll-mt-24 pt-12">
      <div className="rounded-lg border border-rule bg-white p-6 shadow-2xs sm:p-8">
        <div className="border-b border-rule pb-4">
          <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-cobalt">
            {activePlanta
              ? `Ficha técnica local · ${activePlanta.localidad}, ${activePlanta.provinciaNombre}`
              : `Ficha técnica de ruta · ${activeProceso?.meta?.ubicacionCorta ?? productoNombre}`}
          </p>
          <h2 className="mt-1 font-display text-[23px] font-normal leading-[1.15] tracking-[-0.022em] text-ink">
            {activePlanta
              ? `${activePlanta.nombre}: proceso, unidades y red operativa`
              : activeProceso?.nombre ?? productoNombre}
          </h2>
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          {/* Descripción técnica del proceso en esta planta/ruta */}
          <div className={unidadesToShow.length > 0 || vinculosToShow.length > 0 ? 'lg:col-span-6' : 'lg:col-span-12'}>
            {activeProceso && (
              <>
                <h3 className="text-[13px] font-medium uppercase tracking-[0.05em] text-ink-muted">
                  Proceso productivo en esta localización
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.7] text-ink">
                  {activeProceso.descripcion}
                </p>
                <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">
                  <span className="font-medium text-ink">Secuencia: </span>
                  {activeProceso.ruta_tecnologica}
                </p>
                {activeProceso.pfdNotaMetodologica && (
                  <p className="mt-3 border-t border-rule pt-3 text-[12.5px] leading-relaxed text-ink-muted">
                    {activeProceso.pfdNotaMetodologica}
                  </p>
                )}
              </>
            )}

            {activePlanta?.empresaHechos && (
              <div className="mt-5 border-t border-rule pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[13px] font-medium uppercase tracking-[0.05em] text-ink-muted">
                    Operadora verificada
                  </h3>
                  <a
                    href={`/empresas/${activePlanta.empresa_id}`}
                    className="text-[13px] font-medium text-cobalt hover:underline"
                  >
                    Ver ficha de {activePlanta.empresaNombre} →
                  </a>
                </div>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">
                  {activePlanta.empresaHechos}
                </p>
              </div>
            )}
          </div>

          {/* Unidades productivas y vínculos B2B verificados de esta planta */}
          {(unidadesToShow.length > 0 || vinculosToShow.length > 0) && (
            <div className="space-y-6 lg:col-span-6">
              {unidadesToShow.length > 0 && (
                <div>
                  <h3 className="text-[13px] font-medium uppercase tracking-[0.05em] text-ink-muted">
                    Unidades de proceso en {activePlanta?.localidad} ({unidadesToShow.length})
                  </h3>
                  <ul className="mt-2.5 divide-y divide-rule border-t border-b border-rule">
                    {unidadesToShow.map((u) => (
                      <li key={u.unidad_id} className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 text-[13.5px]">
                        <div className="min-w-0 flex-1">
                          <span className="font-medium text-ink">{u.nombre_unidad}</span>
                          <span className="ml-2 text-[12px] text-ink-muted">
                            {ROL_LABEL[u.rol_unidad] ?? u.rol_unidad}
                          </span>
                        </div>
                        {u.capacidadTexto && (
                          <span className="shrink-0 font-medium text-cobalt tabular-nums">
                            {u.capacidadTexto}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {vinculosToShow.length > 0 && (
                <div>
                  <h3 className="text-[13px] font-medium uppercase tracking-[0.05em] text-ink-muted">
                    Red B2B verificada de esta planta ({vinculosToShow.length})
                  </h3>
                  <ul className="mt-2.5 divide-y divide-rule border-t border-b border-rule">
                    {vinculosToShow.map((v) => (
                      <li key={v.vinculo_id} className="py-2.5 text-[13.5px]">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <a
                            href={`/empresas/${v.contraparte_id}`}
                            className="font-medium text-ink transition-colors hover:text-cobalt"
                          >
                            {v.direccion === 'proveedor' ? 'Recibe de ' : 'Abastece a '}
                            {v.contraparte_nombre} →
                          </a>
                          <span className="text-[12px] text-ink-muted">
                            {TIPO_B2B_LABEL[v.tipo_vinculo] ?? v.tipo_vinculo}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[13px] text-ink-muted">
                          {v.insumo_o_servicio}
                          {v.volumenTexto ? ` · ${v.volumenTexto}` : ''}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Controles discretos para expandir bloques nacionales si el usuario los necesita */}
        {(isUnrelatedNationalComex || hiddenFuentesCount > 0) && (
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-rule pt-4 text-[13px] text-ink-muted">
            {isUnrelatedNationalComex && (
              <button
                type="button"
                onClick={() => setShowAllComex((v) => !v)}
                className="font-medium text-cobalt hover:underline"
              >
                {showAllComex
                  ? 'Ocultar comercio exterior de otras ramas de la cadena'
                  : `Ver comercio exterior nacional de ${productoNombre} (otras partidas aduaneras)`}
              </button>
            )}
            {hiddenFuentesCount > 0 && (
              <button
                type="button"
                onClick={() => setShowAllFuentes((v) => !v)}
                className="font-medium text-cobalt hover:underline"
              >
                {showAllFuentes
                  ? 'Mostrar solo fuentes de esta planta'
                  : `Mostrar todas las fuentes de la cadena (${totalFuentesCount})`}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
