import type {
  CoberturaDetallada,
  ComparadorProductoItem,
  ComparadorProvinciaItem,
  CadenaValorTransversalData,
  EmpresaConPlantas,
  MapaDepartamentoResumen,
  MapaProvinciaResumen,
  RedIndustrialHomeData,
  VinculoB2BDetalle,
} from '@/data';
import type { Empresa, EmpresaMercado, VinculoB2B } from '@/schemas';

export interface HomeCoveragePayload {
  totales: {
    provinciasConDatos: number;
    cadenasVerificadas: number;
    plantasGeorreferenciadas: number;
    departamentosConDatos: number;
    fuentesVerificadas: number;
  };
  regionStats: Array<{
    region: string;
    provinciasTotal: number;
    plantasCount: number;
    sharePct: number;
  }>;
}

export interface HomeShowcaseEmpresa {
  empresa: {
    empresa_id: string;
    razon_social: string;
  };
  productos: Array<{
    producto_id: string;
    nombre: string;
    icono_id: string;
  }>;
  provincias: Array<{
    nombre: string;
  }>;
  plantasCount: number;
  vinculosB2BCount: number;
  mercado: EmpresaMercado | null;
}

export interface HomeShowcaseGrupo {
  matriz: {
    empresa_id: string;
    razon_social: string;
  };
  plantasTotales: number;
  entidadesTotales: number;
  provinciasNombres: string[];
  filialesCount: number;
  filialesPreview: Array<{
    empresa_id: string;
    razon_social: string;
    plainRole: string;
  }>;
}

export interface HomeShowcaseRedData {
  resumen: {
    totalEmpresas: number;
    cotizantesCount: number;
    vinculosB2BCount: number;
  };
  gruposMultiCuit: HomeShowcaseGrupo[];
}

const PLAIN_ROL_LABEL: Record<Empresa['rol_societario'], string> = {
  operadora_industrial: 'Planta productiva',
  logistica_puerto: 'Ductos y logística',
  energia_utilidades: 'Energía eléctrica',
  comercializadora: 'Red comercial',
  ingenieria_servicios: 'Ingeniería y obras',
  vpu_rigi: 'Proyecto en expansión',
  holding: 'Grupo controlador',
  agrupamiento: 'Grupo industrial',
};

const PLAIN_VINCULO_LABEL: Record<VinculoB2B['tipo_vinculo'], string> = {
  suministro_insumo: 'Provisión de insumos',
  energia_electrica: 'Energía eléctrica',
  logistica_ducto: 'Transporte por ductos',
  logistica_puerto: 'Puerto y logística',
  ingenieria_montaje: 'Ingeniería y obras',
  comercializacion_producto: 'Red comercial',
};

function resolvePlainSubsidiaryRole(
  filial: Empresa,
  vinculoByEmpresa: Map<string, VinculoB2BDetalle>
): string {
  const v = vinculoByEmpresa.get(filial.empresa_id);
  if (v) {
    const desc = v.insumo_o_servicio.toLowerCase();
    if (v.tipo_vinculo === 'logistica_puerto' && desc.includes('ferroviari')) {
      return 'Transporte ferroviario';
    }
    if (v.tipo_vinculo === 'logistica_ducto' && desc.includes('gas')) {
      return 'Transporte de gas';
    }
    if (v.tipo_vinculo === 'logistica_ducto' && desc.includes('crudo')) {
      return 'Oleoducto de crudo';
    }
    if (v.tipo_vinculo === 'suministro_insumo' && (desc.includes('etano') || desc.includes('gas'))) {
      return 'Separación de gas';
    }
    return PLAIN_VINCULO_LABEL[v.tipo_vinculo];
  }
  return PLAIN_ROL_LABEL[filial.rol_societario];
}

/**
 * Simplifica un path SVG puramente decorativo (ej. silueta a 6% de opacidad) redondeando a 1 decimal
 * y descartando microsegmentos menores a `minStepPx`, bajando ~105 KB -> ~5 KB sin cambio visual.
 */
export function simplifyDecorativeSvgPath(d: string, minStepPx = 2.0): string {
  if (!d) return '';
  const tokens = d.match(/[MLZ]|-?\d+(?:\.\d+)?/g);
  if (!tokens) return d;

  const out: string[] = [];
  let i = 0;
  let lastX = Number.NaN;
  let lastY = Number.NaN;
  const minSq = minStepPx * minStepPx;

  while (i < tokens.length) {
    const tok = tokens[i]!;
    if (tok === 'Z') {
      out.push('Z');
      lastX = Number.NaN;
      lastY = Number.NaN;
      i++;
    } else if (tok === 'M' || tok === 'L') {
      const x = Number(tokens[i + 1]);
      const y = Number(tokens[i + 2]);
      if (Number.isFinite(x) && Number.isFinite(y)) {
        const rx = Math.round(x * 10) / 10;
        const ry = Math.round(y * 10) / 10;
        if (tok === 'M' || Number.isNaN(lastX)) {
          out.push(`${tok}${rx},${ry}`);
          lastX = rx;
          lastY = ry;
        } else {
          const dx = rx - lastX;
          const dy = ry - lastY;
          if (dx * dx + dy * dy >= minSq) {
            out.push(`L${rx},${ry}`);
            lastX = rx;
            lastY = ry;
          }
        }
      }
      i += 3;
    } else {
      i++;
    }
  }
  return out.join('');
}

export function buildHomeCoveragePayload(cobertura: CoberturaDetallada): HomeCoveragePayload {
  const plantsByRegion = new Map<string, number>();
  for (const reg of cobertura.porRegion) {
    plantsByRegion.set(reg.region, 0);
  }
  for (const prov of cobertura.provincias) {
    const r = prov.provincia.region;
    plantsByRegion.set(r, (plantsByRegion.get(r) ?? 0) + prov.plantasCount);
  }
  const maxPlants = Math.max(1, ...plantsByRegion.values());
  return {
    totales: {
      provinciasConDatos: cobertura.totales.provinciasConDatos,
      cadenasVerificadas: cobertura.totales.cadenasVerificadas,
      plantasGeorreferenciadas: cobertura.totales.plantasGeorreferenciadas,
      departamentosConDatos: cobertura.totales.departamentosConDatos,
      fuentesVerificadas: cobertura.totales.fuentesVerificadas,
    },
    regionStats: cobertura.porRegion.map((reg) => {
      const plantasCount = plantsByRegion.get(reg.region) ?? 0;
      return {
        region: reg.region,
        provinciasTotal: reg.total,
        plantasCount,
        sharePct: Math.max(8, Math.round((plantasCount / maxPlants) * 100)),
      };
    }),
  };
}

export function buildHomeShowcasePayloads(
  todasEmpresas: EmpresaConPlantas[],
  redData: RedIndustrialHomeData
): { empresas: HomeShowcaseEmpresa[]; redData: HomeShowcaseRedData } {
  const vinculoByEmpresa = new Map<string, VinculoB2BDetalle>();
  for (const v of redData.vinculos) {
    if (!vinculoByEmpresa.has(v.proveedor.empresa_id)) {
      vinculoByEmpresa.set(v.proveedor.empresa_id, v);
    }
    if (!vinculoByEmpresa.has(v.cliente.empresa_id)) {
      vinculoByEmpresa.set(v.cliente.empresa_id, v);
    }
  }

  // Solo enviar a la Home las empresas cotizantes + top 24 operadoras con plantas (en lugar de las 157 completas)
  const listedIds = new Set(
    todasEmpresas
      .filter((e) => e.mercado && e.mercado.tipo_cotizacion !== 'no_cotiza')
      .map((e) => e.empresa.empresa_id)
  );
  const topOperators = todasEmpresas
    .filter((e) => e.plantas.length > 0)
    .sort(
      (a, b) =>
        b.plantas.length - a.plantas.length ||
        b.provincias.length - a.provincias.length ||
        b.vinculosB2BCount - a.vinculosB2BCount ||
        a.empresa.razon_social.localeCompare(b.empresa.razon_social, 'es')
    )
    .slice(0, 24);

  const selectedMap = new Map<string, EmpresaConPlantas>();
  for (const e of todasEmpresas) {
    if (listedIds.has(e.empresa.empresa_id)) selectedMap.set(e.empresa.empresa_id, e);
  }
  for (const e of topOperators) {
    selectedMap.set(e.empresa.empresa_id, e);
  }

  const slimEmpresas: HomeShowcaseEmpresa[] = Array.from(selectedMap.values()).map((e) => ({
    empresa: {
      empresa_id: e.empresa.empresa_id,
      razon_social: e.empresa.razon_social,
    },
    productos: e.productos.slice(0, 1).map((p) => ({
      producto_id: p.producto_id,
      nombre: p.nombre,
      icono_id: p.icono_id,
    })),
    provincias: e.provincias.slice(0, 1).map((p) => ({ nombre: p.nombre })),
    plantasCount: e.plantas.length,
    vinculosB2BCount: e.vinculosB2BCount,
    mercado: e.mercado,
  }));

  const slimRedData: HomeShowcaseRedData = {
    resumen: {
      totalEmpresas: redData.resumen.totalEmpresas,
      cotizantesCount: redData.resumen.cotizantesCount,
      vinculosB2BCount: redData.resumen.vinculosB2BCount,
    },
    gruposMultiCuit: redData.gruposMultiCuit.map((g) => ({
      matriz: {
        empresa_id: g.matriz.empresa_id,
        razon_social: g.matriz.razon_social,
      },
      plantasTotales: g.plantasTotales,
      entidadesTotales: g.entidadesTotales,
      provinciasNombres: g.provinciasNombres.slice(0, 3),
      filialesCount: g.filiales.length,
      filialesPreview: g.filiales.slice(0, 4).map((f) => ({
        empresa_id: f.empresa_id,
        razon_social: f.razon_social,
        plainRole: resolvePlainSubsidiaryRole(f, vinculoByEmpresa),
      })),
    })),
  };

  return { empresas: slimEmpresas, redData: slimRedData };
}

/**
 * Remueve recursivamente bloques `procedencia` (hashes SHA-256, citas y URLs repetidas)
 * no consumidos por los visores cliente interactivos, preservando opcionalmente claves exactas.
 */
function stripProcedenciaDeep<T>(
  input: T,
  keepOnRootKey?: { parentProp: string; keys: string[] },
  parentPropName = ''
): T {
  if (input === null || input === undefined || typeof input !== 'object') return input;
  if (Array.isArray(input)) {
    return input.map((item) => stripProcedenciaDeep(item, keepOnRootKey, parentPropName)) as unknown as T;
  }
  const src = input as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(src)) {
    if (k === 'procedencia' && v && typeof v === 'object') {
      if (keepOnRootKey && parentPropName === keepOnRootKey.parentProp) {
        const kept: Record<string, unknown> = {};
        const pv = v as Record<string, unknown>;
        for (const rk of keepOnRootKey.keys) {
          if (rk in pv) kept[rk] = pv[rk];
        }
        out[k] = kept;
      } else {
        out[k] = undefined;
      }
      continue;
    }
    out[k] = stripProcedenciaDeep(v, keepOnRootKey, k);
  }
  return out as T;
}

export function slimMapProvinciasData(data: MapaProvinciaResumen[]): MapaProvinciaResumen[] {
  return stripProcedenciaDeep(data);
}

export function slimMapDepartamentosData(data: MapaDepartamentoResumen[]): MapaDepartamentoResumen[] {
  return stripProcedenciaDeep(data);
}

export function slimEmpresasDirectoryData(data: EmpresaConPlantas[]): EmpresaConPlantas[] {
  return stripProcedenciaDeep(data, { parentProp: 'empresa', keys: ['url', 'anio'] });
}

export function slimComparatorPayloads(
  productos: ComparadorProductoItem[],
  provincias: ComparadorProvinciaItem[],
  cadenaValor: CadenaValorTransversalData
): {
  productos: ComparadorProductoItem[];
  provincias: ComparadorProvinciaItem[];
  cadenaValor: CadenaValorTransversalData;
} {
  return {
    productos: stripProcedenciaDeep(productos, { parentProp: 'ultimoProduccion', keys: ['fuente'] }),
    provincias: stripProcedenciaDeep(provincias),
    cadenaValor: stripProcedenciaDeep(cadenaValor),
  };
}
