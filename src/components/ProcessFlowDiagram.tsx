import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import type { ProcesoCompleto } from '@/data';
import type { ProcesoRouteMeta } from '@/data/productPageConfig';
import { ProcessPfdDiagram } from './ProcessPfdDiagram';

const ProcessBfdReactFlow = lazy(() => import('./ProcessBfdReactFlow'));

export type ProcessRouteMeta = Pick<ProcesoRouteMeta, 'etiqueta' | 'ubicacion'> & {
  etiquetaCorta?: string;
  ubicacionCorta?: string;
  formulaTag?: string;
};

interface ProcessFlowDiagramProps {
  procesoCompleto?: ProcesoCompleto;
  procesos?: ProcesoCompleto[];
  procesoMetaById?: Record<string, ProcessRouteMeta>;
  sectionTitle?: string;
  reaccionGlobal?: string | null;
}

export function ProcessFlowDiagram({
  procesoCompleto,
  procesos,
  procesoMetaById,
  sectionTitle,
  reaccionGlobal,
}: ProcessFlowDiagramProps) {
  const routes = useMemo(
    () => (procesos && procesos.length > 0 ? procesos : procesoCompleto ? [procesoCompleto] : []),
    [procesos, procesoCompleto]
  );

  const [activeProcesoId, setActiveProcesoId] = useState<string>(
    () => routes[0]?.proceso.proceso_id ?? ''
  );
  const routeTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Centrar automáticamente la pestaña activa en mobile cuando la barra de rutas tiene scroll horizontal
  useEffect(() => {
    if (routes.length <= 1 || !activeProcesoId) return;
    const el = routeTabRefs.current[activeProcesoId];
    if (!el) return;
    const parent = el.parentElement;
    if (!parent || parent.scrollWidth <= parent.clientWidth + 4) return;
    el.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'auto' });
  }, [activeProcesoId, routes.length]);

  const activeProceso = useMemo(
    () => routes.find((r) => r.proceso.proceso_id === activeProcesoId) ?? routes[0] ?? null,
    [routes, activeProcesoId]
  );

  const [viewMode, setViewMode] = useState<'pfd' | 'bfd'>(() => (activeProceso?.pfd ? 'pfd' : 'bfd'));

  useEffect(() => {
    if (typeof window === 'undefined' || routes.length <= 1) return;
    const syncFromUrl = () => {
      const requested = new URLSearchParams(window.location.search).get('ruta');
      if (requested && routes.some((r) => r.proceso.proceso_id === requested)) {
        const target = routes.find((r) => r.proceso.proceso_id === requested)!;
        setActiveProcesoId(requested);
        setViewMode(target.pfd ? 'pfd' : 'bfd');
      }
    };
    syncFromUrl();

    const onRouteChange = (ev: Event) => {
      const detail = (ev as CustomEvent<{ procesoId?: string | null }>).detail;
      if (detail?.procesoId && routes.some((r) => r.proceso.proceso_id === detail.procesoId)) {
        const target = routes.find((r) => r.proceso.proceso_id === detail.procesoId)!;
        setActiveProcesoId(detail.procesoId);
        setViewMode(target.pfd ? 'pfd' : 'bfd');
      }
    };

    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('atlas:route-change', onRouteChange);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('atlas:route-change', onRouteChange);
    };
  }, [routes]);

  const handleSelectRoute = useCallback(
    (routeId: string) => {
      const target = routes.find((r) => r.proceso.proceso_id === routeId);
      if (!target) return;
      setActiveProcesoId(routeId);
      setViewMode(target.pfd ? 'pfd' : 'bfd');

      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.set('ruta', routeId);
        url.searchParams.delete('planta');
        url.searchParams.delete('empresa');
        window.history.replaceState({}, '', `${url.pathname}?${url.searchParams.toString()}${url.hash}`);
        window.dispatchEvent(
          new CustomEvent('atlas:route-change', {
            detail: { procesoId: routeId, plantaId: null },
          })
        );
      }
    },
    [routes]
  );

  if (!activeProceso) return null;

  const { proceso, pasos, conexiones, pfd, pfdFuentes } = activeProceso;

  const hasMultipleRoutes = routes.length > 1;
  const activeReaction = proceso.reaccion_global ?? reaccionGlobal ?? null;

  return (
    <MotionConfig reducedMotion="user">
      <div>
        {/* Línea superior plana: título + reacción opcional + switch neutro PFD / Bloques */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="font-display text-[23px] font-normal leading-[1.15] tracking-[-0.022em] text-ink">
              {sectionTitle ?? 'Diagrama de proceso'}
            </h2>
            {activeReaction && (
              <span className="text-[12.5px] text-ink-muted tabular-nums">
                {activeReaction}
              </span>
            )}
          </div>

          {pfd && (
            <div
              role="group"
              aria-label="Modo de visualización del diagrama"
              className="inline-flex rounded-md border border-rule bg-stone-subtle p-0.5 text-[12.5px]"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'pfd'}
                onClick={() => setViewMode('pfd')}
                className={`bencho-press cursor-pointer rounded-sm px-3 py-1 font-medium transition-colors ${
                  viewMode === 'pfd'
                    ? 'bg-white text-ink shadow-2xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                PFD técnico
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'bfd'}
                onClick={() => setViewMode('bfd')}
                className={`bencho-press cursor-pointer rounded-sm px-3 py-1 font-medium transition-colors ${
                  viewMode === 'bfd'
                    ? 'bg-white text-ink shadow-2xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                Bloques (BFD)
              </button>
            </div>
          )}
        </div>

        {/* Pestañas tipo carpeta en una sola fila: SOLO la ruta activa recibe acento azul cobalto */}
        {hasMultipleRoutes && (
          <div
            role="tablist"
            aria-label="Seleccionar ruta tecnológica"
            className="atlas-no-scrollbar relative z-10 flex items-end gap-1 overflow-x-auto pt-1"
          >
            {routes.map((r) => {
              const isActive = r.proceso.proceso_id === activeProceso.proceso.proceso_id;
              const meta = procesoMetaById?.[r.proceso.proceso_id];
              const tabTitle = meta?.etiquetaCorta ?? meta?.etiqueta ?? r.proceso.nombre;
              const tabSub = meta?.ubicacionCorta ?? meta?.ubicacion;
              return (
                <button
                  key={r.proceso.proceso_id}
                  ref={(node) => {
                    routeTabRefs.current[r.proceso.proceso_id] = node;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectRoute(r.proceso.proceso_id)}
                  className={`group shrink-0 cursor-pointer rounded-t-md border-x border-t px-4 py-2.5 text-left transition-colors duration-150 ${
                    isActive
                      ? 'relative -mb-px border-x-rule border-t-2 border-t-cobalt bg-white pb-[11px] text-cobalt'
                      : 'border-transparent bg-transparent text-ink-muted hover:bg-white/60 hover:text-ink'
                  }`}
                >
                  <span className="flex items-center gap-1.5 whitespace-nowrap text-[13px] font-medium leading-tight">
                    {isActive && (
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt"
                        aria-hidden="true"
                      />
                    )}
                    <span>{tabTitle}</span>
                  </span>
                  {tabSub && (
                    <span
                      className={`mt-0.5 block whitespace-nowrap text-[11px] leading-tight ${
                        isActive ? 'text-ink-muted' : 'text-ink-muted/80 group-hover:text-ink-muted'
                      }`}
                    >
                      {tabSub}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {pfd && viewMode === 'pfd' ? (
          <ProcessPfdDiagram
            key={activeProceso.proceso.proceso_id}
            pfd={pfd}
            fuentesMap={pfdFuentes}
            attachedToTabs={hasMultipleRoutes}
          />
        ) : (
          <Suspense
            fallback={
              <div
                aria-label="Cargando diagrama de bloques del proceso"
                className="flex min-h-[580px] sm:min-h-[640px] lg:min-h-[710px] flex-col justify-between rounded-lg border border-rule bg-white p-5 shadow-2xs"
              >
                <div className="flex items-center justify-between gap-3 border-b border-rule pb-3">
                  <div className="h-5 w-48 animate-pulse rounded-md bg-stone-subtle" />
                  <div className="h-5 w-32 animate-pulse rounded-sm bg-stone-subtle" />
                </div>
                <div className="flex flex-1 items-center justify-center text-[14px] text-ink-muted">
                  Cargando diagrama en bloques (BFD)...
                </div>
                <div className="flex flex-wrap gap-2 border-t border-rule pt-3">
                  <div className="h-8 w-28 animate-pulse rounded-lg bg-stone-subtle" />
                  <div className="h-8 w-28 animate-pulse rounded-lg bg-stone-subtle" />
                  <div className="h-8 w-28 animate-pulse rounded-lg bg-stone-subtle" />
                </div>
              </div>
            }
          >
            <ProcessBfdReactFlow
              key={activeProceso.proceso.proceso_id}
              proceso={proceso}
              pasos={pasos}
              conexiones={conexiones}
            />
          </Suspense>
        )}
      </div>
    </MotionConfig>
  );
}
