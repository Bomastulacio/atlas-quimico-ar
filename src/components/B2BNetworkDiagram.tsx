import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { B2BNetworkGraphData } from '@/data';
import {
  B2B_CLUSTER_TABS,
  B2B_EDGE_META,
  RELACION_SOC_LABEL,
  ROL_SHORT_LABEL,
  computeClusterLayout,
  shortCompanyLabel,
  type B2BClusterId,
  type B2BVisualEdgeKind,
} from '@/lib/b2bGraphLayout';
import { buildProductPlantUrl } from '@/lib/productLinks';
import { CompanyLogo } from './CompanyLogo';
import { RotateCcw, ZoomIn, ZoomOut } from './AtlasIcons';

interface B2BNetworkDiagramProps {
  graph: B2BNetworkGraphData;
}

type KindFilter = 'todos' | 'insumos' | 'energia' | 'logistica' | 'societaria';

const KIND_FILTERS: Array<{ id: KindFilter; label: string }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'insumos', label: 'Insumos' },
  { id: 'energia', label: 'Energía' },
  { id: 'logistica', label: 'Ductos y trenes' },
  { id: 'societaria', label: 'Societaria' },
];

function edgeMatchesFilter(kind: B2BVisualEdgeKind, filter: KindFilter): boolean {
  if (filter === 'todos') return true;
  if (filter === 'insumos') return kind === 'suministro_insumo' || kind === 'comercializacion_producto' || kind === 'ingenieria_montaje';
  if (filter === 'energia') return kind === 'energia_electrica';
  if (filter === 'logistica') return kind === 'logistica_ducto' || kind === 'logistica_puerto';
  return kind === 'societaria';
}

export const B2BNetworkDiagram = memo(function B2BNetworkDiagram({
  graph,
}: B2BNetworkDiagramProps) {
  const [activeCluster, setActiveCluster] = useState<B2BClusterId>('vaca_muerta');
  const [kindFilter, setKindFilter] = useState<KindFilter>('todos');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [freeWheel, setFreeWheel] = useState<boolean>(false);
  const [wheelHint, setWheelHint] = useState<boolean>(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const hintTimerRef = useRef<number | null>(null);

  const nodesById = useMemo(
    () => new Map(graph.nodes.map((n) => [n.empresa_id, n])),
    [graph.nodes]
  );

  const layout = useMemo(
    () => computeClusterLayout(graph, activeCluster, { includeCorporate: true }),
    [graph, activeCluster]
  );

  const visibleEdges = useMemo(
    () => layout.edges.filter((e) => edgeMatchesFilter(e.kind, kindFilter)),
    [layout.edges, kindFilter]
  );

  const visibleEdgeById = useMemo(
    () => new Map(visibleEdges.map((e) => [e.id, e])),
    [visibleEdges]
  );

  const computeFitZoom = useCallback(() => {
    const el = stageRef.current;
    if (!el) return 1;
    const availW = Math.max(280, el.clientWidth - 40);
    const fitW = availW / Math.max(1, layout.width + 24);
    const isNarrow = typeof window !== 'undefined' && window.innerWidth < 640;
    if (isNarrow) {
      return Math.max(0.46, Math.min(0.88, Number(fitW.toFixed(2))));
    }
    const fitH = 676 / Math.max(1, layout.height);
    return Math.max(0.66, Math.min(1, Number(Math.min(fitW, fitH).toFixed(2))));
  }, [layout.width, layout.height]);

  // Auto-encuadrar ancho completo en desktop y móvil para que nunca se corte una columna lateral
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof window === 'undefined') return;
    const applyFit = () => setZoom(computeFitZoom());
    applyFit();
    if (typeof ResizeObserver === 'undefined') return;
    let lastW = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (Math.abs(el.clientWidth - lastW) > 24) {
        lastW = el.clientWidth;
        applyFit();
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeCluster, computeFitZoom]);

  // Al cambiar de ecosistema, limpiar selección previa (el efecto ajusta el encuadre)
  const handleChangeCluster = useCallback((next: B2BClusterId) => {
    setActiveCluster(next);
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setHoveredId(null);
  }, []);

  // Atajo Esc libera Rueda libre o selección activa
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape') return;
      if (freeWheel) {
        setFreeWheel(false);
        return;
      }
      setSelectedNodeId(null);
      setSelectedEdgeId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [freeWheel]);

  // Zoom con rueda no invasivo (AGENTS.md §5: Ctrl + rueda o botón Rueda libre)
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (ev: WheelEvent) => {
      if (ev.ctrlKey || ev.metaKey || freeWheel) {
        ev.preventDefault();
        const factor = ev.deltaY < 0 ? 1.1 : 0.91;
        setZoom((z) => Math.max(0.65, Math.min(2.2, Number((z * factor).toFixed(2)))));
      } else {
        setWheelHint(true);
        if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
        hintTimerRef.current = window.setTimeout(() => setWheelHint(false), 2200);
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    };
  }, [freeWheel]);

  const highlight = useMemo(() => {
    const activeNodes = new Set<string>();
    const activeEdges = new Set<string>();
    const probe = hoveredId ?? selectedEdgeId ?? selectedNodeId;

    if (!probe) return { activeNodes, activeEdges, hasFocus: false };

    if (visibleEdgeById.has(probe)) {
      const edge = visibleEdgeById.get(probe)!;
      activeEdges.add(edge.id);
      activeNodes.add(edge.sourceId);
      activeNodes.add(edge.targetId);
      return { activeNodes, activeEdges, hasFocus: true };
    }

    if (nodesById.has(probe)) {
      activeNodes.add(probe);
      for (const e of visibleEdges) {
        if (e.sourceId === probe || e.targetId === probe) {
          activeEdges.add(e.id);
          activeNodes.add(e.sourceId);
          activeNodes.add(e.targetId);
        }
      }
      return { activeNodes, activeEdges, hasFocus: true };
    }

    return { activeNodes, activeEdges, hasFocus: false };
  }, [hoveredId, selectedEdgeId, selectedNodeId, visibleEdgeById, nodesById, visibleEdges]);

  const selectedEdge = selectedEdgeId ? (visibleEdgeById.get(selectedEdgeId) ?? null) : null;
  const selectedNode = selectedNodeId ? (nodesById.get(selectedNodeId) ?? null) : null;

  const selectedNodeEdges = useMemo(() => {
    if (!selectedNode) return [];
    return visibleEdges.filter(
      (e) => e.sourceId === selectedNode.empresa_id || e.targetId === selectedNode.empresa_id
    );
  }, [selectedNode, visibleEdges]);

  // Top 5 empresas más conectadas del ecosistema actual (cuando no hay nada seleccionado)
  const clusterHubs = useMemo(() => {
    const deg = new Map<string, number>();
    for (const e of visibleEdges) {
      deg.set(e.sourceId, (deg.get(e.sourceId) ?? 0) + 1);
      deg.set(e.targetId, (deg.get(e.targetId) ?? 0) + 1);
    }
    return layout.nodes
      .map((pn) => ({ node: pn.node, degree: deg.get(pn.node.empresa_id) ?? 0 }))
      .filter((x) => x.degree > 0)
      .sort((a, b) => b.degree - a.degree || a.node.razon_social.localeCompare(b.node.razon_social, 'es'))
      .slice(0, 6);
  }, [layout.nodes, visibleEdges]);

  return (
    <div className="space-y-0">
      {/* Pestañas tipo carpeta en 1 sola fila pegadas al marco del plano (mismo contrato visual PFD) */}
      <div
        role="tablist"
        aria-label="Ecosistemas de red empresaria B2B"
        className="atlas-no-scrollbar flex items-end gap-1 overflow-x-auto overflow-y-hidden border-b border-rule pt-0.5"
      >
        {B2B_CLUSTER_TABS.map((tab) => {
          const active = activeCluster === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleChangeCluster(tab.id)}
              className={`relative -mb-px shrink-0 cursor-pointer border-x border-t px-4 py-2.5 text-left transition-colors duration-150 ${
                active
                  ? 'rounded-t-[6px] border-rule border-t-2 border-t-cobalt bg-white text-ink'
                  : 'border-transparent bg-transparent text-ink-muted hover:text-ink'
              }`}
            >
              <span className="block text-[13px] font-medium leading-tight">
                {tab.etiquetaCorta}
              </span>
              <span className="mt-0.5 block text-[11px] leading-tight text-ink-muted">
                {tab.subtitulo}
              </span>
            </button>
          );
        })}
      </div>

      {/* Marco principal del diagrama */}
      <div className="atlas-surface overflow-hidden rounded-b-[8px] rounded-tr-[8px] border-t-0">
        {/* Barra interna neutra de 40px */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-rule bg-white px-3.5 py-2 text-[12px]">
          <div
            className="atlas-no-scrollbar flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto pb-0.5 sm:flex-wrap sm:pb-0"
            role="group"
            aria-label="Filtrar tipo de vínculo"
          >
            {KIND_FILTERS.map((f) => {
              const active = kindFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setKindFilter(f.id);
                    setSelectedEdgeId(null);
                  }}
                  className={`bencho-press inline-flex min-h-[36px] shrink-0 cursor-pointer items-center rounded-[4px] border px-2.5 py-1 text-[12px] font-medium transition-colors duration-150 sm:min-h-0 ${
                    active
                      ? 'border-ink/25 bg-stone-subtle text-ink'
                      : 'border-transparent bg-transparent text-ink-muted hover:bg-stone-tint hover:text-ink'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 text-ink-muted tabular-nums">
            <span className="mr-1 hidden text-[12px] sm:inline">
              {layout.nodes.length} empresas · {visibleEdges.length} conexiones
            </span>
            <button
              type="button"
              aria-pressed={freeWheel}
              onClick={() => setFreeWheel((v) => !v)}
              className={`bencho-press hidden min-w-[84px] cursor-pointer items-center justify-center rounded-[4px] border px-2 py-1 text-[11.5px] font-medium transition-colors duration-150 sm:inline-flex ${
                freeWheel
                  ? 'border-cobalt bg-stone-subtle text-cobalt'
                  : 'border-rule bg-white text-ink-muted hover:border-ink/30 hover:text-ink'
              }`}
              title="Activar zoom directo con la rueda del mouse (Esc libera)"
            >
              Rueda libre
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.45, Number((z - 0.15).toFixed(2))))}
              aria-label="Alejar diagrama"
              className="bencho-press inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[4px] border border-rule bg-white text-ink-muted hover:border-ink/30 hover:text-ink sm:h-7 sm:w-7"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[40px] text-center text-[11.5px] font-medium text-ink">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
              aria-label="Acercar diagrama"
              className="bencho-press inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[4px] border border-rule bg-white text-ink-muted hover:border-ink/30 hover:text-ink sm:h-7 sm:w-7"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(computeFitZoom());
                setSelectedNodeId(null);
                setSelectedEdgeId(null);
              }}
              title="Ajustar diagrama al ancho disponible"
              aria-label="Restablecer vista"
              className="bencho-press inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[4px] border border-rule bg-white text-ink-muted hover:border-ink/30 hover:text-ink sm:h-7 sm:w-7"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Vista dividida 9+3 en pantallas amplias para enmarcar todas las columnas sin recortes */}
        <div className="grid lg:grid-cols-12">
          <div
            ref={stageRef}
            style={{ touchAction: 'pan-y' }}
            className="atlas-glass-scroll relative overflow-x-auto overflow-y-visible border-b border-rule bg-[#F7FBFF] sm:max-h-[700px] sm:overflow-auto lg:col-span-8 lg:border-b-0 lg:border-r xl:col-span-9"
          >
            {/* Aviso cuando el filtro de tipo arroja 0 conexiones en el ecosistema activo */}
            {visibleEdges.length === 0 && (
              <div className="sticky left-3 top-3 z-20 m-3 inline-flex items-center gap-2 rounded-md border border-cobalt/30 bg-white/95 px-3 py-1.5 text-[12px] text-ink shadow-xs">
                <span>Este ecosistema no registra vínculos en este filtro.</span>
                <button
                  type="button"
                  onClick={() => setKindFilter('todos')}
                  className="cursor-pointer font-medium text-cobalt hover:underline"
                >
                  Ver todos
                </button>
              </div>
            )}
            {/* Aviso discreto no invasivo de Ctrl+rueda */}
            <div
              className={`pointer-events-none sticky left-3 top-3 z-20 inline-block rounded-[4px] border border-rule bg-white/95 px-2.5 py-1 text-[11.5px] text-ink shadow-xs transition-opacity duration-200 ${
                wheelHint ? 'opacity-100' : 'opacity-0'
              }`}
            >
              Usá Ctrl + rueda para hacer zoom o activá Rueda libre
            </div>

            <div
              className="relative mx-auto -mt-6 origin-top-left select-none"
              style={{
                width: `${layout.width * zoom}px`,
                height: `${layout.height * zoom}px`,
              }}
            >
              <div
                className="relative origin-top-left"
                style={{
                  width: `${layout.width}px`,
                  height: `${layout.height}px`,
                  transform: `scale(${zoom})`,
                  transition: 'transform 140ms var(--ease-out)',
                }}
              >
                {/* Títulos de capa arquitectónica */}
                {layout.columns.map((col) => (
                  <div
                    key={col.index}
                    className="pointer-events-none absolute top-3 text-[11px] font-medium text-ink-muted"
                    style={{ left: `${col.x}px`, width: `${col.width}px` }}
                  >
                    {col.label}
                  </div>
                ))}

                {/* Capa SVG de conexiones */}
                <svg
                  width={layout.width}
                  height={layout.height}
                  viewBox={`0 0 ${layout.width} ${layout.height}`}
                  className="pointer-events-none absolute inset-0 overflow-visible"
                  aria-hidden="true"
                >
                  {visibleEdges.map((edge) => {
                    const meta = B2B_EDGE_META[edge.kind];
                    const isSelected = selectedEdgeId === edge.id;
                    const isActive = !highlight.hasFocus || highlight.activeEdges.has(edge.id);
                    const isLit = highlight.hasFocus && highlight.activeEdges.has(edge.id);
                    const strokeColor = isLit || isSelected ? meta.color : '#B8CDE2';
                    const strokeWidth = isSelected ? 2.2 : isLit ? 1.85 : 1.2;

                    return (
                      <g
                        key={edge.id}
                        style={{
                          opacity: isActive ? 1 : 0.12,
                          transition: 'opacity 160ms var(--ease-out)',
                        }}
                      >
                        <path
                          d={edge.path}
                          fill="none"
                          stroke="transparent"
                          strokeWidth={14}
                          className="pointer-events-auto cursor-pointer"
                          onMouseEnter={() => setHoveredId(edge.id)}
                          onMouseLeave={() => setHoveredId(null)}
                          onClick={() => {
                            setSelectedEdgeId(edge.id);
                            setSelectedNodeId(null);
                          }}
                        />
                        <path
                          d={edge.path}
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth={strokeWidth}
                          strokeDasharray={meta.dashed ? '4 4' : undefined}
                          strokeLinecap="round"
                          style={{
                            transition: 'stroke 160ms var(--ease-out)',
                          }}
                        />
                        {(isLit || isSelected) && !meta.dashed && (
                          <path
                            d={edge.path}
                            fill="none"
                            stroke="#FFFFFF"
                            strokeOpacity={0.78}
                            strokeWidth={1.5}
                            strokeLinecap="round"
                            className="atlas-edge-flow"
                          />
                        )}
                        <circle cx={edge.startX} cy={edge.startY} r={2.2} fill={strokeColor} />
                        <circle
                          cx={edge.endX}
                          cy={edge.endY}
                          r={isLit || isSelected ? 3.2 : 2.5}
                          fill={strokeColor}
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Tarjetas de empresa posicionadas con precisión */}
                {layout.nodes.map((pn) => {
                  const isSelected = selectedNodeId === pn.node.empresa_id;
                  const isActive = !highlight.hasFocus || highlight.activeNodes.has(pn.node.empresa_id);
                  const isDimmed = highlight.hasFocus && !isActive;

                  return (
                    <button
                      key={pn.node.empresa_id}
                      type="button"
                      onClick={() => {
                        setSelectedNodeId((prev) =>
                          prev === pn.node.empresa_id ? null : pn.node.empresa_id
                        );
                        setSelectedEdgeId(null);
                      }}
                      onMouseEnter={() => setHoveredId(pn.node.empresa_id)}
                      onMouseLeave={() => setHoveredId(null)}
                      className={`atlas-b2b-node bencho-press absolute flex cursor-pointer items-center gap-2.5 rounded-[6px] border bg-white px-2.5 text-left ${
                        isSelected
                          ? 'border-cobalt shadow-[0_0_0_3px_rgba(14,107,168,0.14),0_6px_16px_-8px_rgba(12,29,51,0.24)]'
                          : 'border-rule shadow-[0_1px_2px_rgba(12,29,51,0.05),0_4px_10px_-6px_rgba(12,29,51,0.09)]'
                      }`}
                      style={{
                        left: `${pn.x}px`,
                        top: `${pn.y}px`,
                        width: `${pn.width}px`,
                        height: `${pn.height}px`,
                        opacity: isDimmed ? 0.24 : 1,
                        transition:
                          'opacity 160ms var(--ease-out), border-color 160ms var(--ease-out), box-shadow 160ms var(--ease-out), transform 120ms var(--ease-out)',
                      }}
                    >
                      <div className="shrink-0">
                        <CompanyLogo
                          empresaId={pn.node.empresa_id}
                          empresaNombre={pn.node.razon_social}
                          size="xs"
                          eager
                          fallbackIconId={pn.node.productoPrincipalIcono ?? undefined}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-medium leading-tight text-ink">
                          {shortCompanyLabel(pn.node.razon_social)}
                        </p>
                        <p className="mt-0.5 truncate text-[10.5px] leading-tight text-ink-muted tabular-nums">
                          {pn.node.ticker
                            ? `${ROL_SHORT_LABEL[pn.node.rol_societario]} · ${pn.node.ticker}`
                            : ROL_SHORT_LABEL[pn.node.rol_societario]}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Inspector derecho */}
          <aside className="flex flex-col justify-between bg-white p-5 lg:col-span-4 xl:col-span-3">
            {selectedEdge ? (
              <div key={`edge-panel-${selectedEdge.id}`} className="space-y-4">
                <div>
                  <p
                    className="text-[12px] font-medium"
                    style={{ color: B2B_EDGE_META[selectedEdge.kind].color }}
                  >
                    {B2B_EDGE_META[selectedEdge.kind].label}
                  </p>
                  <h3 className="mt-1 font-display text-[19px] font-normal leading-snug text-ink">
                    {shortCompanyLabel(nodesById.get(selectedEdge.sourceId)?.razon_social ?? selectedEdge.sourceId)}
                    {' → '}
                    {shortCompanyLabel(nodesById.get(selectedEdge.targetId)?.razon_social ?? selectedEdge.targetId)}
                  </h3>
                </div>

                {selectedEdge.b2bEdge ? (
                  <dl className="space-y-3 border-t border-rule pt-3.5 text-[13px]">
                    <div>
                      <dt className="text-[12px] text-ink-muted">Insumo o servicio</dt>
                      <dd className="mt-0.5 font-medium text-ink">
                        {selectedEdge.b2bEdge.insumo_o_servicio}
                      </dd>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <dt className="text-[12px] text-ink-muted">Magnitud auditada</dt>
                        <dd className="mt-0.5 font-medium text-ink tabular-nums">
                          {selectedEdge.b2bEdge.volumen_label ?? 'Sin cifra pública'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[12px] text-ink-muted">Relación</dt>
                        <dd className="mt-0.5 text-ink">
                          {RELACION_SOC_LABEL[selectedEdge.b2bEdge.relacion_societaria]}
                        </dd>
                      </div>
                    </div>
                    {selectedEdge.b2bEdge.planta_cliente_nombre && (
                      <div>
                        <dt className="text-[12px] text-ink-muted">Planta destino</dt>
                        <dd className="mt-0.5 text-ink">
                          {selectedEdge.b2bEdge.planta_cliente_nombre}
                        </dd>
                      </div>
                    )}
                    <div>
                      <dt className="text-[12px] text-ink-muted">
                        Respaldo primario ({selectedEdge.b2bEdge.anio})
                      </dt>
                      <dd className="mt-0.5 text-[12px] leading-relaxed text-ink-muted">
                        {selectedEdge.b2bEdge.cita_ubicacion}
                      </dd>
                    </div>
                  </dl>
                ) : selectedEdge.corporateEdge ? (
                  <dl className="space-y-3 border-t border-rule pt-3.5 text-[13px]">
                    <div>
                      <dt className="text-[12px] text-ink-muted">Participación declarada</dt>
                      <dd className="mt-0.5 font-medium text-ink tabular-nums">
                        {selectedEdge.corporateEdge.participacion_pct !== null
                          ? `${selectedEdge.corporateEdge.participacion_pct.toLocaleString('es-AR')}%`
                          : 'Sociedad vinculada / controlada'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[12px] text-ink-muted">Rol de la filial</dt>
                      <dd className="mt-0.5 text-ink">
                        {ROL_SHORT_LABEL[selectedEdge.corporateEdge.rol_filial]}
                      </dd>
                    </div>
                  </dl>
                ) : null}

                <div className="flex flex-wrap gap-2 border-t border-rule pt-3.5">
                  <a
                    href={`/empresas/${selectedEdge.sourceId}`}
                    className="bencho-press inline-flex items-center gap-1 rounded-[4px] border border-rule bg-stone-tint px-2.5 py-1.5 text-[12px] font-medium text-ink hover:border-cobalt hover:text-cobalt"
                  >
                    <span>{shortCompanyLabel(nodesById.get(selectedEdge.sourceId)?.razon_social ?? '')}</span>
                  </a>
                  <a
                    href={`/empresas/${selectedEdge.targetId}`}
                    className="bencho-press inline-flex items-center rounded-[4px] bg-cobalt px-2.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#0B5688]"
                  >
                    {shortCompanyLabel(nodesById.get(selectedEdge.targetId)?.razon_social ?? '')}
                  </a>
                  {selectedEdge.b2bEdge?.producto_id && selectedEdge.b2bEdge.planta_cliente_id && (
                    <a
                      href={buildProductPlantUrl({
                        planta_id: selectedEdge.b2bEdge.planta_cliente_id,
                        producto_id: selectedEdge.b2bEdge.producto_id,
                        empresa_id: selectedEdge.b2bEdge.cliente_empresa_id,
                        nombre: selectedEdge.b2bEdge.planta_cliente_nombre ?? undefined,
                      })}
                      className="bencho-press inline-flex items-center gap-1 rounded-[4px] border border-rule bg-white px-2.5 py-1.5 text-[12px] font-medium text-ink hover:border-cobalt hover:text-cobalt"
                    >
                      <span>Ver planta</span>
                    </a>
                  )}
                </div>
              </div>
            ) : selectedNode ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CompanyLogo
                    empresaId={selectedNode.empresa_id}
                    empresaNombre={selectedNode.razon_social}
                    size="sm"
                    eager
                    fallbackIconId={selectedNode.productoPrincipalIcono ?? undefined}
                  />
                  <div className="min-w-0">
                    <p className="text-[12px] text-ink-muted">
                      {ROL_SHORT_LABEL[selectedNode.rol_societario]}
                      {selectedNode.cuit ? ` · CUIT ${selectedNode.cuit}` : ''}
                    </p>
                    <h3 className="mt-0.5 font-display text-[19px] font-normal leading-snug text-ink">
                      {selectedNode.razon_social}
                    </h3>
                  </div>
                </div>

                <div className="border-t border-rule pt-3.5">
                  <p className="text-[12px] font-medium text-ink-muted">
                    Conexiones en este ecosistema ({selectedNodeEdges.length})
                  </p>
                  <ul className="mt-2 max-h-[300px] space-y-1.5 overflow-y-auto pr-1">
                    {selectedNodeEdges.map((e) => {
                      const isOut = e.sourceId === selectedNode.empresa_id;
                      const peerId = isOut ? e.targetId : e.sourceId;
                      const peer = nodesById.get(peerId);
                      const meta = B2B_EDGE_META[e.kind];
                      return (
                        <li key={e.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedEdgeId(e.id);
                              setSelectedNodeId(null);
                            }}
                            onMouseEnter={() => setHoveredId(e.id)}
                            onMouseLeave={() => setHoveredId(null)}
                            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[4px] border border-rule/80 bg-stone-tint/60 px-2.5 py-2 text-left text-[12.5px] transition-colors duration-150 hover:border-cobalt/60 hover:bg-white"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-medium text-ink">
                                {isOut ? '→ ' : '← '}
                                {peer ? shortCompanyLabel(peer.razon_social) : peerId}
                              </p>
                              <p className="truncate text-[11.5px] text-ink-muted">
                                {e.b2bEdge?.insumo_o_servicio ?? meta.label}
                              </p>
                            </div>
                            <span
                              className="shrink-0 text-[11px] font-medium tabular-nums"
                              style={{ color: meta.color }}
                            >
                              {e.label ?? meta.shortLabel}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="border-t border-rule pt-3.5">
                  <a
                    href={`/empresas/${selectedNode.empresa_id}`}
                    className="bencho-press inline-flex items-center rounded-[4px] bg-cobalt px-3.5 py-1.5 text-[12.5px] font-medium text-white transition-colors duration-150 hover:bg-[#0B5688]"
                  >
                    Abrir ficha completa
                  </a>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-[12px] font-medium text-cobalt">
                    {B2B_CLUSTER_TABS.find((t) => t.id === activeCluster)?.etiquetaCorta}
                  </p>
                  <h3 className="mt-1 font-display text-[19px] font-normal leading-snug text-ink">
                    Nodos articuladores del circuito
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">
                    Hacé clic en una empresa o una línea de conexión para aislar su red directa y
                    ver magnitudes y fuentes primarias.
                  </p>
                </div>

                <ul className="space-y-1.5 border-t border-rule pt-3.5">
                  {clusterHubs.map(({ node, degree }) => (
                    <li key={node.empresa_id}>
                      <button
                        type="button"
                        onClick={() => setSelectedNodeId(node.empresa_id)}
                        onMouseEnter={() => setHoveredId(node.empresa_id)}
                        onMouseLeave={() => setHoveredId(null)}
                        className="flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[4px] border border-rule/80 bg-stone-tint/50 px-2.5 py-2 text-left transition-colors duration-150 hover:border-cobalt/60 hover:bg-white"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <CompanyLogo
                            empresaId={node.empresa_id}
                            empresaNombre={node.razon_social}
                            size="xs"
                            fallbackIconId={node.productoPrincipalIcono ?? undefined}
                          />
                          <span className="truncate text-[12.5px] font-medium text-ink">
                            {shortCompanyLabel(node.razon_social)}
                          </span>
                        </div>
                        <span className="shrink-0 text-[11.5px] text-ink-muted tabular-nums">
                          {degree} {degree === 1 ? 'vínculo' : 'vínculos'}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Leyenda compacta de colores semánticos */}
            <div className="mt-5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 border-t border-rule pt-3 text-[11.5px] text-ink-muted">
              {(['logistica_ducto', 'energia_electrica', 'suministro_insumo', 'societaria'] as const).map(
                (k) => {
                  const meta = B2B_EDGE_META[k];
                  return (
                    <span key={k} className="inline-flex items-center gap-1.5">
                      <span
                        className="inline-block h-[2px] w-3.5"
                        style={{
                          backgroundColor: meta.dashed ? 'transparent' : meta.color,
                          borderTop: meta.dashed ? `2px dashed ${meta.color}` : undefined,
                        }}
                      />
                      <span>{meta.shortLabel}</span>
                    </span>
                  );
                }
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
});
