import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronRight } from './AtlasIcons';
import type { ProductKpiCard, ProcesoRouteMeta } from '@/data/productPageConfig';
import { CompanyLogo } from './CompanyLogo';
import { ProductSpecimen } from './ProductSpecimen';
import { ProvinceFlag } from './ProvinceFlag';

export interface ProductHeroPlantaRef {
  planta_id: string;
  nombre: string;
  localidad: string;
  provincia_id: string;
  provinciaNombre: string;
  departamento_id: string | null;
  departamentoNombre: string | null;
  empresa_id: string;
  empresaNombre: string;
  capacidadTexto: string | null;
  badge: string;
  summary: string;
  preferredProcesoId: string | null;
}

export interface ProductHeroProcesoRef {
  proceso_id: string;
  nombre: string;
  descripcion: string;
  energiaTexto: string | null;
  baseCalculo: string | null;
  meta?: ProcesoRouteMeta;
}

export interface ProductHeroProvinciaRef {
  provincia_id: string;
  nombre: string;
}

export interface ProductHeroOperadoraRef {
  empresa_id: string;
  razon_social: string;
}

export interface ProductHeroContextProps {
  productoId: string;
  productoNombre: string;
  formulaQuimica: string | null;
  formulaTextClass: string;
  iconoId: string;
  descripcionCorta: string;
  provinciasUnicas: ProductHeroProvinciaRef[];
  operadoras: ProductHeroOperadoraRef[];
  plantas: ProductHeroPlantaRef[];
  procesos: ProductHeroProcesoRef[];
  chainKpis: ProductKpiCard[];
  hasAnatomy: boolean;
  fuentesCount: number;
}

function readUrlFocus(): {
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

export const ProductHeroContext = memo(function ProductHeroContext({
  productoId,
  productoNombre,
  formulaQuimica,
  formulaTextClass,
  iconoId,
  descripcionCorta,
  provinciasUnicas,
  operadoras,
  plantas,
  procesos,
  chainKpis,
  hasAnatomy,
  fuentesCount,
}: ProductHeroContextProps) {
  const [focus, setFocus] = useState<{
    plantaId: string | null;
    rutaId: string | null;
    empresaId: string | null;
  }>({ plantaId: null, rutaId: null, empresaId: null });
  const [visibleFuentesCount, setVisibleFuentesCount] = useState<number>(fuentesCount);

  const syncFromLocation = useCallback(() => {
    setFocus(readUrlFocus());
  }, []);

  useEffect(() => {
    syncFromLocation();
    const onRouteChange = (ev: Event) => {
      const detail = (ev as CustomEvent<{ procesoId?: string | null; plantaId?: string | null }>).detail;
      if (!detail) {
        syncFromLocation();
        return;
      }
      setFocus((prev) => ({
        plantaId: detail.plantaId !== undefined ? detail.plantaId : prev.plantaId,
        rutaId: detail.procesoId !== undefined ? detail.procesoId : prev.rutaId,
        empresaId: detail.plantaId === null ? null : prev.empresaId,
      }));
    };
    const onFuentesCount = (ev: Event) => {
      const detail = (ev as CustomEvent<{ visible?: number }>).detail;
      if (typeof detail?.visible === 'number') {
        setVisibleFuentesCount(detail.visible);
      }
    };
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('atlas:route-change', onRouteChange);
    window.addEventListener('atlas:fuentes-count', onFuentesCount);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('atlas:route-change', onRouteChange);
      window.removeEventListener('atlas:fuentes-count', onFuentesCount);
    };
  }, [syncFromLocation]);

  // Resolver si estamos en Modo Foco de Planta, Modo Foco de Ruta o Vista Nacional de Cadena
  const resolved = useMemo(() => {
    const { plantaId, rutaId, empresaId } = focus;

    // 1) Coincidencia exacta por ?planta=
    let activePlanta = plantaId
      ? (plantas.find((p) => p.planta_id === plantaId) ?? null)
      : null;

    // 2) Coincidencia por ?ruta= si esa ruta corresponde a una única planta (ej. AXION Campana, Dow, Unipar, YPF CIE, Ramallo)
    const activeProceso = rutaId
      ? (procesos.find((pr) => pr.proceso_id === rutaId) ?? null)
      : activePlanta?.preferredProcesoId
        ? (procesos.find((pr) => pr.proceso_id === activePlanta!.preferredProcesoId) ?? null)
        : null;

    if (!activePlanta && activeProceso) {
      const matchingByRoute = plantas.filter(
        (p) => p.preferredProcesoId === activeProceso.proceso_id
      );
      if (matchingByRoute.length === 1) {
        activePlanta = matchingByRoute[0]!;
      } else if (empresaId) {
        const matchEmp = matchingByRoute.filter((p) => p.empresa_id === empresaId);
        if (matchEmp.length === 1) activePlanta = matchEmp[0]!;
      }
    }

    // 3) Coincidencia por ?empresa= cuando opera una única planta en esta cadena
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

    const routePlantas = effectiveProceso
      ? plantas.filter((p) => p.preferredProcesoId === effectiveProceso.proceso_id)
      : [];

    const mode: 'planta' | 'ruta' | 'cadena' = activePlanta
      ? 'planta'
      : activeProceso && procesos.length > 1
        ? 'ruta'
        : 'cadena';

    return {
      mode,
      activePlanta,
      activeProceso: effectiveProceso,
      routePlantas,
    };
  }, [focus, plantas, procesos]);

  // Si entramos con ?planta= o ?empresa= sin &ruta= en una cadena multi-ruta, sincronizar PFD con la ruta resuelta
  const lastImplicitSyncRef = useRef<string | null>(null);
  useEffect(() => {
    if (typeof window === 'undefined' || procesos.length <= 1) return;
    if (focus.rutaId || !resolved.activeProceso) return;
    if (!focus.plantaId && !focus.empresaId) return;
    const syncKey = `${resolved.activePlanta?.planta_id ?? ''}|${resolved.activeProceso.proceso_id}`;
    if (lastImplicitSyncRef.current === syncKey) return;
    lastImplicitSyncRef.current = syncKey;
    window.dispatchEvent(
      new CustomEvent('atlas:route-change', {
        detail: {
          procesoId: resolved.activeProceso.proceso_id,
          plantaId: resolved.activePlanta?.planta_id ?? null,
        },
      })
    );
  }, [focus.rutaId, focus.plantaId, focus.empresaId, procesos.length, resolved.activeProceso, resolved.activePlanta]);

  const clearFocusToChain = useCallback(() => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('planta');
      url.searchParams.delete('empresa');
      url.searchParams.delete('ruta');
      window.history.replaceState({}, '', `${url.pathname}${url.hash}`);
      window.dispatchEvent(
        new CustomEvent('atlas:route-change', { detail: { procesoId: null, plantaId: null } })
      );
    }
    setFocus({ plantaId: null, rutaId: null, empresaId: null });
  }, []);

  const focusPlanta = useCallback((pl: ProductHeroPlantaRef) => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('planta', pl.planta_id);
      url.searchParams.set('empresa', pl.empresa_id);
      if (pl.preferredProcesoId) {
        url.searchParams.set('ruta', pl.preferredProcesoId);
      }
      window.history.replaceState({}, '', `${url.pathname}?${url.searchParams.toString()}${url.hash}`);
      window.dispatchEvent(
        new CustomEvent('atlas:route-change', {
          detail: { procesoId: pl.preferredProcesoId, plantaId: pl.planta_id },
        })
      );
    }
    setFocus({
      plantaId: pl.planta_id,
      rutaId: pl.preferredProcesoId,
      empresaId: pl.empresa_id,
    });
  }, []);

  // Derivar KPIs contextuales (2+2 en Modo Foco, sin mezclar capacidad de otra ciudad!)
  const displayedKpis = useMemo<ProductKpiCard[]>(() => {
    if (resolved.mode === 'cadena') {
      return chainKpis;
    }

    const list: ProductKpiCard[] = [];
    const pl = resolved.activePlanta;
    const pr = resolved.activeProceso;

    if (pl) {
      if (pl.capacidadTexto) {
        list.push({
          label: `Capacidad · ${pl.localidad}`,
          value: pl.capacidadTexto,
          sublabel: pl.empresaNombre,
          valueClass: 'text-cobalt',
          scope: 'planta',
        });
      }
      if (pr?.energiaTexto) {
        list.push({
          label: 'Energía específica · Esta ruta',
          value: pr.energiaTexto,
          sublabel: pr.meta?.etiquetaCorta ?? pr.nombre,
          valueClass: 'text-cobalt',
          scope: 'proceso',
        });
      } else if (pr?.baseCalculo) {
        const isSharedOtherCity =
          resolved.routePlantas.length > 1 &&
          pr.meta?.ubicacionCorta &&
          !pr.meta.ubicacionCorta.toLowerCase().includes(pl.localidad.split(',')[0]!.trim().toLowerCase());
        if (!isSharedOtherCity) {
          const rawBase = pr.baseCalculo.trim();
          const dotIdx = rawBase.indexOf(' · ');
          const parenIdx = rawBase.indexOf('(');
          let baseValue = rawBase;
          let baseSub = pr.meta?.etiquetaCorta ?? 'Balance de masa ISO 10628';
          if (dotIdx > 0 && (parenIdx < 0 || dotIdx < parenIdx)) {
            baseValue = rawBase.slice(0, dotIdx).trim();
            baseSub = rawBase.slice(dotIdx + 3).trim();
          } else if (
            parenIdx > 0 &&
            rawBase.endsWith(')') &&
            rawBase.indexOf(')', parenIdx) === rawBase.length - 1
          ) {
            baseValue = rawBase.slice(0, parenIdx).trim();
            baseSub = rawBase.slice(parenIdx + 1, -1).trim();
          }
          list.push({
            label: 'Base de cálculo PFD',
            value: baseValue,
            sublabel: baseSub,
            valueClass: 'text-ink',
            scope: 'proceso',
          });
        } else {
          list.push({
            label: 'Proceso operativo',
            value: pr.meta?.categoriaKicker ?? pr.meta?.etiquetaCorta ?? pr.nombre,
            sublabel: 'Esquema técnico de referencia ISO 10628',
            valueClass: 'text-ink',
            scope: 'proceso',
          });
        }
      }
    } else if (pr) {
      if (pr.energiaTexto) {
        list.push({
          label: 'Energía específica · Esta ruta',
          value: pr.energiaTexto,
          sublabel: pr.meta?.etiquetaCorta ?? pr.nombre,
          valueClass: 'text-cobalt',
          scope: 'proceso',
        });
      }
      if (resolved.routePlantas.length > 0) {
        list.push({
          label: 'Plantas en esta ruta',
          value: `${resolved.routePlantas.length} ${resolved.routePlantas.length === 1 ? 'complejo' : 'complejos'}`,
          sublabel: resolved.routePlantas.map((x) => x.localidad).slice(0, 3).join(' · '),
          valueClass: 'text-ink',
          scope: 'proceso',
        });
      }
    }

    // Completar hasta 4 KPIs SOLO con indicadores nacionales relevantes para esta ruta/planta puntual
    // (ej. nunca mostrar HS 3901.10 Polietileno en Refinería Campana, Propano GLP en crudo, Malta en cervecería ni Clínker en molienda)
    const allowNationalComex =
      !(
        productoId === 'petroquimica' &&
        pr &&
        pr.proceso_id !== 'petroquimica-steam-cracking-polietileno'
      ) &&
      !(
        productoId === 'glp-gas-natural' &&
        pr &&
        pr.proceso_id === 'glp-tratamiento-crudo-vaca-muerta'
      ) &&
      !(
        productoId === 'malteria-cerveceria' &&
        pr &&
        pr.proceso_id === 'cerveceria-fermentacion-co2'
      ) &&
      !(
        productoId === 'yerba-mate-te' &&
        pr &&
        pr.proceso_id === 'te-negro-marchitado-oxidacion'
      ) &&
      !(
        productoId === 'cemento-clinker' &&
        pr &&
        pr.proceso_id === 'cemento-molienda-escoria-ramallo'
      ) &&
      !(
        productoId === 'vidrio-industrial' &&
        pl &&
        pl.planta_id.startsWith('vasa-')
      ) &&
      !(
        productoId === 'acido-sulfurico-fosfatados' &&
        pl &&
        pl.planta_id === 'bunge-complejo-ramallo'
      ) &&
      !(
        productoId === 'lacteos-leche-polvo' &&
        ((pr && pr.proceso_id === 'lacteos-quesos-lactosuero') ||
          (pl && pl.planta_id === 'adecoagro-chivilcoy'))
      ) &&
      !(
        productoId === 'azucar-cana-cogeneracion' &&
        pr &&
        pr.proceso_id === 'azucar-cogeneracion-bagazo'
      ) &&
      !(
        productoId === 'frigorificos-carnes' &&
        pr &&
        pr.proceso_id === 'frigorifico-aviar-chacinados'
      ) &&
      !(
        productoId === 'vitivinicultura-mosto-tartarico' &&
        pr &&
        pr.proceso_id === 'acido-tartarico-alcohol-vinico'
      ) &&
      !(
        productoId === 'pesca-harina-aceite-omega3' &&
        pr &&
        pr.proceso_id === 'pesca-reduccion-harina-aceite-omega3'
      ) &&
      !(
        productoId === 'ferroaleaciones-carburo-calcio' &&
        pr &&
        pr.proceso_id === 'carburo-calcio-horno-arco-cac2'
      ) &&
      !(
        productoId === 'quimica-rio-tercero' &&
        pr &&
        pr.proceso_id === 'riotercero-cloro-soda-pac'
      ) &&
      !(
        productoId === 'jugos-alto-valle-aromas' &&
        ((pr && pr.proceso_id === 'jugos-sidra-fermentacion-valle') ||
          (pl && pl.planta_id === 'jugos-planta-saenz-briones-allen'))
      ) &&
      !(
        productoId === 'boratos-acido-borico' &&
        pr &&
        pr.proceso_id === 'boratos-refinacion-borax'
      ) &&
      !(
        productoId === 'ciclo-nuclear-quimico' &&
        pl &&
        pl.planta_id === 'ensi-piap-arroyito'
      );

    if (allowNationalComex) {
      for (const k of chainKpis) {
        if (list.length >= 4) break;
        if (k.scope === 'planta' || k.scope === 'proceso') continue;
        if (k.label === 'Infraestructura relevada') continue;
        list.push(k);
      }
    }

    if (pl && list.length < 3) {
      list.push({
        label: 'Ubicación operativa',
        value: pl.localidad,
        sublabel: pl.provinciaNombre,
        valueClass: 'text-ink',
        scope: 'planta',
      });
    }

    return list.length > 0 ? list : chainKpis;
  }, [resolved, chainKpis, productoId]);

  const { mode, activePlanta, activeProceso, routePlantas } = resolved;

  const kpiGridCols =
    displayedKpis.length <= 2
      ? 'grid-cols-2'
      : displayedKpis.length === 3
        ? 'grid-cols-2 sm:grid-cols-3'
        : 'grid-cols-2 lg:grid-cols-4';

  return (
    <>
      {/* Barra superior de orientación territorial + anclas de sección */}
      <nav
        aria-label="Ubicación y secciones de la ficha"
        className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-3 text-[13px] text-ink-muted"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <a
            href="/#mapa"
            className="inline-flex items-center gap-1.5 font-medium text-ink transition-colors duration-150 hover:text-cobalt"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Mapa territorial</span>
          </a>

          {mode === 'planta' && activePlanta && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-ink-muted/60" />
              <a
                href={`/?provincia=${activePlanta.provincia_id}#mapa`}
                className="transition-colors duration-150 hover:text-cobalt"
              >
                {activePlanta.provinciaNombre}
              </a>
              {activePlanta.departamento_id && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-ink-muted/60" />
                  <a
                    href={`/?provincia=${activePlanta.provincia_id}&departamento=${activePlanta.departamento_id}#mapa`}
                    className="font-medium text-ink transition-colors duration-150 hover:text-cobalt"
                  >
                    {activePlanta.departamentoNombre ?? activePlanta.localidad}
                  </a>
                </>
              )}
            </>
          )}

          {mode === 'ruta' && activeProceso && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-ink-muted/60" />
              <button
                type="button"
                onClick={clearFocusToChain}
                className="cursor-pointer transition-colors duration-150 hover:text-cobalt"
              >
                {productoNombre}
              </button>
              <ChevronRight className="h-3.5 w-3.5 text-ink-muted/60" />
              <span className="font-medium text-ink">
                {activeProceso.meta?.etiquetaCorta ?? activeProceso.nombre}
              </span>
            </>
          )}

          {mode !== 'cadena' && plantas.length > 1 && (
            <button
              type="button"
              onClick={clearFocusToChain}
              className="ml-2 cursor-pointer text-[12.5px] font-medium text-cobalt hover:underline"
            >
              Ver toda la cadena ({plantas.length} plantas)
            </button>
          )}
        </div>

        <div className="atlas-no-scrollbar flex max-w-full flex-nowrap items-center gap-4 overflow-x-auto py-0.5 sm:flex-wrap">
          {hasAnatomy && (
            <a href="#anatomia" className="shrink-0 py-1 transition-colors duration-150 hover:text-ink">
              Planta 3D
            </a>
          )}
          <a href="#diagrama" className="shrink-0 py-1 transition-colors duration-150 hover:text-ink">
            Diagrama PFD
          </a>
          <a href="#datos" className="shrink-0 py-1 transition-colors duration-150 hover:text-ink">
            Datos
          </a>
          <a href="#empresas" className="shrink-0 py-1 transition-colors duration-150 hover:text-ink tabular-nums">
            Plantas ({plantas.length})
          </a>
          <a href="#fuentes" className="shrink-0 py-1 transition-colors duration-150 hover:text-ink tabular-nums">
            Fuentes ({visibleFuentesCount})
          </a>
        </div>
      </nav>

      {/* Cabecera principal adaptativa (Planta puntual / Ruta tecnológica / Cadena completa) */}
      <section className="border-b border-rule pb-8">
        {mode === 'planta' && activePlanta ? (
          <div className="flex items-start gap-4">
            <CompanyLogo
              empresaId={activePlanta.empresa_id}
              empresaNombre={activePlanta.empresaNombre}
              size="lg"
              fallbackIconId={iconoId}
              className="mt-1 shrink-0"
              eager
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-muted">
                <span className="font-medium text-cobalt">
                  {activeProceso?.meta?.categoriaKicker ?? activePlanta.badge}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1.5 text-ink">
                  <ProvinceFlag provinciaId={activePlanta.provincia_id} size="xs" decorative />
                  <span>
                    {activePlanta.localidad}, {activePlanta.provinciaNombre}
                  </span>
                </span>
                {activeProceso?.meta?.formulaTag && (
                  <>
                    <span>·</span>
                    <span className="tabular-nums text-ink-muted">
                      {activeProceso.meta.formulaTag}
                    </span>
                  </>
                )}
              </div>

              <h1 className="mt-1 font-display text-[clamp(1.85rem,3vw,2.55rem)] font-normal leading-[1.08] tracking-[-0.025em] text-ink">
                {activePlanta.nombre}
              </h1>

              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13.5px] text-ink-muted">
                <a
                  href={`/empresas/${activePlanta.empresa_id}`}
                  className="inline-flex items-center gap-1 font-medium text-ink transition-colors hover:text-cobalt"
                >
                  <span>{activePlanta.empresaNombre}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-cobalt" />
                </a>
                {activeProceso && (
                  <>
                    <span>·</span>
                    <span>{activeProceso.meta?.etiqueta ?? activeProceso.nombre}</span>
                  </>
                )}
              </div>

              <p className="mt-2.5 max-w-[70ch] text-[15px] leading-relaxed text-ink-muted">
                {activePlanta.summary}
              </p>
            </div>
          </div>
        ) : mode === 'ruta' && activeProceso ? (
          <div className="flex items-start gap-4">
            <ProductSpecimen
              productoId={productoId}
              size="lg"
              fallbackIconId={iconoId}
              priority
              className="mt-0.5 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-muted">
                <span className="font-medium text-cobalt">
                  {activeProceso.meta?.categoriaKicker ?? productoNombre}
                </span>
                {activeProceso.meta?.ubicacion && (
                  <>
                    <span>·</span>
                    <span>{activeProceso.meta.ubicacion}</span>
                  </>
                )}
                {activeProceso.meta?.formulaTag && (
                  <>
                    <span>·</span>
                    <span className="tabular-nums">{activeProceso.meta.formulaTag}</span>
                  </>
                )}
              </div>

              <h1 className="mt-1 font-display text-[clamp(1.85rem,3vw,2.55rem)] font-normal leading-[1.08] tracking-[-0.025em] text-ink">
                {activeProceso.meta?.etiqueta ?? activeProceso.nombre}
              </h1>

              <p className="mt-2 max-w-[70ch] text-[15px] leading-relaxed text-ink-muted">
                {activeProceso.descripcion}
              </p>

              {routePlantas.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-ink-muted">
                  <span>Plantas en esta ruta:</span>
                  {routePlantas.map((pl) => (
                    <button
                      key={pl.planta_id}
                      type="button"
                      onClick={() => focusPlanta(pl)}
                      className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-ink transition-colors hover:text-cobalt"
                    >
                      <CompanyLogo
                        empresaId={pl.empresa_id}
                        empresaNombre={pl.empresaNombre}
                        size="xs"
                      />
                      <span>{pl.localidad}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-4">
            <ProductSpecimen
              productoId={productoId}
              size="lg"
              fallbackIconId={iconoId}
              priority
              className="mt-0.5 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-3">
                <h1 className="font-display text-[clamp(1.85rem,3vw,2.6rem)] font-normal leading-[1.06] tracking-[-0.028em] text-ink">
                  {productoNombre}
                </h1>
                {formulaQuimica && (
                  <span
                    className={`font-display text-[19px] font-normal tabular-nums ${formulaTextClass}`}
                  >
                    {formulaQuimica}
                  </span>
                )}
              </div>

              <p className="mt-2 max-w-[70ch] text-[15px] leading-relaxed text-ink-muted">
                {descripcionCorta}
              </p>

              {/* Tira editorial plana de operadoras y provincias únicas (sin sopa de recuadros ni banderas repetidas) */}
              <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-ink-muted">
                {operadoras.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    {operadoras.slice(0, 4).map((op) => (
                      <a
                        key={op.empresa_id}
                        href={`/empresas/${op.empresa_id}`}
                        className="inline-flex items-center gap-1.5 font-medium text-ink transition-colors hover:text-cobalt"
                      >
                        <CompanyLogo
                          empresaId={op.empresa_id}
                          empresaNombre={op.razon_social}
                          size="xs"
                        />
                        <span className="max-w-[175px] truncate">{op.razon_social}</span>
                      </a>
                    ))}
                    {operadoras.length > 4 && (
                      <a
                        href="#empresas"
                        className="font-medium text-cobalt hover:underline tabular-nums"
                      >
                        +{operadoras.length - 4} más
                      </a>
                    )}
                  </div>
                )}

                {operadoras.length > 0 && provinciasUnicas.length > 0 && (
                  <span className="hidden h-3.5 w-px bg-rule sm:inline-block" aria-hidden="true" />
                )}

                {provinciasUnicas.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    {provinciasUnicas.map((prov) => (
                      <a
                        key={prov.provincia_id}
                        href={`/?provincia=${prov.provincia_id}#mapa`}
                        className="inline-flex items-center gap-1.5 text-ink transition-colors hover:text-cobalt"
                      >
                        <ProvinceFlag provinciaId={prov.provincia_id} size="xs" decorative />
                        <span>{prov.nombre}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* KPIs limpios y contextuales (sin tarjetas "Sin datos" ni cifras de otra ciudad) */}
        {displayedKpis.length > 0 && (
          <dl
            className={`mt-6 grid gap-x-4 gap-y-5 border-t border-rule pt-5 tabular-nums sm:mt-7 sm:gap-6 ${kpiGridCols}`}
          >
            {displayedKpis.map((kpi) => (
              <div key={`${kpi.label}-${kpi.value}`} className="min-w-0">
                <dt className="text-[12px] text-ink-muted sm:text-[12.5px]">{kpi.label}</dt>
                <dd
                  className={`mt-1 font-display text-[19px] font-normal leading-tight tracking-[-0.02em] sm:text-[23px] ${kpi.valueClass ?? 'text-ink'}`}
                >
                  {kpi.value}
                </dd>
                <p className="mt-1 text-[12px] text-ink-muted sm:text-[12.5px]">{kpi.sublabel}</p>
              </div>
            ))}
          </dl>
        )}
      </section>
    </>
  );
});
