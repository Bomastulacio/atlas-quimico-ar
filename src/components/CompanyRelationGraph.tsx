import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import type { B2BGraphEdge, B2BGraphNode } from '@/data';
import {
  B2B_EDGE_META,
  RELACION_SOC_LABEL,
  ROL_SHORT_LABEL,
  computeEgoLayout,
  shortCompanyLabel,
  type PositionedEdge,
} from '@/lib/b2bGraphLayout';
import { buildProductPlantUrl } from '@/lib/productLinks';
import { CompanyLogo } from './CompanyLogo';
import { ArrowRight } from './AtlasIcons';

interface CompanyRelationGraphProps {
  focusNode: B2BGraphNode;
  matrizNode: B2BGraphNode | null;
  filialesNodes: B2BGraphNode[];
  incomingEdges: B2BGraphEdge[];
  outgoingEdges: B2BGraphEdge[];
  relatedNodes: B2BGraphNode[];
}

type SelectionState =
  | { type: 'node'; id: string }
  | { type: 'edge'; id: string };

export const CompanyRelationGraph = memo(function CompanyRelationGraph({
  focusNode,
  matrizNode,
  filialesNodes,
  incomingEdges,
  outgoingEdges,
  relatedNodes,
}: CompanyRelationGraphProps) {
  const [selection, setSelection] = useState<SelectionState>({
    type: 'node',
    id: focusNode.empresa_id,
  });
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const nodesById = useMemo(() => {
    const map = new Map<string, B2BGraphNode>();
    map.set(focusNode.empresa_id, focusNode);
    if (matrizNode) map.set(matrizNode.empresa_id, matrizNode);
    for (const f of filialesNodes) map.set(f.empresa_id, f);
    for (const n of relatedNodes) map.set(n.empresa_id, n);
    return map;
  }, [focusNode, matrizNode, filialesNodes, relatedNodes]);

  const layout = useMemo(
    () =>
      computeEgoLayout({
        focusNode,
        matrizNode,
        filialesNodes,
        incomingEdges,
        outgoingEdges,
        nodesById,
      }),
    [focusNode, matrizNode, filialesNodes, incomingEdges, outgoingEdges, nodesById]
  );

  // Atajo Esc sin animación para volver al foco central
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setSelection({ type: 'node', id: focusNode.empresa_id });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusNode.empresa_id]);

  const handleSelectNode = useCallback((id: string) => {
    setSelection({ type: 'node', id });
  }, []);

  const handleSelectEdge = useCallback((id: string) => {
    setSelection({ type: 'edge', id });
  }, []);

  const edgeById = useMemo(
    () => new Map(layout.edges.map((e) => [e.id, e])),
    [layout.edges]
  );

  // Determinar qué nodos y aristas quedan iluminados según hover o selección activa
  const highlightSet = useMemo(() => {
    const activeNodeIds = new Set<string>();
    const activeEdgeIds = new Set<string>();

    const checkId = hoveredId;
    if (checkId) {
      if (edgeById.has(checkId)) {
        const edge = edgeById.get(checkId)!;
        activeEdgeIds.add(edge.id);
        activeNodeIds.add(edge.sourceId);
        activeNodeIds.add(edge.targetId);
        return { activeNodeIds, activeEdgeIds, hasFilter: true };
      }
      if (nodesById.has(checkId)) {
        activeNodeIds.add(checkId);
        for (const e of layout.edges) {
          if (e.sourceId === checkId || e.targetId === checkId) {
            activeEdgeIds.add(e.id);
            activeNodeIds.add(e.sourceId);
            activeNodeIds.add(e.targetId);
          }
        }
        return { activeNodeIds, activeEdgeIds, hasFilter: true };
      }
    }

    if (selection.type === 'edge') {
      const edge = edgeById.get(selection.id);
      if (edge) {
        activeEdgeIds.add(edge.id);
        activeNodeIds.add(edge.sourceId);
        activeNodeIds.add(edge.targetId);
        return { activeNodeIds, activeEdgeIds, hasFilter: true };
      }
    } else if (selection.id !== focusNode.empresa_id) {
      activeNodeIds.add(selection.id);
      for (const e of layout.edges) {
        if (e.sourceId === selection.id || e.targetId === selection.id) {
          activeEdgeIds.add(e.id);
          activeNodeIds.add(e.sourceId);
          activeNodeIds.add(e.targetId);
        }
      }
      return { activeNodeIds, activeEdgeIds, hasFilter: true };
    }

    return { activeNodeIds, activeEdgeIds, hasFilter: false };
  }, [hoveredId, selection, edgeById, nodesById, layout.edges, focusNode.empresa_id]);

  // Datos para el inspector lateral derecho
  const selectedEdge: PositionedEdge | null =
    selection.type === 'edge' ? (edgeById.get(selection.id) ?? null) : null;
  const selectedNode: B2BGraphNode | null =
    selection.type === 'node' ? (nodesById.get(selection.id) ?? focusNode) : null;

  const selectedNodeLinks = useMemo(() => {
    if (!selectedNode) return [];
    return layout.edges.filter(
      (e) =>
        e.sourceId === selectedNode.empresa_id || e.targetId === selectedNode.empresa_id
    );
  }, [selectedNode, layout.edges]);

  // Leyenda mínima solo de tipos presentes en este diagrama
  const presentKinds = useMemo(() => {
    const kinds = new Set(layout.edges.map((e) => e.kind));
    return [...kinds];
  }, [layout.edges]);

  return (
    <div className="atlas-surface overflow-hidden rounded-[8px]">
      {/* Barra superior compacta neutra (40px, sin botones azul sólido que compitan) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-white px-4 py-2.5 text-[12.5px]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-ink-muted">
          {presentKinds.map((kind) => {
            const meta = B2B_EDGE_META[kind];
            return (
              <span key={kind} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block h-[2px] w-4 rounded-full"
                  style={{
                    backgroundColor: meta.dashed ? 'transparent' : meta.color,
                    borderTop: meta.dashed ? `2px dashed ${meta.color}` : undefined,
                  }}
                />
                <span>{meta.shortLabel}</span>
              </span>
            );
          })}
        </div>
        <div className="flex items-center gap-3 text-[12px] text-ink-muted tabular-nums">
          <span>
            {incomingEdges.length} prov. · {outgoingEdges.length} clientes
            {filialesNodes.length > 0 ? ` · ${filialesNodes.length} filiales` : ''}
          </span>
          {selection.id !== focusNode.empresa_id && (
            <button
              type="button"
              onClick={() => handleSelectNode(focusNode.empresa_id)}
              className="bencho-press cursor-pointer rounded-[4px] border border-rule bg-stone-tint px-2 py-0.5 text-[12px] font-medium text-ink transition-colors duration-150 hover:border-cobalt hover:text-cobalt"
            >
              Centrar en {shortCompanyLabel(focusNode.razon_social)}
            </button>
          )}
        </div>
      </div>

      {/* Vista dividida 8+4: plano arquitectónico punteado + inspector técnico derecho */}
      <div className="grid lg:grid-cols-12">
        <div className="atlas-drafting-grid relative overflow-x-auto border-b border-rule lg:col-span-8 lg:border-b-0 lg:border-r">
          <div
            className="relative mx-auto select-none"
            style={{
              width: `${layout.width}px`,
              height: `${layout.height}px`,
              minWidth: `${layout.width}px`,
            }}
          >
            {/* Encabezados sutiles de columna */}
            {layout.columns.map((col) => (
              <div
                key={col.index}
                className="pointer-events-none absolute top-2.5 text-[11px] font-medium text-ink-muted/85"
                style={{ left: `${col.x}px`, width: `${col.width}px` }}
              >
                {col.label}
              </div>
            ))}

            {/* Capa SVG de conectores ortogonales/curvos con flujo animado solo en circuito activo */}
            <svg
              width={layout.width}
              height={layout.height}
              viewBox={`0 0 ${layout.width} ${layout.height}`}
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
            >
              {layout.edges.map((edge) => {
                const meta = B2B_EDGE_META[edge.kind];
                const isSelected = selection.type === 'edge' && selection.id === edge.id;
                const isActive = !highlightSet.hasFilter || highlightSet.activeEdgeIds.has(edge.id);
                const isHighlighted = highlightSet.hasFilter && highlightSet.activeEdgeIds.has(edge.id);
                const strokeColor = isHighlighted || isSelected ? meta.color : '#AFC6DC';
                const strokeWidth = isSelected ? 2.2 : isHighlighted ? 1.85 : 1.3;
                const opacity = isActive ? 1 : 0.16;

                return (
                  <g
                    key={edge.id}
                    style={{
                      opacity,
                      transition: 'opacity 160ms var(--ease-out)',
                    }}
                  >
                    {/* Área hit-target invisible clickeable */}
                    <path
                      d={edge.path}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={14}
                      className="pointer-events-auto cursor-pointer"
                      onMouseEnter={() => setHoveredId(edge.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => handleSelectEdge(edge.id)}
                    />
                    {/* Trazo base */}
                    <path
                      d={edge.path}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={strokeWidth}
                      strokeDasharray={meta.dashed ? '4 4' : undefined}
                      strokeLinecap="round"
                      style={{
                        transition: 'stroke 160ms var(--ease-out), stroke-width 160ms var(--ease-out)',
                      }}
                    />
                    {/* Pulso de dirección estilo Vercel/Clerk solo sobre la arista activa */}
                    {(isSelected || isHighlighted) && !meta.dashed && (
                      <path
                        d={edge.path}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeOpacity={0.75}
                        strokeWidth={1.6}
                        strokeLinecap="round"
                        className="atlas-edge-flow"
                      />
                    )}
                    {/* Puntos terminales en puertos */}
                    <circle cx={edge.startX} cy={edge.startY} r={2.5} fill={strokeColor} />
                    <circle
                      cx={edge.endX}
                      cy={edge.endY}
                      r={isHighlighted || isSelected ? 3.4 : 2.8}
                      fill={strokeColor}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Etiquetas discretas sobre aristas societarias o seleccionadas */}
            {layout.edges.map((edge) => {
              const showPill =
                edge.kind === 'societaria' ||
                (selection.type === 'edge' && selection.id === edge.id) ||
                hoveredId === edge.id;
              if (!showPill || !edge.label) return null;
              const meta = B2B_EDGE_META[edge.kind];
              const isCorporate = edge.kind === 'societaria';
              const labelX = isCorporate ? edge.midX : edge.midX + 22;
              return (
                <button
                  key={`lbl-${edge.id}`}
                  type="button"
                  onClick={() => handleSelectEdge(edge.id)}
                  onMouseEnter={() => setHoveredId(edge.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className="absolute z-20 max-w-[180px] -translate-x-1/2 -translate-y-1/2 cursor-pointer truncate whitespace-nowrap rounded-[4px] border bg-white/96 px-1.5 py-0.5 text-[10.5px] font-medium tabular-nums shadow-xs"
                  style={{
                    left: `${labelX}px`,
                    top: `${edge.midY}px`,
                    borderColor: meta.color,
                    color: meta.color,
                  }}
                >
                  {edge.label}
                </button>
              );
            })}

            {/* Tarjetas de nodos táctiles (HTML nítido sobre el mismo plano de coordenadas) */}
            {layout.nodes.map((pn) => {
              const isSelected = selection.type === 'node' && selection.id === pn.node.empresa_id;
              const isActive =
                !highlightSet.hasFilter || highlightSet.activeNodeIds.has(pn.node.empresa_id);
              const label = shortCompanyLabel(pn.node.razon_social);

              return (
                <button
                  key={pn.node.empresa_id}
                  type="button"
                  onClick={() => handleSelectNode(pn.node.empresa_id)}
                  onMouseEnter={() => setHoveredId(pn.node.empresa_id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={`atlas-b2b-node bencho-press absolute flex cursor-pointer items-center gap-2.5 rounded-[6px] border bg-white px-2.5 text-left ${
                    pn.isFocus
                      ? 'border-cobalt shadow-[0_0_0_3px_rgba(14,107,168,0.12),0_6px_18px_-10px_rgba(12,29,51,0.28)]'
                      : isSelected
                        ? 'border-cobalt shadow-[0_0_0_2px_rgba(14,107,168,0.14)]'
                        : 'border-rule shadow-[0_1px_2px_rgba(12,29,51,0.05),0_4px_12px_-6px_rgba(12,29,51,0.09)]'
                  }`}
                  style={{
                    left: `${pn.x}px`,
                    top: `${pn.y}px`,
                    width: `${pn.width}px`,
                    height: `${pn.height}px`,
                    opacity: isActive ? 1 : 0.28,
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
                    <p className="truncate text-[12.5px] font-medium leading-tight text-ink">
                      {label}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] leading-tight text-ink-muted tabular-nums">
                      {pn.badgeText ??
                        (pn.node.ticker
                          ? `${ROL_SHORT_LABEL[pn.node.rol_societario]} · ${pn.node.ticker}`
                          : ROL_SHORT_LABEL[pn.node.rol_societario])}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Inspector técnico derecho (mismo lenguaje editorial del PFD) */}
        <aside className="flex flex-col justify-between bg-white p-5 lg:col-span-4">
          {selectedEdge ? (
            <div className="space-y-4">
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
                      <dt className="text-[12px] text-ink-muted">Vínculo societario</dt>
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
                    <dt className="text-[12px] text-ink-muted">Respaldo primario ({selectedEdge.b2bEdge.anio})</dt>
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
                    <dt className="text-[12px] text-ink-muted">Rol de la sociedad filial</dt>
                    <dd className="mt-0.5 text-ink">
                      {ROL_SHORT_LABEL[selectedEdge.corporateEdge.rol_filial]}
                    </dd>
                  </div>
                </dl>
              ) : null}

              <div className="flex flex-wrap gap-2 border-t border-rule pt-3.5">
                {(() => {
                  const otherId =
                    selectedEdge.sourceId === focusNode.empresa_id
                      ? selectedEdge.targetId
                      : selectedEdge.sourceId;
                  const other = nodesById.get(otherId);
                  if (!other) return null;
                  return (
                    <a
                      href={`/empresas/${other.empresa_id}`}
                      className="bencho-press inline-flex items-center gap-1.5 rounded-[4px] bg-cobalt px-3 py-1.5 text-[12.5px] font-medium text-white transition-colors duration-150 hover:bg-[#0B5688]"
                    >
                      <span>Ficha de {shortCompanyLabel(other.razon_social)}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  );
                })()}
                {selectedEdge.b2bEdge?.producto_id && selectedEdge.b2bEdge.planta_cliente_id && (
                  <a
                    href={buildProductPlantUrl({
                      planta_id: selectedEdge.b2bEdge.planta_cliente_id,
                      producto_id: selectedEdge.b2bEdge.producto_id,
                      empresa_id: selectedEdge.b2bEdge.cliente_empresa_id,
                      nombre: selectedEdge.b2bEdge.planta_cliente_nombre ?? undefined,
                    })}
                    className="bencho-press inline-flex items-center gap-1.5 rounded-[4px] border border-rule bg-stone-tint px-3 py-1.5 text-[12.5px] font-medium text-ink transition-colors duration-150 hover:border-cobalt hover:text-cobalt"
                  >
                    <span>Ver planta destino</span>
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
                  Conexiones visibles en este esquema ({selectedNodeLinks.length})
                </p>
                <ul className="mt-2 max-h-[250px] space-y-1.5 overflow-y-auto pr-1">
                  {selectedNodeLinks.map((e) => {
                    const isOut = e.sourceId === selectedNode.empresa_id;
                    const peerId = isOut ? e.targetId : e.sourceId;
                    const peer = nodesById.get(peerId);
                    const meta = B2B_EDGE_META[e.kind];
                    return (
                      <li key={e.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectEdge(e.id)}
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

              {selectedNode.empresa_id !== focusNode.empresa_id && (
                <div className="border-t border-rule pt-3.5">
                  <a
                    href={`/empresas/${selectedNode.empresa_id}`}
                    className="bencho-press inline-flex items-center gap-1.5 rounded-[4px] bg-cobalt px-3.5 py-1.5 text-[12.5px] font-medium text-white transition-colors duration-150 hover:bg-[#0B5688]"
                  >
                    <span>Abrir ficha completa</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>
          ) : null}

          <p className="mt-4 border-t border-rule pt-3 text-[11.5px] text-ink-muted">
            Seleccioná cualquier empresa o línea de flujo para auditar su insumo, volumen y fuente primaria.
          </p>
        </aside>
      </div>
    </div>
  );
});
