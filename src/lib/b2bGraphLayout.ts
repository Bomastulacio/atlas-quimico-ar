/**
 * Motor determinista de layout y trazado SVG para diagramas de relaciones B2B y societarias
 * (estilo editorial cartográfico + precisión arquitectónica tipo Clerk / Vercel).
 *
 * 100% dirigido por datos desde `B2BNetworkGraphData`: cero empresas o aristas hardcodeadas.
 */
import type {
  B2BCorporateEdge,
  B2BGraphEdge,
  B2BGraphNode,
  B2BNetworkGraphData,
} from '@/data';
import type { Empresa, VinculoB2B } from '@/schemas';

export type B2BClusterId =
  | 'vaca_muerta'
  | 'petroquimica_refinacion'
  | 'metales_cemento_litio'
  | 'agroindustria_alimentos'
  | 'nacional';

export type B2BVisualEdgeKind =
  | 'energia_electrica'
  | 'suministro_insumo'
  | 'logistica_ducto'
  | 'logistica_puerto'
  | 'ingenieria_montaje'
  | 'comercializacion_producto'
  | 'societaria';

export const B2B_EDGE_META: Record<
  B2BVisualEdgeKind,
  { label: string; shortLabel: string; color: string; dashed?: boolean }
> = {
  suministro_insumo: {
    label: 'Suministro de insumo',
    shortLabel: 'Insumos',
    color: '#0D8A6A',
  },
  energia_electrica: {
    label: 'Energía eléctrica / vapor',
    shortLabel: 'Energía',
    color: '#D95D24',
  },
  logistica_ducto: {
    label: 'Transporte por ducto',
    shortLabel: 'Ductos',
    color: '#0E6BA8',
  },
  logistica_puerto: {
    label: 'Ferrocarril y puerto',
    shortLabel: 'Tren y puerto',
    color: '#0E6BA8',
  },
  ingenieria_montaje: {
    label: 'Ingeniería y montaje',
    shortLabel: 'Ingeniería',
    color: '#48627F',
  },
  comercializacion_producto: {
    label: 'Red comercial',
    shortLabel: 'Comercial',
    color: '#48627F',
  },
  societaria: {
    label: 'Participación societaria',
    shortLabel: 'Societaria',
    color: '#48627F',
    dashed: true,
  },
};

export const ROL_SHORT_LABEL: Record<Empresa['rol_societario'], string> = {
  operadora_industrial: 'Operadora',
  logistica_puerto: 'Ducto / logística',
  energia_utilidades: 'Energía',
  comercializadora: 'Comercial',
  ingenieria_servicios: 'Ingeniería',
  vpu_rigi: 'Vehículo RIGI',
  holding: 'Holding',
  agrupamiento: 'Agrupamiento',
};

export const RELACION_SOC_LABEL: Record<VinculoB2B['relacion_societaria'], string> = {
  controlada: 'Controlada',
  vinculada_jv: 'Vinculada / JV',
  tercero_independiente: 'Tercero independiente',
};

const DISPLAY_ALIASES: Array<[RegExp, string]> = [
  [/^Oleoductos del Valle/i, 'Oldelval'],
  [/^Transportadora de Gas del Sur/i, 'TGS'],
  [/^Terminales Marítimas Patagónicas/i, 'Termap'],
  [/^Oleoducto Trasandino/i, 'OTASA'],
  [/^Operadora de Estaciones de Servicio/i, 'OPESSA (YPF)'],
  [/^YPF Energía Eléctrica/i, 'YPF Luz'],
  [/^Gas y Petróleo del Neuquén/i, 'GyP Neuquén'],
  [/^Hidroeléctrica Futaleufú/i, 'Hidroeléctrica Futaleufú'],
  [/^INFA Ingeniería/i, 'INFA Ingeniería'],
  [/^Aluar Aluminio Argentino/i, 'Aluar'],
  [/^Pan American Energy/i, 'Pan American Energy'],
  [/^Vista Energy Argentina/i, 'Vista Energy'],
  [/^Chevron Argentina/i, 'Chevron Argentina'],
  [/^Shell Argentina/i, 'Shell Argentina'],
  [/^Central Puerto/i, 'Central Puerto'],
  [/^Pampa Energía/i, 'Pampa Energía'],
  [/^Compañía Mega/i, 'Compañía Mega'],
  [/^Dow Argentina/i, 'Dow (PBBPolisur)'],
  [/^Unipar Indupa/i, 'Unipar Indupa'],
  [/^Solalban Energía/i, 'Solalban Energía'],
  [/^Ternium Argentina/i, 'Ternium Argentina'],
  [/^Loma Negra/i, 'Loma Negra'],
  [/^Ferrosur Roca/i, 'Ferrosur Roca'],
  [/^Air Liquide Argentina/i, 'Air Liquide'],
  [/^Rio Tinto Litio/i, 'Rio Tinto Litio'],
  [/^Rio Tinto Lithium/i, 'Rio Tinto Litio'],
  [/^Minera del Altiplano/i, 'Minera del Altiplano'],
  [/^Sales de Jujuy/i, 'Sales de Jujuy'],
  [/^Rincón Mining/i, 'Rincón Mining (RIGI)'],
  [/^Papel Misionero/i, 'Papel Misionero'],
  [/^Cervecería y Maltería Quilmes/i, 'Quilmes'],
  [/^Compañía Industrial Cervecera/i, 'CCU Argentina'],
  [/^Compañía Azucarera Los Balcanes/i, 'Los Balcanes'],
  [/^Compañía Bioenergética La Florida/i, 'Bioenergética La Florida'],
  [/^Molinos Río de la Plata/i, 'Molinos Río de la Plata'],
  [/^Establecimiento Las Marías/i, 'Las Marías'],
  [/^Cooperativa Agrícola de la Colonia Liebig/i, 'Colonia Liebig'],
  [/^Productores de Yerba Mate de Santo Pipó/i, 'Santo Pipó (Piporé)'],
  [/^Mastellone Hnos/i, 'Mastellone'],
  [/^Sucesores de Alfredo Williner/i, 'Williner (Ilolay)'],
  [/^Seaboard Energías Renovables/i, 'Seaboard (Tabacal)'],
  [/^Ledesma S\.A\.A\.I/i, 'Ledesma'],
  [/^Laboratorios Bagó/i, 'Grupo Bagó'],
  [/^Química Montpellier/i, 'Química Montpellier'],
  [/^Laboratorios Casasco/i, 'Casasco'],
  [/^Biosintex/i, 'Biosintex'],
  [/^Coca-Cola FEMSA/i, 'Coca-Cola FEMSA'],
  [/^Central Costanera/i, 'Central Costanera'],
  [/^Swift Argentina/i, 'Swift Argentina'],
  [/^Quickfood/i, 'Quickfood (Marfrig)'],
  [/^Frigorífico Gorina/i, 'Frigorífico Gorina'],
  [/^Frigorífico Rioplatense/i, 'Frigorífico Rioplatense'],
  [/^Granja Tres Arroyos/i, 'Granja Tres Arroyos'],
  [/^Las Camelias/i, 'Las Camelias'],
  [/^Paladini/i, 'Paladini'],
  [/^Sinteplast/i, 'Sinteplast'],
  [/^Akzo Nobel Argentina/i, 'AkzoNobel (Alba)'],
  [/^Sherwin-Williams Argentina/i, 'Sherwin-Williams'],
  [/^Disal S\.A\./i, 'Disal (Tersuave)'],
  [/^Fadepa/i, 'Fadepa'],
  [/^PPG Industries Argentina/i, 'PPG Industries'],
  [/^Derivados Vínicos/i, 'Dervinsa'],
  [/^FECOVITA/i, 'FECOVITA'],
  [/^Grupo Peñaflor/i, 'Grupo Peñaflor'],
  [/^ENAV/i, 'ENAV'],
  [/^Mosto Mat/i, 'Mosto Mat'],
  [/^La Riojana/i, 'La Riojana'],
  [/^Continental Armadores de Pesca/i, 'Conarpesa'],
  [/^Iberconsa de Argentina/i, 'Iberconsa'],
  [/^Pesquera Santa Cruz/i, 'Pesquera Santa Cruz'],
  [/^Harinas Patagónicas/i, 'Harinas Patagónicas'],
  [/^Argenova/i, 'Argenova'],
  [/^Newsan/i, 'Newsan Food'],
  [/^Empresa Pesquera de la Patagonia/i, 'Pesantar'],
  [/^Fuhrmann/i, 'Fuhrmann'],
  [/^Pelama Chubut/i, 'Pelama Chubut'],
  [/^Unilan Trelew/i, 'Unilan Trelew'],
  [/^Chargeurs Wool/i, 'Chargeurs Wool'],
  [/^Electrometalúrgica Andina/i, 'EMA (Andina)'],
  [/^Ferroglobe Argentina/i, 'Ferroglobe'],
  [/^Pilagá/i, 'Pilagá (Molinos Ala)'],
  [/^Copra/i, 'Copra'],
  [/^Dos Hermanos/i, 'Dos Hermanos'],
  [/^Agrofortuc/i, 'Agrofortuc'],
  [/^Petroquímica Río Tercero/i, 'Petroquímica Río Tercero'],
  [/^Atanor/i, 'Atanor (Albaugh)'],
  [/^Sáenz Briones/i, 'Sáenz Briones'],
  [/^Patagonia Beverage/i, 'Patagonia Beverage'],
  [/^Moño Azul/i, 'Moño Azul'],
  [/^Minera Santa Rita/i, 'Minera Santa Rita'],
  [/^Manufacturas Los Andes/i, 'Manufacturas Los Andes'],
  [/^Procesadora de Boratos Argentinos/i, 'Procesadora de Boratos Argentinos'],
  [/^Aceitera General Deheza/i, 'Aceitera General Deheza'],
  [/^Pro De Man/i, 'Pro De Man'],
  [/^OC Bioenergía/i, 'OC Bioenergía'],
  [/^Lorenzati, Ruetsch/i, 'Lorenzati, Ruetsch'],
  [/^Generación Ticino Biomasa/i, 'Generación Ticino Biomasa'],
  [/^Golden Peanut/i, 'Golden Peanut'],
  [/^Olega/i, 'Olega'],
  [/^Adeco Agropecuaria/i, 'Adeco Agropecuaria'],
  [/^Pelayo Agronomía/i, 'Pelayo Agronomía'],
  [/^La Orquídea/i, 'La Orquídea'],
  [/^Coteminas Argentina/i, 'Coteminas'],
  [/^Santista Argentina/i, 'Santista Argentina'],
  [/^Algodonera del Valle/i, 'Algodonera del Valle'],
  [/^Ritex S\.A\./i, 'Grupo Ritex'],
  [/^ENOD S\.A\./i, 'ENOD (CLADD)'],
  [/^Colortex S\.A\./i, 'Colortex (Karatex)'],
  [/^Hilado S\.A\./i, 'TN & Platex (Hilado)'],
  [/^Sueño Fueguino/i, 'Sueño Fueguino'],
  [/^Dioxitek/i, 'Dioxitek'],
  [/^Combustibles Nucleares Argentinos/i, 'CONUAR'],
  [/^Nucleoel[eé]ctrica Argentina/i, 'NA-SA'],
  [/^Empresa Neuquina de Servicios/i, 'ENSI (PIAP)'],
  [/^Comisi[oó]n Nacional de Energ[ií]a At[oó]mica/i, 'CNEA'],
  [/^INVAP/i, 'INVAP'],
];

/**
 * Abrevia razones sociales largas manteniendo reconocimiento inmediato en tarjetas de diagrama.
 */
export function shortCompanyLabel(razonSocial: string): string {
  for (const [rx, alias] of DISPLAY_ALIASES) {
    if (rx.test(razonSocial)) return alias;
  }
  const cleaned = razonSocial
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(
      /,?\s+(?:S\.A\.I\.C\.A\.\s*y\s*G\.|S\.A\.C\.I\.F\.A\.|S\.A\.I\.C\.I\.F\.|S\.A\.C\.A\.F\.I\.|S\.A\.I\.C\.A\.|S\.A\.I\.F\.C\.|S\.A\.I\.C\.|S\.A\.A\.I\.|S\.A\.U\.|S\.R\.L\.|S\.A\.|S\.C\.L\.|S\.L\.|C\.I\.A\.S\.A\.|LTDA\.?|PTY\.?\s*LIMITED)(?=$|[\s,.)])/gi,
      ''
    )
    .replace(/,\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length <= 24) return cleaned;
  return `${cleaned.slice(0, 22).trimEnd()}…`;
}

export interface PositionedNode {
  node: B2BGraphNode;
  x: number;
  y: number;
  width: number;
  height: number;
  column: number;
  isFocus?: boolean;
  badgeText?: string | null;
}

export interface PositionedEdge {
  id: string;
  kind: B2BVisualEdgeKind;
  sourceId: string;
  targetId: string;
  path: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  midX: number;
  midY: number;
  label: string | null;
  b2bEdge?: B2BGraphEdge;
  corporateEdge?: B2BCorporateEdge;
}

export interface ComputedDiagramLayout {
  width: number;
  height: number;
  columns: Array<{ index: number; label: string; x: number; width: number }>;
  nodes: PositionedNode[];
  edges: PositionedEdge[];
}

export function buildSmoothHorizontalPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): { path: string; midX: number; midY: number } {
  const dx = Math.max(42, Math.abs(x2 - x1) * 0.46);
  const c1x = x1 + (x2 >= x1 ? dx : -dx);
  const c2x = x2 - (x2 >= x1 ? dx : -dx);
  return {
    path: `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${c1x.toFixed(1)} ${y1.toFixed(1)}, ${c2x.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`,
    midX: (x1 + x2) / 2,
    midY: (y1 + y2) / 2,
  };
}

export function buildSmoothVerticalPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): { path: string; midX: number; midY: number } {
  const dy = Math.max(26, Math.abs(y2 - y1) * 0.5);
  const c1y = y1 + (y2 >= y1 ? dy : -dy);
  const c2y = y2 - (y2 >= y1 ? dy : -dy);
  return {
    path: `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${c1y.toFixed(1)}, ${x2.toFixed(1)} ${c2y.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`,
    midX: (x1 + x2) / 2,
    midY: (y1 + y2) / 2,
  };
}

// ---------------------------------------------------------------------------
// 1) Layout de Ecosistema por Empresa (/empresas/[slug])
// ---------------------------------------------------------------------------

export interface EgoGraphInput {
  focusNode: B2BGraphNode;
  matrizNode: B2BGraphNode | null;
  filialesNodes: B2BGraphNode[];
  incomingEdges: B2BGraphEdge[];
  outgoingEdges: B2BGraphEdge[];
  nodesById: Map<string, B2BGraphNode>;
}

export function computeEgoLayout(input: EgoGraphInput): ComputedDiagramLayout {
  const NODE_W = 196;
  const NODE_H = 56;
  const FOCUS_W = 214;
  const FOCUS_H = 66;
  const PAD_X = 24;
  const PAD_Y = 34;
  const COL_GAP = 72;
  const ROW_GAP = 14;

  // Deduplicar proveedores y clientes por empresa_id conservando orden estable
  const supplierIds: string[] = [];
  const seenSup = new Set<string>();
  for (const e of input.incomingEdges) {
    if (!seenSup.has(e.proveedor_empresa_id) && input.nodesById.has(e.proveedor_empresa_id)) {
      seenSup.add(e.proveedor_empresa_id);
      supplierIds.push(e.proveedor_empresa_id);
    }
  }

  const clientIds: string[] = [];
  const seenCli = new Set<string>();
  for (const e of input.outgoingEdges) {
    if (
      !seenCli.has(e.cliente_empresa_id) &&
      input.nodesById.has(e.cliente_empresa_id) &&
      !seenSup.has(e.cliente_empresa_id)
    ) {
      seenCli.add(e.cliente_empresa_id);
      clientIds.push(e.cliente_empresa_id);
    }
  }
  // Si una empresa es a la vez proveedor y cliente (ej. YPF <-> Profertil), la mostramos en ambos roles si no hay clientes puros o trazamos arco bidireccional
  const dualIds = new Set<string>();
  for (const e of input.outgoingEdges) {
    if (seenSup.has(e.cliente_empresa_id)) dualIds.add(e.cliente_empresa_id);
  }

  const hasSuppliers = supplierIds.length > 0;
  const hasClients = clientIds.length > 0;
  const hasMatriz = Boolean(input.matrizNode);
  const filiales = input.filialesNodes.filter(
    (f) => !seenSup.has(f.empresa_id) && !seenCli.has(f.empresa_id)
  );
  // Si todas las filiales ya están en proveedores/clientes, las conectamos con línea societaria sin duplicar nodo
  const extraFiliales = filiales;

  const leftX = PAD_X;
  const centerX = hasSuppliers ? leftX + NODE_W + COL_GAP : PAD_X + 40;
  const rightX = centerX + FOCUS_W + COL_GAP;

  const suppliersHeight = hasSuppliers
    ? supplierIds.length * NODE_H + (supplierIds.length - 1) * ROW_GAP
    : 0;
  const clientsHeight = hasClients
    ? clientIds.length * NODE_H + (clientIds.length - 1) * ROW_GAP
    : 0;

  // Altura necesaria para la columna central (matriz arriba + foco + filiales abajo)
  const matrizSpace = hasMatriz ? NODE_H + 54 : 0;
  const filialesRows = extraFiliales.length > 0 ? Math.ceil(extraFiliales.length / 2) : 0;
  const filialesSpace =
    filialesRows > 0 ? 54 + filialesRows * NODE_H + (filialesRows - 1) * ROW_GAP : 0;

  const sideMaxH = Math.max(suppliersHeight, clientsHeight, FOCUS_H);
  const centerMinTop = PAD_Y + matrizSpace;
  const sideCenterY = PAD_Y + sideMaxH / 2;
  const focusCenterY = Math.max(centerMinTop + FOCUS_H / 2, sideCenterY);
  const focusY = focusCenterY - FOCUS_H / 2;

  const totalHeight = Math.max(
    PAD_Y * 2 + sideMaxH,
    focusY + FOCUS_H + filialesSpace + PAD_Y
  );
  const totalWidth = Math.max(
    hasClients ? rightX + NODE_W + PAD_X : centerX + FOCUS_W + PAD_X + 40,
    extraFiliales.length >= 2 ? centerX + FOCUS_W / 2 + NODE_W + 24 + PAD_X : 0
  );

  const nodes: PositionedNode[] = [];
  const nodePosById = new Map<string, PositionedNode>();

  const registerNode = (pn: PositionedNode) => {
    nodes.push(pn);
    nodePosById.set(pn.node.empresa_id, pn);
  };

  // Nodo central (foco)
  registerNode({
    node: input.focusNode,
    x: centerX,
    y: focusY,
    width: FOCUS_W,
    height: FOCUS_H,
    column: 1,
    isFocus: true,
  });

  // Matriz arriba del centro
  if (input.matrizNode && !seenSup.has(input.matrizNode.empresa_id) && !seenCli.has(input.matrizNode.empresa_id)) {
    registerNode({
      node: input.matrizNode,
      x: centerX + (FOCUS_W - NODE_W) / 2,
      y: focusY - 54 - NODE_H,
      width: NODE_W,
      height: NODE_H,
      column: 1,
      badgeText:
        input.focusNode.participacion_matriz_pct !== null
          ? `Matriz · ${input.focusNode.participacion_matriz_pct}%`
          : 'Matriz / Holding',
    });
  }

  // Proveedores a la izquierda (centrados verticalmente respecto al nodo foco)
  if (hasSuppliers) {
    const startY = Math.max(PAD_Y, focusCenterY - suppliersHeight / 2);
    supplierIds.forEach((id, i) => {
      const n = input.nodesById.get(id)!;
      registerNode({
        node: n,
        x: leftX,
        y: startY + i * (NODE_H + ROW_GAP),
        width: NODE_W,
        height: NODE_H,
        column: 0,
        badgeText: dualIds.has(id) ? 'Ida y vuelta' : null,
      });
    });
  }

  // Clientes a la derecha
  if (hasClients) {
    const startY = Math.max(PAD_Y, focusCenterY - clientsHeight / 2);
    clientIds.forEach((id, i) => {
      const n = input.nodesById.get(id)!;
      registerNode({
        node: n,
        x: rightX,
        y: startY + i * (NODE_H + ROW_GAP),
        width: NODE_W,
        height: NODE_H,
        column: 2,
      });
    });
  }

  // Filiales adicionales abajo en grilla compacta de hasta 2 columnas
  if (extraFiliales.length > 0) {
    const baseY = focusY + FOCUS_H + 54;
    const colsCount = extraFiliales.length === 1 ? 1 : 2;
    const rowWidth = colsCount * NODE_W + (colsCount - 1) * 16;
    const rowStartX = Math.max(PAD_X, centerX + FOCUS_W / 2 - rowWidth / 2);
    extraFiliales.forEach((filial, i) => {
      const row = Math.floor(i / colsCount);
      const col = i % colsCount;
      registerNode({
        node: filial,
        x: rowStartX + col * (NODE_W + 16),
        y: baseY + row * (NODE_H + ROW_GAP),
        width: NODE_W,
        height: NODE_H,
        column: 1,
        badgeText:
          filial.participacion_matriz_pct !== null
            ? `Filial · ${filial.participacion_matriz_pct}%`
            : 'Filial / JV',
      });
    });
  }

  // Construir aristas SVG limpias con distribución de puertos en el nodo foco
  const edges: PositionedEdge[] = [];
  const focusPos = nodePosById.get(input.focusNode.empresa_id)!;

  // Aristas entrantes (Proveedor -> Foco)
  const inCount = input.incomingEdges.length;
  input.incomingEdges.forEach((e, idx) => {
    const src = nodePosById.get(e.proveedor_empresa_id);
    if (!src) return;
    const portOffset = inCount > 1 ? ((idx / (inCount - 1)) - 0.5) * (FOCUS_H * 0.56) : 0;
    const startX = src.x + src.width;
    const startY = src.y + src.height / 2;
    const endX = focusPos.x;
    const endY = focusPos.y + focusPos.height / 2 + portOffset;
    const geom = buildSmoothHorizontalPath(startX, startY, endX, endY);
    edges.push({
      id: e.vinculo_id,
      kind: e.tipo_vinculo,
      sourceId: e.proveedor_empresa_id,
      targetId: e.cliente_empresa_id,
      startX,
      startY,
      endX,
      endY,
      label: e.volumen_label ?? B2B_EDGE_META[e.tipo_vinculo].shortLabel,
      b2bEdge: e,
      ...geom,
    });
  });

  // Aristas salientes (Foco -> Cliente)
  const outCount = input.outgoingEdges.length;
  input.outgoingEdges.forEach((e, idx) => {
    const dst = nodePosById.get(e.cliente_empresa_id);
    if (!dst) return;
    const isLeftSide = dst.column === 0;
    const portOffset = outCount > 1 ? ((idx / (outCount - 1)) - 0.5) * (FOCUS_H * 0.56) : 0;
    const startX = isLeftSide ? focusPos.x : focusPos.x + focusPos.width;
    const startY = focusPos.y + focusPos.height / 2 + (isLeftSide ? 12 : portOffset);
    const endX = isLeftSide ? dst.x + dst.width : dst.x;
    const endY = dst.y + dst.height / 2 + (isLeftSide ? 10 : 0);
    const geom = buildSmoothHorizontalPath(startX, startY, endX, endY);
    edges.push({
      id: e.vinculo_id,
      kind: e.tipo_vinculo,
      sourceId: e.proveedor_empresa_id,
      targetId: e.cliente_empresa_id,
      startX,
      startY,
      endX,
      endY,
      label: e.volumen_label ?? B2B_EDGE_META[e.tipo_vinculo].shortLabel,
      b2bEdge: e,
      ...geom,
    });
  });

  // Arista societaria hacia Matriz
  if (input.matrizNode) {
    const matPos = nodePosById.get(input.matrizNode.empresa_id);
    if (matPos && matPos.column === 1) {
      const startX = matPos.x + matPos.width / 2;
      const startY = matPos.y + matPos.height;
      const endX = focusPos.x + focusPos.width / 2;
      const endY = focusPos.y;
      const geom = buildSmoothVerticalPath(startX, startY, endX, endY);
      edges.push({
        id: `corp-${input.matrizNode.empresa_id}-${input.focusNode.empresa_id}`,
        kind: 'societaria',
        sourceId: input.matrizNode.empresa_id,
        targetId: input.focusNode.empresa_id,
        startX,
        startY,
        endX,
        endY,
        label:
          input.focusNode.participacion_matriz_pct !== null
            ? `${input.focusNode.participacion_matriz_pct}%`
            : 'Control / vínculo',
        corporateEdge: {
          id: `corp-${input.matrizNode.empresa_id}-${input.focusNode.empresa_id}`,
          matriz_empresa_id: input.matrizNode.empresa_id,
          filial_empresa_id: input.focusNode.empresa_id,
          participacion_pct: input.focusNode.participacion_matriz_pct,
          rol_filial: input.focusNode.rol_societario,
        },
        ...geom,
      });
    }
  }

  // Aristas societarias hacia Filiales ubicadas debajo
  for (const filial of extraFiliales) {
    const fPos = nodePosById.get(filial.empresa_id);
    if (!fPos) continue;
    const startX = focusPos.x + focusPos.width / 2;
    const startY = focusPos.y + focusPos.height;
    const endX = fPos.x + fPos.width / 2;
    const endY = fPos.y;
    const geom = buildSmoothVerticalPath(startX, startY, endX, endY);
    edges.push({
      id: `corp-${input.focusNode.empresa_id}-${filial.empresa_id}`,
      kind: 'societaria',
      sourceId: input.focusNode.empresa_id,
      targetId: filial.empresa_id,
      startX,
      startY,
      endX,
      endY,
      label: filial.participacion_matriz_pct !== null ? `${filial.participacion_matriz_pct}%` : 'Filial',
      corporateEdge: {
        id: `corp-${input.focusNode.empresa_id}-${filial.empresa_id}`,
        matriz_empresa_id: input.focusNode.empresa_id,
        filial_empresa_id: filial.empresa_id,
        participacion_pct: filial.participacion_matriz_pct,
        rol_filial: filial.rol_societario,
      },
      ...geom,
    });
  }

  const columns: ComputedDiagramLayout['columns'] = [];
  if (hasSuppliers) columns.push({ index: 0, label: 'Proveedores', x: leftX, width: NODE_W });
  columns.push({ index: 1, label: 'Empresa y estructura', x: centerX, width: FOCUS_W });
  if (hasClients) columns.push({ index: 2, label: 'Clientes y destinos', x: rightX, width: NODE_W });

  return { width: totalWidth, height: totalHeight, columns, nodes, edges };
}

// ---------------------------------------------------------------------------
// 2) Layout Nacional y por Ecosistemas (/empresas#red-b2b)
// ---------------------------------------------------------------------------

export const B2B_CLUSTER_TABS: Array<{
  id: B2BClusterId;
  etiquetaCorta: string;
  subtitulo: string;
}> = [
  {
    id: 'vaca_muerta',
    etiquetaCorta: 'Vaca Muerta y Midstream',
    subtitulo: 'Ductos, puertos y operadoras',
  },
  {
    id: 'petroquimica_refinacion',
    etiquetaCorta: 'Petroquímica y Refinación',
    subtitulo: 'Bahía Blanca, La Plata y Campana',
  },
  {
    id: 'metales_cemento_litio',
    etiquetaCorta: 'Metales, Cemento y Litio',
    subtitulo: 'Acero, aluminio, cemento y Puna',
  },
  {
    id: 'agroindustria_alimentos',
    etiquetaCorta: 'Agroindustria y Alimentos',
    subtitulo: 'Maltería, azúcar, yerba y rendering',
  },
  {
    id: 'nacional',
    etiquetaCorta: 'Red nacional completa',
    subtitulo: 'Todos los vínculos verificados',
  },
];

const METALS_PRODUCTS = new Set([
  'aluminio',
  'siderurgia-acero',
  'cemento-clinker',
  'litio',
  'ferroaleaciones-carburo-calcio',
  'boratos-acido-borico',
  'ciclo-nuclear-quimico',
]);
const AGRO_PRODUCTS = new Set([
  'soja',
  'biodiesel',
  'bioetanol-maiz',
  'bioetanol-cana',
  'celulosa-kraft',
  'citricos-limoneno',
  'algodon',
  'resina-colofonia',
  'tanino-quebracho',
  'aceite-oliva',
  'rendering-sebo-oleoquimica',
  'malteria-cerveceria',
  'lacteos-leche-polvo',
  'azucar-cana-cogeneracion',
  'yerba-mate-te',
  'bebidas-analcoholicas',
  'frigorificos-carnes',
  'vitivinicultura-mosto-tartarico',
  'pesca-harina-aceite-omega3',
  'lana-lanolina',
  'arroz-cogeneracion',
  'jugos-alto-valle-aromas',
  'mani-aceite-cogeneracion',
  'textil-tintoreria-acabado',
]);

function isMetalsNode(node: B2BGraphNode, graph: B2BNetworkGraphData): boolean {
  if (node.productoPrincipalId && METALS_PRODUCTS.has(node.productoPrincipalId)) return true;
  if (node.rol_societario === 'holding' && node.empresa_id.includes('litio')) return true;
  // Verificar si sus vínculos o matriz pertenecen al cluster de metales/cemento/litio
  const relatedB2B = graph.edges.filter(
    (e) => e.proveedor_empresa_id === node.empresa_id || e.cliente_empresa_id === node.empresa_id
  );
  if (relatedB2B.length > 0 && relatedB2B.every((e) => e.producto_id && METALS_PRODUCTS.has(e.producto_id))) {
    return true;
  }
  return false;
}

function isAgroNode(node: B2BGraphNode, graph: B2BNetworkGraphData): boolean {
  if (node.productoPrincipalId && AGRO_PRODUCTS.has(node.productoPrincipalId)) return true;
  const relatedB2B = graph.edges.filter(
    (e) => e.proveedor_empresa_id === node.empresa_id || e.cliente_empresa_id === node.empresa_id
  );
  if (relatedB2B.length > 0 && relatedB2B.every((e) => e.producto_id && AGRO_PRODUCTS.has(e.producto_id))) {
    return true;
  }
  return false;
}

export function filterGraphByCluster(
  graph: B2BNetworkGraphData,
  clusterId: B2BClusterId
): B2BNetworkGraphData {
  if (clusterId === 'nacional') return graph;

  const nodeById = new Map(graph.nodes.map((n) => [n.empresa_id, n]));
  const metalsIds = new Set(graph.nodes.filter((n) => isMetalsNode(n, graph)).map((n) => n.empresa_id));
  const agroIds = new Set(graph.nodes.filter((n) => isAgroNode(n, graph)).map((n) => n.empresa_id));

  if (clusterId === 'agroindustria_alimentos') {
    const edges = graph.edges.filter(
      (e) =>
        agroIds.has(e.proveedor_empresa_id) ||
        agroIds.has(e.cliente_empresa_id) ||
        (e.producto_id !== null && AGRO_PRODUCTS.has(e.producto_id))
    );
    const corporateEdges = graph.corporateEdges.filter(
      (c) => agroIds.has(c.matriz_empresa_id) || agroIds.has(c.filial_empresa_id)
    );
    const ids = new Set<string>();
    edges.forEach((e) => {
      ids.add(e.proveedor_empresa_id);
      ids.add(e.cliente_empresa_id);
    });
    corporateEdges.forEach((c) => {
      ids.add(c.matriz_empresa_id);
      ids.add(c.filial_empresa_id);
    });
    return {
      nodes: graph.nodes.filter((n) => ids.has(n.empresa_id) && nodeById.has(n.empresa_id)),
      edges,
      corporateEdges,
    };
  }

  if (clusterId === 'metales_cemento_litio') {
    const edges = graph.edges.filter(
      (e) => metalsIds.has(e.proveedor_empresa_id) || metalsIds.has(e.cliente_empresa_id)
    );
    const corporateEdges = graph.corporateEdges.filter(
      (c) => metalsIds.has(c.matriz_empresa_id) || metalsIds.has(c.filial_empresa_id)
    );
    const ids = new Set<string>(metalsIds);
    edges.forEach((e) => {
      ids.add(e.proveedor_empresa_id);
      ids.add(e.cliente_empresa_id);
    });
    corporateEdges.forEach((c) => {
      ids.add(c.matriz_empresa_id);
      ids.add(c.filial_empresa_id);
    });
    return {
      nodes: graph.nodes.filter((n) => ids.has(n.empresa_id)),
      edges,
      corporateEdges,
    };
  }

  if (clusterId === 'vaca_muerta') {
    const ductEdges = graph.edges.filter(
      (e) =>
        !metalsIds.has(e.proveedor_empresa_id) &&
        !metalsIds.has(e.cliente_empresa_id) &&
        !agroIds.has(e.proveedor_empresa_id) &&
        !agroIds.has(e.cliente_empresa_id) &&
        (e.tipo_vinculo === 'logistica_ducto' || e.tipo_vinculo === 'logistica_puerto')
    );
    const ids = new Set<string>();
    ductEdges.forEach((e) => {
      ids.add(e.proveedor_empresa_id);
      ids.add(e.cliente_empresa_id);
    });
    const corporateEdges = graph.corporateEdges.filter(
      (c) => ids.has(c.matriz_empresa_id) && ids.has(c.filial_empresa_id)
    );
    return {
      nodes: graph.nodes.filter((n) => ids.has(n.empresa_id)),
      edges: ductEdges,
      corporateEdges,
    };
  }

  // petroquimica_refinacion: energía, insumos químicos, comercialización y polos industriales (sin metales/litio ni agro/alimentos)
  const petroEdges = graph.edges.filter(
    (e) =>
      !metalsIds.has(e.proveedor_empresa_id) &&
      !metalsIds.has(e.cliente_empresa_id) &&
      !agroIds.has(e.proveedor_empresa_id) &&
      !agroIds.has(e.cliente_empresa_id) &&
      !(e.producto_id && AGRO_PRODUCTS.has(e.producto_id)) &&
      (e.tipo_vinculo === 'suministro_insumo' ||
        e.tipo_vinculo === 'energia_electrica' ||
        e.tipo_vinculo === 'comercializacion_producto' ||
        (e.tipo_vinculo === 'logistica_ducto' && e.producto_id === 'petroquimica'))
  );
  const ids = new Set<string>();
  petroEdges.forEach((e) => {
    ids.add(e.proveedor_empresa_id);
    ids.add(e.cliente_empresa_id);
  });
  const corporateEdges = graph.corporateEdges.filter(
    (c) => ids.has(c.matriz_empresa_id) && ids.has(c.filial_empresa_id)
  );
  return {
    nodes: graph.nodes.filter((n) => ids.has(n.empresa_id) && nodeById.has(n.empresa_id)),
    edges: petroEdges,
    corporateEdges,
  };
}

function assignNodeColumn(
  node: B2BGraphNode,
  inCount: number,
  outCount: number,
  clusterId: B2BClusterId,
  corpContext?: { isParent: boolean; isChild: boolean; parentHasIncoming: boolean }
): number {
  if (clusterId === 'vaca_muerta') {
    // Col 0: Ductos, oleoductos y terminales -> Col 1: Operadoras upstream y refinerías integradas
    if (node.rol_societario === 'logistica_puerto' || outCount > inCount) return 0;
    return 1;
  }
  if (clusterId === 'metales_cemento_litio') {
    // Col 0: Proveedores energía/insumo/logística y Holdings -> Col 1: Operadoras industriales y plantas
    if (
      node.rol_societario === 'energia_utilidades' ||
      node.rol_societario === 'logistica_puerto' ||
      node.rol_societario === 'ingenieria_servicios' ||
      node.rol_societario === 'holding' ||
      (outCount > 0 && inCount === 0)
    ) {
      return 0;
    }
    return 1;
  }
  if (clusterId === 'agroindustria_alimentos') {
    // Col 0: Energía renovable, proveedores de insumos y matrices sin proveedor aguas arriba
    // Col 1: Operadoras alimentarias y plantas receptoras
    // Col 2: Filiales integradas de una operadora que ya recibe insumos/energía en Col 1
    if (
      node.rol_societario === 'energia_utilidades' ||
      (outCount > 0 && inCount === 0) ||
      (corpContext?.isParent && inCount === 0 && !corpContext.isChild)
    ) {
      return 0;
    }
    if (corpContext?.isChild && corpContext.parentHasIncoming && inCount === 0 && outCount === 0) {
      return 2;
    }
    return 1;
  }
  // Petroquímica y Red Nacional (3 columnas limpias):
  // Col 0: Energía, gas/insumos, logística y holdings proveedores
  // Col 1: Integradoras y refinadoras (hubs con entradas y salidas o alto grado)
  // Col 2: Complejos consumidores finales y operadores upstream/downstream
  if (
    node.rol_societario === 'energia_utilidades' ||
    node.rol_societario === 'ingenieria_servicios' ||
    node.rol_societario === 'logistica_puerto' ||
    node.rol_societario === 'holding'
  ) {
    return 0;
  }
  if (inCount > 0 && outCount > 0) return 1;
  if (outCount > 0 && inCount === 0) return 0;
  return 2;
}

export function computeClusterLayout(
  graph: B2BNetworkGraphData,
  clusterId: B2BClusterId,
  options: { includeCorporate?: boolean } = {}
): ComputedDiagramLayout {
  const includeCorporate = options.includeCorporate ?? true;
  const sub = filterGraphByCluster(graph, clusterId);

  const NODE_W = 204;
  const NODE_H = 54;
  const PAD_X = 32;
  const PAD_Y = 48;
  const ROW_GAP = 14;
  const COL_GAP = clusterId === 'vaca_muerta' || clusterId === 'metales_cemento_litio' ? 168 : 118;

  const inDeg = new Map<string, number>();
  const outDeg = new Map<string, number>();
  for (const e of sub.edges) {
    outDeg.set(e.proveedor_empresa_id, (outDeg.get(e.proveedor_empresa_id) ?? 0) + 1);
    inDeg.set(e.cliente_empresa_id, (inDeg.get(e.cliente_empresa_id) ?? 0) + 1);
  }

  // Agrupar nodos en columnas activas
  const parentIds = new Set(sub.corporateEdges.map((ce) => ce.matriz_empresa_id));
  const parentByChild = new Map(sub.corporateEdges.map((ce) => [ce.filial_empresa_id, ce.matriz_empresa_id]));
  const buckets = new Map<number, B2BGraphNode[]>();
  for (const n of sub.nodes) {
    const parentId = parentByChild.get(n.empresa_id);
    const col = assignNodeColumn(
      n,
      inDeg.get(n.empresa_id) ?? 0,
      outDeg.get(n.empresa_id) ?? 0,
      clusterId,
      {
        isParent: parentIds.has(n.empresa_id),
        isChild: parentId !== undefined,
        parentHasIncoming: parentId !== undefined && (inDeg.get(parentId) ?? 0) > 0,
      }
    );
    const list = buckets.get(col) ?? [];
    list.push(n);
    buckets.set(col, list);
  }

  // Compactar índices de columna para que no queden columnas vacías
  const activeCols = [...buckets.keys()].sort((a, b) => a - b);
  const colIndexMap = new Map(activeCols.map((orig, idx) => [orig, idx]));

  // Ordenar cada columna por grado total descendente + nombre para estabilidad y menos cruces
  const degreeOf = (id: string) => (inDeg.get(id) ?? 0) + (outDeg.get(id) ?? 0);
  const colNodes: B2BGraphNode[][] = activeCols.map((orig) =>
    [...(buckets.get(orig) ?? [])].sort(
      (a, b) =>
        degreeOf(b.empresa_id) - degreeOf(a.empresa_id) ||
        a.razon_social.localeCompare(b.razon_social, 'es')
    )
  );

  // Pasada de baricentro simple para alinear clientes frente a sus proveedores principales
  if (colNodes.length >= 2) {
    for (let c = 1; c < colNodes.length; c++) {
      const prevPos = new Map<string, number>();
      colNodes[c - 1].forEach((n, i) => prevPos.set(n.empresa_id, i));
      colNodes[c].sort((a, b) => {
        const bary = (id: string) => {
          const neighbors: number[] = [];
          for (const e of sub.edges) {
            if (e.cliente_empresa_id === id && prevPos.has(e.proveedor_empresa_id)) {
              neighbors.push(prevPos.get(e.proveedor_empresa_id)!);
            }
          }
          if (includeCorporate) {
            for (const ce of sub.corporateEdges) {
              if (ce.filial_empresa_id === id && prevPos.has(ce.matriz_empresa_id)) {
                neighbors.push(prevPos.get(ce.matriz_empresa_id)!);
              }
            }
          }
          if (neighbors.length === 0) return 999;
          return neighbors.reduce((acc, v) => acc + v, 0) / neighbors.length;
        };
        return bary(a.empresa_id) - bary(b.empresa_id) || a.razon_social.localeCompare(b.razon_social, 'es');
      });
    }
  }

  const maxRows = Math.max(1, ...colNodes.map((list) => list.length));
  const contentHeight = maxRows * NODE_H + (maxRows - 1) * ROW_GAP;
  const totalHeight = Math.max(360, PAD_Y + contentHeight + 34);
  const totalWidth = PAD_X * 2 + colNodes.length * NODE_W + Math.max(0, colNodes.length - 1) * COL_GAP;

  const colHeadersByCluster: Record<B2BClusterId, string[]> = {
    vaca_muerta: ['Ductos, transporte y terminales', 'Operadoras y refinerías'],
    petroquimica_refinacion: ['Energía, gas e insumos', 'Polos integradores', 'Complejos y clientes'],
    metales_cemento_litio: ['Energía, logística y holdings', 'Complejos industriales y minas'],
    agroindustria_alimentos: ['Energía, insumos y matrices', 'Operadoras y plantas', 'Filiales integradas'],
    nacional: ['Energía, ductos e insumos', 'Operadoras integradoras', 'Complejos industriales'],
  };

  const columns: ComputedDiagramLayout['columns'] = colNodes.map((_, idx) => ({
    index: idx,
    label: colHeadersByCluster[clusterId][idx] ?? `Nivel ${idx + 1}`,
    x: PAD_X + idx * (NODE_W + COL_GAP),
    width: NODE_W,
  }));

  const nodes: PositionedNode[] = [];
  const posMap = new Map<string, PositionedNode>();

  colNodes.forEach((list, cIdx) => {
    const colH = list.length * NODE_H + Math.max(0, list.length - 1) * ROW_GAP;
    const startY = PAD_Y + (contentHeight - colH) / 2;
    const x = PAD_X + cIdx * (NODE_W + COL_GAP);
    list.forEach((node, rIdx) => {
      const pn: PositionedNode = {
        node,
        x,
        y: startY + rIdx * (NODE_H + ROW_GAP),
        width: NODE_W,
        height: NODE_H,
        column: cIdx,
      };
      nodes.push(pn);
      posMap.set(node.empresa_id, pn);
    });
  });

  // Trazar aristas B2B evitando superposición de puertos en nodos hub
  const edges: PositionedEdge[] = [];
  const srcCount = new Map<string, number>();
  const dstCount = new Map<string, number>();
  const srcTotal = new Map<string, number>();
  const dstTotal = new Map<string, number>();

  for (const e of sub.edges) {
    srcTotal.set(e.proveedor_empresa_id, (srcTotal.get(e.proveedor_empresa_id) ?? 0) + 1);
    dstTotal.set(e.cliente_empresa_id, (dstTotal.get(e.cliente_empresa_id) ?? 0) + 1);
  }

  for (const e of sub.edges) {
    const s = posMap.get(e.proveedor_empresa_id);
    const d = posMap.get(e.cliente_empresa_id);
    if (!s || !d) continue;

    const si = srcCount.get(e.proveedor_empresa_id) ?? 0;
    srcCount.set(e.proveedor_empresa_id, si + 1);
    const di = dstCount.get(e.cliente_empresa_id) ?? 0;
    dstCount.set(e.cliente_empresa_id, di + 1);

    const sTot = srcTotal.get(e.proveedor_empresa_id) ?? 1;
    const dTot = dstTotal.get(e.cliente_empresa_id) ?? 1;
    const sOff = sTot > 1 ? ((si / (sTot - 1)) - 0.5) * (NODE_H * 0.52) : 0;
    const dOff = dTot > 1 ? ((di / (dTot - 1)) - 0.5) * (NODE_H * 0.52) : 0;

    let startX: number;
    let endX: number;
    let pathObj: { path: string; midX: number; midY: number };

    if (s.column === d.column) {
      // Arco suave lateral derecho para vínculos intra-columna (ej. YPF -> PAE)
      startX = s.x + s.width;
      endX = d.x + d.width;
      const startY = s.y + s.height / 2 + sOff;
      const endY = d.y + d.height / 2 + dOff;
      const bulge = 34 + Math.min(40, Math.abs(endY - startY) * 0.14);
      pathObj = {
        path: `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${(startX + bulge).toFixed(1)} ${startY.toFixed(1)}, ${(endX + bulge).toFixed(1)} ${endY.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`,
        midX: startX + bulge * 0.78,
        midY: (startY + endY) / 2,
      };
      edges.push({
        id: e.vinculo_id,
        kind: e.tipo_vinculo,
        sourceId: e.proveedor_empresa_id,
        targetId: e.cliente_empresa_id,
        startX,
        startY,
        endX,
        endY,
        label: e.volumen_label ?? B2B_EDGE_META[e.tipo_vinculo].shortLabel,
        b2bEdge: e,
        ...pathObj,
      });
      continue;
    }

    const leftToRight = s.column < d.column;
    startX = leftToRight ? s.x + s.width : s.x;
    endX = leftToRight ? d.x : d.x + d.width;
    const startY = s.y + s.height / 2 + sOff;
    const endY = d.y + d.height / 2 + dOff;
    pathObj = buildSmoothHorizontalPath(startX, startY, endX, endY);

    edges.push({
      id: e.vinculo_id,
      kind: e.tipo_vinculo,
      sourceId: e.proveedor_empresa_id,
      targetId: e.cliente_empresa_id,
      startX,
      startY,
      endX,
      endY,
      label: e.volumen_label ?? B2B_EDGE_META[e.tipo_vinculo].shortLabel,
      b2bEdge: e,
      ...pathObj,
    });
  }

  // Aristas societarias (trazo punteado discreto) cuando no exista ya un vínculo B2B entre el mismo par
  if (includeCorporate) {
    const b2bPairSet = new Set(
      sub.edges.map((e) => [e.proveedor_empresa_id, e.cliente_empresa_id].sort().join('::'))
    );
    for (const ce of sub.corporateEdges) {
      const s = posMap.get(ce.matriz_empresa_id);
      const d = posMap.get(ce.filial_empresa_id);
      if (!s || !d) continue;
      // Si ya existe arista operativa, mantenemos la operativa limpia salvo en el filtro societario
      const pairKey = [ce.matriz_empresa_id, ce.filial_empresa_id].sort().join('::');
      const hasOp = b2bPairSet.has(pairKey);
      const leftToRight = s.column <= d.column;
      const startX = s.column === d.column ? s.x + s.width / 2 : leftToRight ? s.x + s.width : s.x;
      const startY = s.column === d.column ? s.y + s.height : s.y + s.height / 2 + (hasOp ? 12 : 0);
      const endX = s.column === d.column ? d.x + d.width / 2 : leftToRight ? d.x : d.x + d.width;
      const endY = s.column === d.column ? d.y : d.y + d.height / 2 + (hasOp ? 12 : 0);
      const pathObj =
        s.column === d.column
          ? buildSmoothVerticalPath(startX, startY, endX, endY)
          : buildSmoothHorizontalPath(startX, startY, endX, endY);

      edges.push({
        id: ce.id,
        kind: 'societaria',
        sourceId: ce.matriz_empresa_id,
        targetId: ce.filial_empresa_id,
        startX,
        startY,
        endX,
        endY,
        label: ce.participacion_pct !== null ? `${ce.participacion_pct}%` : 'Vínculo societario',
        corporateEdge: ce,
        ...pathObj,
      });
    }
  }

  // Silence unused map warning cleanly
  void colIndexMap;

  return { width: totalWidth, height: totalHeight, columns, nodes, edges };
}
