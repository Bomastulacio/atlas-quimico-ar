import { describe, expect, it } from 'vitest';
import { getB2BNetworkGraphData, getEmpresas } from '../index';
import {
  B2B_CLUSTER_TABS,
  computeClusterLayout,
  computeEgoLayout,
  shortCompanyLabel,
  type PositionedNode,
} from '../../lib/b2bGraphLayout';

function rectsOverlap(a: PositionedNode, b: PositionedNode): boolean {
  return !(
    a.x + a.width <= b.x ||
    b.x + b.width <= a.x ||
    a.y + a.height <= b.y ||
    b.y + b.height <= a.y
  );
}

describe('Diagramas de relaciones empresarias B2B (layout determinista sin solapes)', () => {
  const graph = getB2BNetworkGraphData();

  it('construye el grafo nacional completo desde data/validated sin nodos huérfanos', () => {
    expect(graph.nodes.length).toBeGreaterThanOrEqual(30);
    expect(graph.edges.length).toBe(60);
    expect(graph.corporateEdges.length).toBe(26);

    const ids = new Set(graph.nodes.map((n) => n.empresa_id));
    for (const e of graph.edges) {
      expect(ids.has(e.proveedor_empresa_id)).toBe(true);
      expect(ids.has(e.cliente_empresa_id)).toBe(true);
    }
    for (const ce of graph.corporateEdges) {
      expect(ids.has(ce.matriz_empresa_id)).toBe(true);
      expect(ids.has(ce.filial_empresa_id)).toBe(true);
    }
  });

  it('genera layouts sin solapamiento de cajas en los 5 ecosistemas y evita fugas agroalimentarias en petroquímica', () => {
    expect(B2B_CLUSTER_TABS.length).toBe(5);
    for (const tab of B2B_CLUSTER_TABS) {
      const layout = computeClusterLayout(graph, tab.id, { includeCorporate: true });
      expect(layout.nodes.length).toBeGreaterThanOrEqual(4);
      expect(layout.edges.length).toBeGreaterThanOrEqual(4);
      expect(layout.width).toBeGreaterThan(300);
      expect(layout.height).toBeGreaterThan(200);

      for (let i = 0; i < layout.nodes.length; i++) {
        for (let j = i + 1; j < layout.nodes.length; j++) {
          expect(
            rectsOverlap(layout.nodes[i], layout.nodes[j]),
            `Solape en cluster ${tab.id} entre ${layout.nodes[i].node.empresa_id} y ${layout.nodes[j].node.empresa_id}`
          ).toBe(false);
        }
      }
    }

    const petroIds = new Set(
      computeClusterLayout(graph, 'petroquimica_refinacion', { includeCorporate: true }).nodes.map(
        (n) => n.node.empresa_id
      )
    );
    for (const agroId of [
      'molinos-rio-de-la-plata-sa',
      'los-balcanes-sa',
      'bioenergetica-la-florida',
      'quilmes-saicag',
      'insuga-sa',
      'pesantar-sa',
      'newsan-sa',
      'unilan-trelew-sa',
      'chargeurs-wool-argentina-sa',
      'jugos-sa',
      'patagonia-beverage-srl',
      'mono-azul-saciya',
      'prodeman-sa',
      'oc-bioenergia-sas',
      'lorenzati-ruetsch-sa',
      'generacion-ticino-biomasa-sa',
    ]) {
      expect(petroIds.has(agroId)).toBe(false);
    }
    expect(petroIds.has('petroquimica-rio-tercero-sa')).toBe(true);
    expect(petroIds.has('atanor-sca')).toBe(true);

    const agroLayout = computeClusterLayout(graph, 'agroindustria_alimentos', {
      includeCorporate: true,
    });
    const agroIds = new Set(agroLayout.nodes.map((n) => n.node.empresa_id));
    expect(agroIds.has('quilmes-saicag')).toBe(true);
    expect(agroIds.has('malteria-pampa-sa')).toBe(true);
    expect(agroIds.has('los-balcanes-sa')).toBe(true);
    expect(agroIds.has('bioenergetica-la-florida')).toBe(true);
    expect(agroIds.has('molinos-rio-de-la-plata-sa')).toBe(true);
    expect(agroIds.has('insuga-sa')).toBe(true);
    expect(agroIds.has('pesantar-sa')).toBe(true);
    expect(agroIds.has('unilan-trelew-sa')).toBe(true);
    expect(agroIds.has('prodeman-sa')).toBe(true);
    expect(agroIds.has('oc-bioenergia-sas')).toBe(true);
    expect(agroIds.has('lorenzati-ruetsch-sa')).toBe(true);
    expect(agroIds.has('generacion-ticino-biomasa-sa')).toBe(true);
    expect(agroIds.has('patagonia-beverage-srl')).toBe(true);

    const metalsIds = new Set(
      computeClusterLayout(graph, 'metales_cemento_litio', { includeCorporate: true }).nodes.map(
        (n) => n.node.empresa_id
      )
    );
    expect(metalsIds.has('minera-santa-rita-srl')).toBe(true);
    expect(metalsIds.has('manufacturas-los-andes-sa')).toBe(true);
    expect(metalsIds.has('dioxitek-sa')).toBe(true);
    expect(metalsIds.has('conuar-sa')).toBe(true);
    expect(metalsIds.has('nucleoelectrica-argentina-sa')).toBe(true);
    expect(metalsIds.has('cnea')).toBe(true);
    expect(metalsIds.has('invap-se')).toBe(true);
    expect(petroIds.has('dioxitek-sa')).toBe(false);
    expect(petroIds.has('conuar-sa')).toBe(false);
  });

  it('genera diagramas de ecosistema sin solapes para hubs críticos (YPF, Aluar, Rio Tinto, Loma Negra)', () => {
    const byId = new Map(graph.nodes.map((n) => [n.empresa_id, n]));
    for (const empresaId of ['ypf-sa', 'aluar-saic', 'rio-tinto-litio-ar', 'loma-negra-ciasa']) {
      const focusNode = byId.get(empresaId)!;
      const matrizNode = focusNode.empresa_matriz_id ? (byId.get(focusNode.empresa_matriz_id) ?? null) : null;
      const filialesNodes = graph.nodes.filter((n) => n.empresa_matriz_id === empresaId);
      const incomingEdges = graph.edges.filter((e) => e.cliente_empresa_id === empresaId);
      const outgoingEdges = graph.edges.filter((e) => e.proveedor_empresa_id === empresaId);

      const layout = computeEgoLayout({
        focusNode,
        matrizNode,
        filialesNodes,
        incomingEdges,
        outgoingEdges,
        nodesById: byId,
      });

      expect(layout.nodes.length).toBeGreaterThanOrEqual(3);
      for (let i = 0; i < layout.nodes.length; i++) {
        for (let j = i + 1; j < layout.nodes.length; j++) {
          expect(
            rectsOverlap(layout.nodes[i], layout.nodes[j]),
            `Solape en ego ${empresaId} entre ${layout.nodes[i].node.empresa_id} y ${layout.nodes[j].node.empresa_id}`
          ).toBe(false);
        }
      }
    }
  });

  it('shortCompanyLabel limpia sufijos societarios argentinos sin dejar restos pegados al nombre', () => {
    const empresas = getEmpresas();
    expect(shortCompanyLabel('Petroquímica Cuyo S.A.I.C. (Petrocuyo)')).toBe('Petroquímica Cuyo');
    expect(shortCompanyLabel('Unitán S.A.I.C.A.')).toBe('Unitán');
    expect(shortCompanyLabel('YPF S.A.')).toBe('YPF');
    expect(shortCompanyLabel('Buyatti S.A.I.C.A.')).toBe('Buyatti');
    expect(shortCompanyLabel('Boortmalt Argentina S.A.U.')).toBe('Boortmalt Argentina');
    for (const emp of empresas) {
      const label = shortCompanyLabel(emp.razon_social);
      expect(label, `Sufijo roto en ${emp.razon_social} -> ${label}`).not.toMatch(
        /[a-záéíóúñ](?:I\.C\.|A\.I\.|C\.A\.F\.I\.|C\.I\.F\.A\.|I\.F\.|A\.|U\.)$/
      );
    }
  });
});
