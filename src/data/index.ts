/**
 * Capa única de acceso a datos del Atlas Químico y Productivo de Argentina.
 *
 * REGLA ARQUITECTÓNICA:
 * - Ningún componente o página lee Google Sheets ni importa JSONs de `data/` directamente.
 * - Toda lectura pasa por estas funciones tipadas.
 * - Migrar a Supabase / PostgreSQL implica reemplazar únicamente el proveedor interno
 *   de este módulo sin tocar componentes ni páginas.
 */
import manifestRaw from '@data/manifest.json';
import fuentesRaw from '@data/fuentes.json';
import provinciasRaw from '@data/provincias.json';
import departamentosRaw from '@data/departamentos.json';
import productosRaw from '@data/productos.json';
import productosZonasRaw from '@data/productos_zonas.json';
import procesosRaw from '@data/procesos.json';
import pasosProcesoRaw from '@data/pasos_proceso.json';
import conexionesProcesoRaw from '@data/conexiones_proceso.json';
import empresasRaw from '@data/empresas.json';
import plantasRaw from '@data/plantas.json';
import unidadesPlantaRaw from '@data/unidades_planta.json';
import vinculosB2BRaw from '@data/vinculos_b2b.json';
import produccionRaw from '@data/produccion.json';
import comercioExteriorRaw from '@data/comercio_exterior.json';
import mercadoRaw from '@data/mercado.json';
import pfdProcesosRaw from '@data/pfd_procesos.json';
import { buildProductPlantUrl, buildProductRouteUrl } from '@/lib/productLinks';

import {
  AtlasDatasetSchema,
  MercadoSnapshotSchema,
  PfdDatasetSchema,
  type AtlasDataset,
  type CoberturaDatos,
  type ComercioExteriorRegistro,
  type ConexionProceso,
  type DatasetManifest,
  type Departamento,
  type Empresa,
  type EmpresaMercado,
  type Fuente,
  type MercadoSnapshot,
  type PasoProceso,
  type PfdProceso,
  type Planta,
  type Proceso,
  type ProduccionRegistro,
  type Producto,
  type ProductoZona,
  type Provincia,
  type UnidadPlanta,
  type VinculoB2B,
} from '@/schemas';

let cachedDataset: AtlasDataset | null = null;
let cachedMercado: MercadoSnapshot | null = null;
let cachedPfd: PfdProceso[] | null = null;

interface DatasetIndexes {
  fuenteById: Map<string, Fuente>;
  provinciaById: Map<string, Provincia>;
  departamentoById: Map<string, Departamento>;
  productoById: Map<string, Producto>;
  procesoById: Map<string, Proceso>;
  empresaById: Map<string, Empresa>;
  zonasByProvincia: Map<string, ProductoZona[]>;
  zonasByProducto: Map<string, ProductoZona[]>;
  zonasByDepartamento: Map<string, ProductoZona[]>;
  procesosByProducto: Map<string, Proceso[]>;
  pasosByProceso: Map<string, PasoProceso[]>;
  conexionesByProceso: Map<string, ConexionProceso[]>;
  plantasByProvincia: Map<string, Planta[]>;
  plantasByDepartamento: Map<string, Planta[]>;
  plantasByProducto: Map<string, Planta[]>;
  plantasByEmpresa: Map<string, Planta[]>;
  plantaById: Map<string, Planta>;
  unidadesByPlanta: Map<string, UnidadPlanta[]>;
  filialesByMatriz: Map<string, Empresa[]>;
  vinculosPorProveedor: Map<string, VinculoB2B[]>;
  vinculosPorCliente: Map<string, VinculoB2B[]>;
  deptosByProvincia: Map<string, Departamento[]>;
  deptosConfiablesByProvincia: Map<string, Departamento[]>;
  produccionByProducto: Map<string, ProduccionRegistro[]>;
  comexByProducto: Map<string, ComercioExteriorRegistro[]>;
}

let cachedIndexes: DatasetIndexes | null = null;
let cachedPfdByProcesoId: Map<string, PfdProceso> | null = null;
let cachedMercadoByEmpresaId: Map<string, EmpresaMercado> | null = null;
let cachedProductosPorProvincia: Map<string, ProductosDeProvincia> | null = null;
let cachedProcesosCompletos: Map<string, ProcesoCompleto> | null = null;
let cachedFichasProducto: Map<string, FichaProducto> | null = null;
let cachedFichasEmpresa: Map<string, FichaEmpresa> | null = null;
let cachedMapaDepartamentos: MapaDepartamentoResumen[] | null = null;
let cachedMapaProvincias: MapaProvinciaResumen[] | null = null;
let cachedSearchIndex: SearchIndexItem[] | null = null;
let cachedChainCardSummaries: ChainCardSummary[] | null = null;
let cachedEmpresasConPlantas: EmpresaConPlantas[] | null = null;
let cachedCoberturaDetallada: CoberturaDetallada | null = null;
let cachedComparadorProductos: ComparadorProductoItem[] | null = null;
let cachedComparadorProvincias: ComparadorProvinciaItem[] | null = null;
let cachedCadenaValor: CadenaValorTransversalData | null = null;
let cachedRedIndustrialHome: RedIndustrialHomeData | null = null;

function pushToGroup<T>(map: Map<string, T[]>, key: string, item: T): void {
  const list = map.get(key);
  if (list) list.push(item);
  else map.set(key, [item]);
}

function loadIndexes(): DatasetIndexes {
  if (cachedIndexes) return cachedIndexes;
  const ds = loadDataset();

  const fuenteById = new Map<string, Fuente>();
  for (const f of ds.fuentes) fuenteById.set(f.fuente_id, f);

  const provinciaById = new Map<string, Provincia>();
  for (const p of ds.provincias) provinciaById.set(p.provincia_id, p);

  const departamentoById = new Map<string, Departamento>();
  const deptosByProvincia = new Map<string, Departamento[]>();
  const deptosConfiablesByProvincia = new Map<string, Departamento[]>();
  for (const d of ds.departamentos) {
    departamentoById.set(d.departamento_id, d);
    pushToGroup(deptosByProvincia, d.provincia_id, d);
    if (d.tiene_datos_confiables) {
      pushToGroup(deptosConfiablesByProvincia, d.provincia_id, d);
    }
  }

  const productoById = new Map<string, Producto>();
  for (const p of ds.productos) productoById.set(p.producto_id, p);

  const procesoById = new Map<string, Proceso>();
  const procesosByProducto = new Map<string, Proceso[]>();
  for (const p of ds.procesos) {
    procesoById.set(p.proceso_id, p);
    pushToGroup(procesosByProducto, p.producto_id, p);
  }

  const empresaById = new Map<string, Empresa>();
  for (const e of ds.empresas) empresaById.set(e.empresa_id, e);

  const zonasByProvincia = new Map<string, ProductoZona[]>();
  const zonasByProducto = new Map<string, ProductoZona[]>();
  const zonasByDepartamento = new Map<string, ProductoZona[]>();
  for (const z of ds.productos_zonas) {
    pushToGroup(zonasByProvincia, z.provincia_id, z);
    pushToGroup(zonasByProducto, z.producto_id, z);
    if (z.departamento_id) pushToGroup(zonasByDepartamento, z.departamento_id, z);
  }

  const pasosByProceso = new Map<string, PasoProceso[]>();
  for (const s of ds.pasos_proceso) pushToGroup(pasosByProceso, s.proceso_id, s);
  for (const list of pasosByProceso.values()) list.sort((a, b) => a.orden - b.orden);

  const conexionesByProceso = new Map<string, ConexionProceso[]>();
  for (const c of ds.conexiones_proceso) pushToGroup(conexionesByProceso, c.proceso_id, c);

  const plantasByProvincia = new Map<string, Planta[]>();
  const plantasByDepartamento = new Map<string, Planta[]>();
  const plantasByProducto = new Map<string, Planta[]>();
  const plantasByEmpresa = new Map<string, Planta[]>();
  const plantaById = new Map<string, Planta>();
  for (const pl of ds.plantas) {
    plantaById.set(pl.planta_id, pl);
    pushToGroup(plantasByProvincia, pl.provincia_id, pl);
    if (pl.departamento_id) pushToGroup(plantasByDepartamento, pl.departamento_id, pl);
    pushToGroup(plantasByProducto, pl.producto_id, pl);
    pushToGroup(plantasByEmpresa, pl.empresa_id, pl);
  }

  const unidadesByPlanta = new Map<string, UnidadPlanta[]>();
  for (const u of ds.unidades_planta) {
    pushToGroup(unidadesByPlanta, u.planta_id, u);
  }

  const filialesByMatriz = new Map<string, Empresa[]>();
  for (const e of ds.empresas) {
    if (e.empresa_matriz_id) {
      pushToGroup(filialesByMatriz, e.empresa_matriz_id, e);
    }
  }
  for (const list of filialesByMatriz.values()) {
    list.sort((a, b) => a.razon_social.localeCompare(b.razon_social, 'es'));
  }

  const vinculosPorProveedor = new Map<string, VinculoB2B[]>();
  const vinculosPorCliente = new Map<string, VinculoB2B[]>();
  for (const v of ds.vinculos_b2b) {
    pushToGroup(vinculosPorProveedor, v.proveedor_empresa_id, v);
    pushToGroup(vinculosPorCliente, v.cliente_empresa_id, v);
  }

  const produccionByProducto = new Map<string, ProduccionRegistro[]>();
  for (const r of ds.produccion) pushToGroup(produccionByProducto, r.producto_id, r);
  for (const list of produccionByProducto.values()) list.sort((a, b) => b.anio - a.anio);

  const comexByProducto = new Map<string, ComercioExteriorRegistro[]>();
  for (const c of ds.comercio_exterior) pushToGroup(comexByProducto, c.producto_id, c);
  for (const list of comexByProducto.values()) list.sort((a, b) => b.anio - a.anio);

  cachedIndexes = {
    fuenteById,
    provinciaById,
    departamentoById,
    productoById,
    procesoById,
    empresaById,
    zonasByProvincia,
    zonasByProducto,
    zonasByDepartamento,
    procesosByProducto,
    pasosByProceso,
    conexionesByProceso,
    plantasByProvincia,
    plantasByDepartamento,
    plantasByProducto,
    plantasByEmpresa,
    plantaById,
    unidadesByPlanta,
    filialesByMatriz,
    vinculosPorProveedor,
    vinculosPorCliente,
    deptosByProvincia,
    deptosConfiablesByProvincia,
    produccionByProducto,
    comexByProducto,
  };
  return cachedIndexes;
}

export function getPfdProcesos(): PfdProceso[] {
  if (cachedPfd) return cachedPfd;
  cachedPfd = PfdDatasetSchema.parse(pfdProcesosRaw);
  cachedPfdByProcesoId = new Map(cachedPfd.map((p) => [p.proceso_id, p]));
  return cachedPfd;
}

export function getPfdPorProceso(procesoId: string): PfdProceso | null {
  if (!cachedPfdByProcesoId) getPfdProcesos();
  return cachedPfdByProcesoId?.get(procesoId) ?? null;
}

export function getMercadoSnapshot(): MercadoSnapshot {
  if (cachedMercado) return cachedMercado;
  cachedMercado = MercadoSnapshotSchema.parse(mercadoRaw);
  cachedMercadoByEmpresaId = new Map(cachedMercado.empresas.map((e) => [e.empresa_id, e]));
  return cachedMercado;
}

function getMercadoByEmpresaMap(): Map<string, EmpresaMercado> {
  if (!cachedMercadoByEmpresaId) getMercadoSnapshot();
  return cachedMercadoByEmpresaId!;
}

export function getEmpresaMercado(empresaId: string): EmpresaMercado | undefined {
  return getMercadoByEmpresaMap().get(empresaId);
}

function loadDataset(): AtlasDataset {
  if (cachedDataset) return cachedDataset;
  cachedDataset = AtlasDatasetSchema.parse({
    manifest: manifestRaw,
    fuentes: fuentesRaw,
    provincias: provinciasRaw,
    departamentos: departamentosRaw,
    productos: productosRaw,
    productos_zonas: productosZonasRaw,
    procesos: procesosRaw,
    pasos_proceso: pasosProcesoRaw,
    conexiones_proceso: conexionesProcesoRaw,
    empresas: empresasRaw,
    plantas: plantasRaw,
    unidades_planta: unidadesPlantaRaw,
    vinculos_b2b: vinculosB2BRaw,
    produccion: produccionRaw,
    comercio_exterior: comercioExteriorRaw,
  });
  return cachedDataset;
}

export function getManifest(): DatasetManifest {
  return loadDataset().manifest;
}

export function isExampleDataset(): boolean {
  return loadDataset().manifest.es_ejemplo;
}

export function getFuentes(): Fuente[] {
  return loadDataset().fuentes;
}

export function getFuente(fuenteId: string): Fuente | undefined {
  return loadIndexes().fuenteById.get(fuenteId);
}

export function getProvincias(): Provincia[] {
  return loadDataset().provincias;
}

export function getProvincia(provinciaId: string): Provincia | undefined {
  return loadIndexes().provinciaById.get(provinciaId);
}

export function getDepartamentos(provinciaId?: string): Departamento[] {
  if (!provinciaId) return loadDataset().departamentos;
  return loadIndexes().deptosByProvincia.get(provinciaId) ?? [];
}

export function getDepartamento(departamentoId: string): Departamento | undefined {
  return loadIndexes().departamentoById.get(departamentoId);
}

export function getProductos(): Producto[] {
  return loadDataset().productos;
}

export function getProducto(productoId: string): Producto | undefined {
  return loadIndexes().productoById.get(productoId);
}

export interface ProductosDeProvincia {
  dominante: Producto | null;
  secundarios: Producto[];
  relaciones: ProductoZona[];
}

export function getProductosPorProvincia(provinciaId: string): ProductosDeProvincia {
  if (!cachedProductosPorProvincia) cachedProductosPorProvincia = new Map();
  const cached = cachedProductosPorProvincia.get(provinciaId);
  if (cached) return cached;

  const idx = loadIndexes();
  const relaciones = idx.zonasByProvincia.get(provinciaId) ?? [];

  const dominanteRel = relaciones.find((r) => r.es_dominante) ?? relaciones[0] ?? null;
  const dominante = dominanteRel ? (idx.productoById.get(dominanteRel.producto_id) ?? null) : null;

  const vistos = new Set<string>(dominante ? [dominante.producto_id] : []);
  const secundarios: Producto[] = [];
  for (const rel of relaciones) {
    if (vistos.has(rel.producto_id)) continue;
    const prod = idx.productoById.get(rel.producto_id);
    if (prod) {
      vistos.add(prod.producto_id);
      secundarios.push(prod);
    }
  }

  const result = { dominante, secundarios, relaciones };
  cachedProductosPorProvincia.set(provinciaId, result);
  return result;
}

export function getZonasPorProducto(productoId: string): Array<ProductoZona & { provincia: Provincia }> {
  const idx = loadIndexes();
  const zonas = idx.zonasByProducto.get(productoId) ?? [];
  return zonas.flatMap((r) => {
    const provincia = idx.provinciaById.get(r.provincia_id);
    return provincia ? [{ ...r, provincia }] : [];
  });
}

export interface ProcesoCompleto {
  proceso: Proceso;
  pasos: PasoProceso[];
  conexiones: ConexionProceso[];
  pfd: PfdProceso | null;
  pfdFuentes: Record<string, Fuente>;
}

export function getProcesos(productoId?: string): Proceso[] {
  if (!productoId) return loadDataset().procesos;
  return loadIndexes().procesosByProducto.get(productoId) ?? [];
}

export function getProceso(procesoId: string): ProcesoCompleto | undefined {
  if (!cachedProcesosCompletos) cachedProcesosCompletos = new Map();
  const cached = cachedProcesosCompletos.get(procesoId);
  if (cached) return cached;

  const idx = loadIndexes();
  const proceso = idx.procesoById.get(procesoId);
  if (!proceso) return undefined;

  const pasos = idx.pasosByProceso.get(procesoId) ?? [];
  const conexiones = idx.conexionesByProceso.get(procesoId) ?? [];
  const pfd = getPfdPorProceso(procesoId);
  const pfdFuentes: Record<string, Fuente> = {};
  if (pfd) {
    const ids = new Set<string>([
      ...pfd.equipos.map((e) => e.fuente_id),
      ...pfd.corrientes.map((c) => c.fuente_id),
    ]);
    for (const id of ids) {
      const f = idx.fuenteById.get(id);
      if (f) pfdFuentes[id] = f;
    }
  }

  const result = { proceso, pasos, conexiones, pfd, pfdFuentes };
  cachedProcesosCompletos.set(procesoId, result);
  return result;
}

export function getEmpresas(): Empresa[] {
  return loadDataset().empresas;
}

export function getEmpresa(empresaId: string): Empresa | undefined {
  return loadIndexes().empresaById.get(empresaId);
}

export function getPlantas(filtros?: {
  productoId?: string;
  provinciaId?: string;
  empresaId?: string;
}): Planta[] {
  if (!filtros) return loadDataset().plantas;
  const idx = loadIndexes();
  let plantas = filtros.productoId
    ? (idx.plantasByProducto.get(filtros.productoId) ?? [])
    : filtros.provinciaId
      ? (idx.plantasByProvincia.get(filtros.provinciaId) ?? [])
      : filtros.empresaId
        ? (idx.plantasByEmpresa.get(filtros.empresaId) ?? [])
        : loadDataset().plantas;

  if (filtros.productoId && filtros.provinciaId) {
    plantas = plantas.filter((p) => p.provincia_id === filtros.provinciaId);
  }
  if (filtros.empresaId && (filtros.productoId || filtros.provinciaId)) {
    plantas = plantas.filter((p) => p.empresa_id === filtros.empresaId);
  }
  return plantas;
}

export function getProduccion(productoId: string, provinciaId?: string | null): ProduccionRegistro[] {
  const list = loadIndexes().produccionByProducto.get(productoId) ?? [];
  if (provinciaId === undefined) return list;
  return list.filter((r) => r.provincia_id === provinciaId);
}

export function getComercioExterior(productoId: string): ComercioExteriorRegistro[] {
  return loadIndexes().comexByProducto.get(productoId) ?? [];
}

export interface ResumenCobertura {
  totalProvincias: number;
  porNivel: Record<CoberturaDatos, number>;
  departamentosConDatos: number;
}

export function getResumenCobertura(): ResumenCobertura {
  const ds = loadDataset();
  const porNivel: Record<CoberturaDatos, number> = {
    completa: 0,
    parcial: 0,
    baja: 0,
    sin_datos: 0,
  };
  for (const p of ds.provincias) {
    porNivel[p.cobertura_datos] += 1;
  }
  return {
    totalProvincias: ds.provincias.length,
    porNivel,
    departamentosConDatos: ds.departamentos.filter((d) => d.tiene_datos_confiables).length,
  };
}

export {
  getGeoContinental,
  getGeoAntartidaIslas,
  getGeoDepartamentos,
  getGeoManifest,
  type DepartamentoGeoProperties,
  type DepartamentosFeatureCollection,
  type GeoManifest,
  type ProvinciaGeoProperties,
  type ProvinciasFeatureCollection,
} from './geo';

export interface RutaTerritorialResumen {
  procesoId: string;
  etiquetaCorta: string;
  detalle: string;
}

const RUTA_TERRITORIAL_FALLBACK: Record<string, Record<string, string[]>> = {
  litio: {
    '38': ['litio-salmuera-carbonatacion'], // Jujuy (Olaroz)
    '10': ['litio-dle-adsorcion'], // Catamarca (Fénix)
    '66': ['litio-dle-adsorcion'], // Salta (Rincón)
  },
  petroquimica: {
    '06': ['petroquimica-steam-cracking-polietileno', 'petroquimica-cloro-alcali-pvc'],
  },
};

function resolveRutasTerritorialesPorProducto(
  idx: DatasetIndexes,
  provinciaId: string,
  plantasLocales: Planta[],
  productoIds: string[]
): Record<string, RutaTerritorialResumen[]> {
  const resultado: Record<string, RutaTerritorialResumen[]> = {};

  for (const prodId of productoIds) {
    const procesosProd = idx.procesosByProducto.get(prodId) ?? [];
    if (procesosProd.length === 0) continue;

    const validIds = new Set(procesosProd.map((p) => p.proceso_id));
    // Resolución 100% dirigida por datos desde public.unidades_planta (preserva independencia territorial por localidad)
    const mappedFromUnits = plantasLocales
      .flatMap((pl) => idx.unidadesByPlanta.get(pl.planta_id) ?? [])
      .filter((u) => u.producto_id === prodId && validIds.has(u.proceso_id))
      .map((u) => u.proceso_id);

    const procesoIdsSeleccionados =
      mappedFromUnits.length > 0
        ? mappedFromUnits
        : (RUTA_TERRITORIAL_FALLBACK[prodId]?.[provinciaId] ?? procesosProd.map((p) => p.proceso_id));

    const dedupIds = [...new Set(procesoIdsSeleccionados)];
    resultado[prodId] = dedupIds
      .map((id) => idx.procesoById.get(id))
      .filter((p): p is Proceso => Boolean(p))
      .map((p) => ({
        procesoId: p.proceso_id,
        etiquetaCorta: p.nombre,
        detalle: p.ruta_tecnologica,
      }));
  }

  return resultado;
}

export interface MapaDepartamentoResumen {
  departamento: Departamento;
  provincia: Provincia;
  productos: Producto[];
  plantas: Array<Planta & { empresaNombre: string | null }>;
  rutasPorProducto: Record<string, RutaTerritorialResumen[]>;
}

export function getMapaDepartamentosData(): MapaDepartamentoResumen[] {
  if (cachedMapaDepartamentos) return cachedMapaDepartamentos;
  const ds = loadDataset();
  const idx = loadIndexes();

  cachedMapaDepartamentos = ds.departamentos
    .filter((d) => d.tiene_datos_confiables)
    .flatMap((departamento) => {
      const provincia = idx.provinciaById.get(departamento.provincia_id);
      if (!provincia) return [];

      const plantas = (idx.plantasByDepartamento.get(departamento.departamento_id) ?? []).map((pl) => ({
        ...pl,
        empresaNombre: idx.empresaById.get(pl.empresa_id)?.razon_social ?? null,
      }));

      // Productos explícitamente asociados al departamento por plantas o zonas (fallback a provincia)
      const prodIds = new Set<string>([
        ...plantas.map((pl) => pl.producto_id),
        ...(idx.zonasByDepartamento.get(departamento.departamento_id) ?? []).map((z) => z.producto_id),
      ]);
      if (prodIds.size === 0) {
        for (const z of idx.zonasByProvincia.get(departamento.provincia_id) ?? []) {
          prodIds.add(z.producto_id);
        }
      }
      const productos = [...prodIds]
        .map((id) => idx.productoById.get(id))
        .filter((p): p is Producto => Boolean(p));

      const rutasPorProducto = resolveRutasTerritorialesPorProducto(
        idx,
        provincia.provincia_id,
        plantas,
        productos.map((p) => p.producto_id)
      );

      return [{ departamento, provincia, productos, plantas, rutasPorProducto }];
    });
  return cachedMapaDepartamentos;
}

export interface MapaProvinciaResumen {
  provincia: Provincia;
  dominante: Producto | null;
  secundarios: Producto[];
  relaciones: ProductoZona[];
  plantas: Array<Planta & { empresaNombre: string | null }>;
  departamentosConfiables: Departamento[];
  rutasPorProducto: Record<string, RutaTerritorialResumen[]>;
}

export function getMapaProvinciasData(): MapaProvinciaResumen[] {
  if (cachedMapaProvincias) return cachedMapaProvincias;
  const ds = loadDataset();
  const idx = loadIndexes();

  cachedMapaProvincias = ds.provincias.map((provincia) => {
    const { dominante, secundarios, relaciones } = getProductosPorProvincia(provincia.provincia_id);
    const plantas = (idx.plantasByProvincia.get(provincia.provincia_id) ?? []).map((pl) => ({
      ...pl,
      empresaNombre: idx.empresaById.get(pl.empresa_id)?.razon_social ?? null,
    }));
    const departamentosConfiables = idx.deptosConfiablesByProvincia.get(provincia.provincia_id) ?? [];
    const prodsProvincia = [dominante, ...secundarios].filter((p): p is Producto => Boolean(p));
    const rutasPorProducto = resolveRutasTerritorialesPorProducto(
      idx,
      provincia.provincia_id,
      plantas,
      prodsProvincia.map((p) => p.producto_id)
    );

    return {
      provincia,
      dominante,
      secundarios,
      relaciones,
      plantas,
      departamentosConfiables,
      rutasPorProducto,
    };
  });
  return cachedMapaProvincias;
}

export interface FichaProducto {
  producto: Producto;
  zonas: Array<ProductoZona & { provincia: Provincia; departamento: Departamento | null }>;
  procesos: ProcesoCompleto[];
  plantas: Array<Planta & { empresa: Empresa | null; provincia: Provincia | null }>;
  produccion: ProduccionRegistro[];
  comercioExterior: ComercioExteriorRegistro[];
  fuentesCitadas: Fuente[];
}

export function getFichaProducto(productoId: string): FichaProducto | undefined {
  if (!cachedFichasProducto) cachedFichasProducto = new Map();
  const cached = cachedFichasProducto.get(productoId);
  if (cached) return cached;

  const idx = loadIndexes();
  const producto = idx.productoById.get(productoId);
  if (!producto) return undefined;

  const procesos = (idx.procesosByProducto.get(productoId) ?? [])
    .map((p) => getProceso(p.proceso_id))
    .filter((p): p is ProcesoCompleto => p !== undefined);

  const plantas = (idx.plantasByProducto.get(productoId) ?? []).map((pl) => ({
    ...pl,
    empresa: idx.empresaById.get(pl.empresa_id) ?? null,
    provincia: idx.provinciaById.get(pl.provincia_id) ?? null,
  }));

  const zonas = getZonasPorProducto(productoId).map((z) => ({
    ...z,
    departamento: z.departamento_id ? (idx.departamentoById.get(z.departamento_id) ?? null) : null,
  }));

  const produccion = getProduccion(productoId);
  const comercioExterior = getComercioExterior(productoId);

  const citedIds = new Set<string>([
    ...zonas.map((z) => z.procedencia.fuente_id),
    ...procesos.map((p) => p.proceso.procedencia.fuente_id),
    ...procesos.flatMap((p) => p.pasos.map((s) => s.procedencia.fuente_id)),
    ...procesos.flatMap((p) => p.conexiones.map((c) => c.procedencia.fuente_id)),
    ...procesos.flatMap((p) => Object.keys(p.pfdFuentes)),
    ...plantas.map((pl) => pl.procedencia.fuente_id),
    ...plantas
      .map((pl) => pl.empresa?.procedencia.fuente_id)
      .filter((id): id is string => Boolean(id)),
    ...produccion.map((pr) => pr.procedencia.fuente_id),
    ...comercioExterior.map((ce) => ce.procedencia.fuente_id),
  ]);

  const fuentesCitadas = loadDataset().fuentes.filter((f) => citedIds.has(f.fuente_id));

  const ficha: FichaProducto = {
    producto,
    zonas,
    procesos,
    plantas,
    produccion,
    comercioExterior,
    fuentesCitadas,
  };
  cachedFichasProducto.set(productoId, ficha);
  return ficha;
}

export interface SearchIndexItem {
  id: string;
  kind: 'cadena' | 'provincia' | 'departamento' | 'empresa' | 'planta' | 'proceso';
  title: string;
  subtitle: string;
  href: string;
  keywords: string;
  provinciaId?: string;
  departamentoId?: string;
  empresaId?: string;
  metaBadge?: string;
  iconId?: string;
  categoria?: Producto['categoria'];
}

export function getSearchIndex(): SearchIndexItem[] {
  if (cachedSearchIndex) return cachedSearchIndex;
  const ds = loadDataset();
  const idx = loadIndexes();
  const mercadoMap = getMercadoByEmpresaMap();

  const items: SearchIndexItem[] = [];

  for (const prod of ds.productos) {
    const zonas = getZonasPorProducto(prod.producto_id);
    const provNames = Array.from(new Set(zonas.map((z) => z.provincia.nombre)));
    items.push({
      id: `cadena-${prod.producto_id}`,
      kind: 'cadena',
      title: prod.nombre,
      subtitle: `${prod.formula_quimica ? `${prod.formula_quimica} · ` : ''}${provNames.join(', ') || 'Argentina'}`,
      href: `/productos/${prod.producto_id}`,
      keywords: `${prod.nombre} ${prod.producto_id} ${prod.formula_quimica ?? ''} ${prod.descripcion_corta} ${provNames.join(' ')}`,
      metaBadge: prod.formula_quimica ?? 'Cadena',
      iconId: prod.icono_id,
      categoria: prod.categoria,
    });
  }

  for (const proc of ds.procesos) {
    const prod = idx.productoById.get(proc.producto_id);
    items.push({
      id: `proceso-${proc.proceso_id}`,
      kind: 'proceso',
      title: proc.nombre,
      subtitle: `${prod?.nombre ?? proc.producto_id}${proc.reaccion_global ? ` · ${proc.reaccion_global}` : ''}`,
      href: buildProductRouteUrl(proc.producto_id, { procesoId: proc.proceso_id, anchor: 'diagrama' }),
      keywords: `${proc.nombre} ${proc.ruta_tecnologica} ${proc.reaccion_global ?? ''} ${prod?.nombre ?? ''}`,
      metaBadge: 'PFD / Proceso',
      iconId: prod?.icono_id,
      categoria: prod?.categoria,
    });
  }

  for (const emp of ds.empresas) {
    const empPlantas = idx.plantasByEmpresa.get(emp.empresa_id) ?? [];
    const empProvs = Array.from(
      new Set(
        empPlantas
          .map((pl) => idx.provinciaById.get(pl.provincia_id)?.nombre)
          .filter((n): n is string => Boolean(n))
      )
    );
    const empProds = Array.from(
      new Set(
        empPlantas
          .map((pl) => idx.productoById.get(pl.producto_id)?.nombre)
          .filter((n): n is string => Boolean(n))
      )
    );
    const matriz = emp.empresa_matriz_id ? idx.empresaById.get(emp.empresa_matriz_id) : undefined;
    const merc = mercadoMap.get(emp.empresa_id);
    const metaBadge =
      merc && merc.tipo_cotizacion !== 'no_cotiza' && merc.ticker && merc.bolsa
        ? `${merc.bolsa}: ${merc.ticker}`
        : emp.cuit
          ? `CUIT ${emp.cuit}`
          : undefined;
    items.push({
      id: `empresa-${emp.empresa_id}`,
      kind: 'empresa',
      title: emp.razon_social,
      subtitle: `${emp.cuit ? `CUIT ${emp.cuit} · ` : ''}Capital ${emp.tipo_capital} · ${empProvs.join(', ') || (matriz ? `Vinculada a ${matriz.razon_social}` : 'Argentina')}`,
      href: `/empresas/${emp.empresa_id}`,
      keywords: `${emp.razon_social} ${emp.cuit ?? ''} ${emp.rol_societario} ${matriz?.razon_social ?? ''} ${merc?.ticker ?? ''} ${merc?.bolsa ?? ''} ${emp.tipo_capital} ${emp.hechos_verificables} ${empProvs.join(' ')} ${empProds.join(' ')}`,
      empresaId: emp.empresa_id,
      metaBadge,
    });
  }

  for (const pl of ds.plantas) {
    const prov = idx.provinciaById.get(pl.provincia_id);
    const prod = idx.productoById.get(pl.producto_id);
    items.push({
      id: `planta-${pl.planta_id}`,
      kind: 'planta',
      title: pl.nombre,
      subtitle: `${pl.localidad}, ${prov?.nombre ?? pl.provincia_id} · ${prod?.nombre ?? pl.producto_id}`,
      href: buildProductPlantUrl(pl),
      keywords: `${pl.nombre} ${pl.localidad} ${prov?.nombre ?? ''} ${prod?.nombre ?? ''}`,
      empresaId: pl.empresa_id,
      metaBadge: prov?.nombre,
      iconId: prod?.icono_id,
      categoria: prod?.categoria,
    });
  }

  for (const prov of ds.provincias) {
    const { dominante, secundarios } = getProductosPorProvincia(prov.provincia_id);
    const cadenas = dominante ? [dominante, ...secundarios].map((p) => p.nombre).join(', ') : 'Sin datos cargados';
    items.push({
      id: `prov-${prov.provincia_id}`,
      kind: 'provincia',
      title: prov.nombre,
      subtitle: `${prov.region} · ${cadenas}`,
      href: `/?provincia=${prov.provincia_id}#mapa`,
      keywords: `${prov.nombre} ${prov.region} ${prov.iso_3166_2} ${cadenas}`,
      provinciaId: prov.provincia_id,
      metaBadge: prov.region,
    });
  }

  const TIPO_ZONA_SEARCH_LABEL: Record<string, string> = {
    polo_industrial: 'Polo industrial',
    minero: 'Polo minero',
    energetico: 'Polo energético',
    agro: 'Polo agroindustrial',
    salina: 'Salina / evaporación',
    mixto: 'Polo mixto',
  };

  for (const deptItem of getMapaDepartamentosData()) {
    const { departamento, provincia, productos } = deptItem;
    const cadenas = productos.map((p) => p.nombre).join(', ');
    const zonaLabel = TIPO_ZONA_SEARCH_LABEL[departamento.tipo_zona] ?? departamento.tipo_zona.replace('_', ' ');
    items.push({
      id: `dept-${departamento.departamento_id}`,
      kind: 'departamento',
      title: `${departamento.nombre} (${provincia.nombre})`,
      subtitle: `${zonaLabel} · ${cadenas || 'Con datos verificados'}`,
      href: `/?provincia=${provincia.provincia_id}&departamento=${departamento.departamento_id}#mapa`,
      keywords: `${departamento.nombre} ${provincia.nombre} ${departamento.departamento_id} ${departamento.nota_cobertura ?? ''} ${cadenas}`,
      provinciaId: provincia.provincia_id,
      departamentoId: departamento.departamento_id,
      metaBadge: provincia.nombre,
    });
  }

  cachedSearchIndex = items;
  return cachedSearchIndex;
}

export interface ChainCardSummary {
  producto: Producto;
  jurisdicciones: string;
  plantasCount: number;
  pasosCount: number;
  reaccionGlobal: string | null;
  metricaLabel: string;
  metricaValor: string;
}

export function selectPrimaryProduccion(
  rows: readonly ProduccionRegistro[]
): ProduccionRegistro | null {
  if (rows.length === 0) return null;
  const withData = rows.filter((r) => r.medicion.estado === 'dato').sort((a, b) => b.anio - a.anio);
  const nationalData = withData.find((r) => r.provincia_id === null);
  if (nationalData) return nationalData;
  if (withData[0]) return withData[0];
  const sortedAll = [...rows].sort((a, b) => b.anio - a.anio);
  return sortedAll.find((r) => r.provincia_id === null) ?? sortedAll[0] ?? null;
}

export function formatProductionMetric(valor: number, unidad: string): string {
  const cleanUnit = unidad.trim();
  const displayUnit = cleanUnit.replace(/\bm3\b/gi, 'm³');
  const isTonnes = /^t(\b|\/|\s|$)|^tonelada/i.test(cleanUnit);
  if (isTonnes && valor >= 1_000_000) {
    return `${(valor / 1_000_000).toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} Mt`;
  }
  return `${Math.round(valor).toLocaleString('es-AR')} ${displayUnit}`;
}

export function getChainCardSummaries(): ChainCardSummary[] {
  if (cachedChainCardSummaries) return cachedChainCardSummaries;
  cachedChainCardSummaries = getProductos().map((producto) => {
    const ficha = getFichaProducto(producto.producto_id);
    const provNames = Array.from(new Set((ficha?.zonas ?? []).map((z) => z.provincia.nombre)));
    const proc = ficha?.procesos[0];

    const latestProd = selectPrimaryProduccion(ficha?.produccion ?? []);
    const latestComexUsd = ficha?.comercioExterior.find(
      (c) =>
        c.metrica === 'valor_usd' &&
        (c.saldo_comercial.estado === 'dato' ||
          c.exportacion.estado === 'dato' ||
          c.importacion.estado === 'dato')
    );

    let metricaLabel = 'Producción registrada';
    let metricaValor = 'Sin datos';

    if (latestProd && latestProd.medicion.estado === 'dato') {
      metricaLabel = `Producción (${latestProd.anio})`;
      metricaValor = formatProductionMetric(latestProd.medicion.valor, latestProd.medicion.unidad);
    } else if (latestComexUsd && latestComexUsd.saldo_comercial.estado === 'dato') {
      metricaLabel = `Saldo comercial (${latestComexUsd.anio})`;
      const s = latestComexUsd.saldo_comercial.valor;
      metricaValor = `${s >= 0 ? '+' : ''}USD ${s.toLocaleString('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} M`;
    } else if (latestComexUsd && latestComexUsd.exportacion.estado === 'dato') {
      metricaLabel = `Exportación (${latestComexUsd.anio})`;
      metricaValor = `USD ${latestComexUsd.exportacion.valor.toLocaleString('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} M`;
    } else if (latestComexUsd && latestComexUsd.importacion.estado === 'dato') {
      metricaLabel = `Importación (${latestComexUsd.anio})`;
      metricaValor = `USD ${latestComexUsd.importacion.valor.toLocaleString('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} M`;
    }

    return {
      producto,
      jurisdicciones: provNames.join(', ') || 'Argentina',
      plantasCount: ficha?.plantas.length ?? 0,
      pasosCount: proc?.pasos.length ?? 0,
      reaccionGlobal: proc?.proceso.reaccion_global ?? null,
      metricaLabel,
      metricaValor,
    };
  });
  return cachedChainCardSummaries;
}

export interface UnidadPlantaDetalle extends UnidadPlanta {
  proceso: Proceso;
  producto: Producto;
}

export interface PlantaConContexto extends Planta {
  provincia: Provincia;
  departamento: Departamento | null;
  producto: Producto;
  unidades: UnidadPlantaDetalle[];
}

export interface VinculoB2BDetalle extends VinculoB2B {
  proveedor: Empresa;
  cliente: Empresa;
  producto: Producto | null;
  plantaCliente: Planta | null;
}

export interface EmpresaConPlantas {
  empresa: Empresa;
  plantas: PlantaConContexto[];
  productos: Producto[];
  provincias: Provincia[];
  unidadesCount: number;
  mercado: EmpresaMercado | null;
  sociedadesVinculadasCount: number;
  vinculosB2BCount: number;
  empresaMatrizNombre: string | null;
}

export interface FichaEmpresaProvinciaGrupo {
  provincia: Provincia;
  plantas: PlantaConContexto[];
  productos: Producto[];
  unidadesCount: number;
}

export interface FichaEmpresa extends EmpresaConPlantas {
  complejosPorProvincia: FichaEmpresaProvinciaGrupo[];
  procesosUnicos: Proceso[];
  fuentesCitadas: Fuente[];
  empresaMatriz: Empresa | null;
  sociedadesVinculadas: Empresa[];
  vinculosComoProveedor: VinculoB2BDetalle[];
  vinculosComoCliente: VinculoB2BDetalle[];
}

export function getVinculosB2B(): VinculoB2B[] {
  return loadDataset().vinculos_b2b;
}

export function getUnidadesPorPlanta(plantaId: string): UnidadPlanta[] {
  return loadIndexes().unidadesByPlanta.get(plantaId) ?? [];
}

function hydrateVinculoB2B(v: VinculoB2B, idx: DatasetIndexes): VinculoB2BDetalle | null {
  const proveedor = idx.empresaById.get(v.proveedor_empresa_id);
  const cliente = idx.empresaById.get(v.cliente_empresa_id);
  if (!proveedor || !cliente) return null;
  return {
    ...v,
    proveedor,
    cliente,
    producto: v.producto_id ? (idx.productoById.get(v.producto_id) ?? null) : null,
    plantaCliente: v.planta_cliente_id ? (idx.plantaById.get(v.planta_cliente_id) ?? null) : null,
  };
}

export function getEmpresasConPlantas(): EmpresaConPlantas[] {
  if (cachedEmpresasConPlantas) return cachedEmpresasConPlantas;
  const ds = loadDataset();
  const idx = loadIndexes();
  const mercadoMap = getMercadoByEmpresaMap();

  cachedEmpresasConPlantas = [...ds.empresas]
    .sort((a, b) => a.razon_social.localeCompare(b.razon_social, 'es'))
    .map((empresa) => {
      const plantas = (idx.plantasByEmpresa.get(empresa.empresa_id) ?? []).flatMap((pl) => {
        const provincia = idx.provinciaById.get(pl.provincia_id);
        const producto = idx.productoById.get(pl.producto_id);
        if (!provincia || !producto) return [];
        const departamento = pl.departamento_id ? (idx.departamentoById.get(pl.departamento_id) ?? null) : null;
        const unidades: UnidadPlantaDetalle[] = (idx.unidadesByPlanta.get(pl.planta_id) ?? []).flatMap((u) => {
          const proceso = idx.procesoById.get(u.proceso_id);
          const uProd = idx.productoById.get(u.producto_id);
          return proceso && uProd ? [{ ...u, proceso, producto: uProd }] : [];
        });
        return [{ ...pl, provincia, departamento, producto, unidades }];
      });

      const prodSeen = new Set<string>();
      const productos: Producto[] = [];
      const provSeen = new Set<string>();
      const provincias: Provincia[] = [];
      let unidadesCount = 0;

      for (const pl of plantas) {
        unidadesCount += pl.unidades.length;
        if (!prodSeen.has(pl.producto.producto_id)) {
          prodSeen.add(pl.producto.producto_id);
          productos.push(pl.producto);
        }
        for (const u of pl.unidades) {
          if (!prodSeen.has(u.producto.producto_id)) {
            prodSeen.add(u.producto.producto_id);
            productos.push(u.producto);
          }
        }
        if (!provSeen.has(pl.provincia.provincia_id)) {
          provSeen.add(pl.provincia.provincia_id);
          provincias.push(pl.provincia);
        }
      }

      const sociedadesCount = (idx.filialesByMatriz.get(empresa.empresa_id) ?? []).length;
      const vinculosCount =
        (idx.vinculosPorProveedor.get(empresa.empresa_id) ?? []).length +
        (idx.vinculosPorCliente.get(empresa.empresa_id) ?? []).length;
      const matriz = empresa.empresa_matriz_id
        ? (idx.empresaById.get(empresa.empresa_matriz_id) ?? null)
        : null;

      return {
        empresa,
        plantas,
        productos,
        provincias,
        unidadesCount,
        mercado: mercadoMap.get(empresa.empresa_id) ?? null,
        sociedadesVinculadasCount: sociedadesCount,
        vinculosB2BCount: vinculosCount,
        empresaMatrizNombre: matriz?.razon_social ?? null,
      };
    });
  return cachedEmpresasConPlantas;
}

export function getFichaEmpresa(empresaId: string): FichaEmpresa | undefined {
  if (!cachedFichasEmpresa) cachedFichasEmpresa = new Map();
  const cached = cachedFichasEmpresa.get(empresaId);
  if (cached) return cached;

  const base = getEmpresasConPlantas().find((e) => e.empresa.empresa_id === empresaId);
  if (!base) return undefined;

  const idx = loadIndexes();
  const empresaMatriz = base.empresa.empresa_matriz_id
    ? (idx.empresaById.get(base.empresa.empresa_matriz_id) ?? null)
    : null;
  const sociedadesVinculadas = idx.filialesByMatriz.get(empresaId) ?? [];

  // Si es un grupo/holding sin plantas directas asignadas, consolida las plantas de sus filiales en la ficha nacional
  // manteniendo intacta la atribución jurídica por localidad (plantasByEmpresa) en el mapa 3D.
  const plantasEfectivas =
    base.plantas.length === 0 &&
      base.empresa.rol_societario === 'holding' &&
      sociedadesVinculadas.length > 0
      ? getEmpresasConPlantas()
        .filter((item) => item.empresa.empresa_matriz_id === empresaId)
        .flatMap((item) => item.plantas)
      : base.plantas;

  const prodSeen = new Set<string>();
  const productosEfectivos: Producto[] = [];
  const provSeen = new Set<string>();
  const provinciasEfectivas: Provincia[] = [];
  let unidadesEfectivasCount = 0;

  const byProv = new Map<string, FichaEmpresaProvinciaGrupo>();
  const procSeen = new Set<string>();
  const procesosUnicos: Proceso[] = [];
  const citedIds = new Set<string>([base.empresa.procedencia.fuente_id]);
  const bcraCuitFuenteId = `bcra-cuit-${empresaId}`;
  if (idx.fuenteById.has(bcraCuitFuenteId)) {
    citedIds.add(bcraCuitFuenteId);
  }

  for (const pl of plantasEfectivas) {
    citedIds.add(pl.procedencia.fuente_id);
    if (pl.capacidad?.procedencia?.fuente_id) {
      citedIds.add(pl.capacidad.procedencia.fuente_id);
    }
    if (!prodSeen.has(pl.producto.producto_id)) {
      prodSeen.add(pl.producto.producto_id);
      productosEfectivos.push(pl.producto);
    }
    if (!provSeen.has(pl.provincia.provincia_id)) {
      provSeen.add(pl.provincia.provincia_id);
      provinciasEfectivas.push(pl.provincia);
    }
    unidadesEfectivasCount += pl.unidades.length;

    let grp = byProv.get(pl.provincia.provincia_id);
    if (!grp) {
      grp = {
        provincia: pl.provincia,
        plantas: [],
        productos: [],
        unidadesCount: 0,
      };
      byProv.set(pl.provincia.provincia_id, grp);
    }
    grp.plantas.push(pl);
    grp.unidadesCount += pl.unidades.length;
    if (!grp.productos.some((p) => p.producto_id === pl.producto.producto_id)) {
      grp.productos.push(pl.producto);
    }

    for (const u of pl.unidades) {
      citedIds.add(u.procedencia.fuente_id);
      if (!prodSeen.has(u.producto.producto_id)) {
        prodSeen.add(u.producto.producto_id);
        productosEfectivos.push(u.producto);
      }
      if (!procSeen.has(u.proceso.proceso_id)) {
        procSeen.add(u.proceso.proceso_id);
        procesosUnicos.push(u.proceso);
      }
      if (!grp.productos.some((p) => p.producto_id === u.producto.producto_id)) {
        grp.productos.push(u.producto);
      }
    }
  }

  for (const filial of sociedadesVinculadas) {
    citedIds.add(filial.procedencia.fuente_id);
    const fBcra = `bcra-cuit-${filial.empresa_id}`;
    if (idx.fuenteById.has(fBcra)) citedIds.add(fBcra);
  }

  const complejosPorProvincia = [...byProv.values()].sort((a, b) =>
    a.provincia.nombre.localeCompare(b.provincia.nombre, 'es')
  );

  const vinculosComoProveedor = (idx.vinculosPorProveedor.get(empresaId) ?? [])
    .map((v) => hydrateVinculoB2B(v, idx))
    .filter((v): v is VinculoB2BDetalle => Boolean(v));
  const vinculosComoCliente = (idx.vinculosPorCliente.get(empresaId) ?? [])
    .map((v) => hydrateVinculoB2B(v, idx))
    .filter((v): v is VinculoB2BDetalle => Boolean(v));

  for (const v of vinculosComoProveedor) citedIds.add(v.procedencia.fuente_id);
  for (const v of vinculosComoCliente) citedIds.add(v.procedencia.fuente_id);

  const fuentesCitadas = [...citedIds]
    .map((id) => idx.fuenteById.get(id))
    .filter((f): f is Fuente => Boolean(f));

  const ficha: FichaEmpresa = {
    ...base,
    plantas: plantasEfectivas,
    productos: productosEfectivos,
    provincias: provinciasEfectivas,
    unidadesCount: unidadesEfectivasCount,
    complejosPorProvincia,
    procesosUnicos,
    fuentesCitadas,
    empresaMatriz,
    sociedadesVinculadas,
    vinculosComoProveedor,
    vinculosComoCliente,
  };
  cachedFichasEmpresa.set(empresaId, ficha);
  return ficha;
}

export interface ProvinciaCoberturaItem {
  provincia: Provincia;
  cadenas: Producto[];
  departamentosConfiables: Departamento[];
  plantasCount: number;
  ultimoAnioDato: number | null;
}

export interface RegionCoberturaResumen {
  region: Provincia['region'];
  total: number;
  conDatos: number;
  sinDatos: number;
  porcentaje: number;
  provinciasConDatos: string[];
}

export interface CoberturaDetallada {
  resumen: ResumenCobertura;
  totales: {
    totalProvincias: number;
    provinciasConDatos: number;
    provinciasSinDatos: number;
    departamentosConDatos: number;
    cadenasVerificadas: number;
    empresasVerificadas: number;
    plantasGeorreferenciadas: number;
    plantasSinCapacidadPublica: number;
    fuentesVerificadas: number;
    seriesProduccionSinDatos: number;
    seriesComexParciales: number;
  };
  porRegion: RegionCoberturaResumen[];
  provincias: ProvinciaCoberturaItem[];
}

const REGION_ORDER: Provincia['region'][] = [
  'NOA',
  'NEA',
  'Centro',
  'Pampeana',
  'Cuyo',
  'Patagonia',
];

export function getCoberturaDetallada(): CoberturaDetallada {
  if (cachedCoberturaDetallada) return cachedCoberturaDetallada;
  const ds = loadDataset();
  const idx = loadIndexes();
  const resumen = getResumenCobertura();

  const provincias: ProvinciaCoberturaItem[] = [...ds.provincias]
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    .map((provincia) => {
      const { dominante, secundarios, relaciones } = getProductosPorProvincia(provincia.provincia_id);
      const cadenas = dominante ? [dominante, ...secundarios] : [];
      const departamentosConfiables = idx.deptosConfiablesByProvincia.get(provincia.provincia_id) ?? [];
      const plantasProv = idx.plantasByProvincia.get(provincia.provincia_id) ?? [];
      const anios = [
        ...relaciones.map((r) => r.procedencia.anio),
        ...plantasProv.map((pl) => pl.procedencia.anio),
      ];
      const ultimoAnioDato = anios.length > 0 ? Math.max(...anios) : null;

      return {
        provincia,
        cadenas,
        departamentosConfiables,
        plantasCount: plantasProv.length,
        ultimoAnioDato,
      };
    });

  const porRegion: RegionCoberturaResumen[] = REGION_ORDER.map((region) => {
    const items = provincias.filter((p) => p.provincia.region === region);
    const conDatosItems = items.filter((p) => p.provincia.cobertura_datos !== 'sin_datos');
    const total = items.length;
    const conDatos = conDatosItems.length;
    return {
      region,
      total,
      conDatos,
      sinDatos: total - conDatos,
      porcentaje: total > 0 ? Math.round((conDatos / total) * 100) : 0,
      provinciasConDatos: conDatosItems.map((p) => p.provincia.nombre),
    };
  });

  const provinciasConDatos = provincias.filter(
    (p) => p.provincia.cobertura_datos !== 'sin_datos'
  ).length;
  const plantasSinCapacidadPublica = ds.plantas.filter(
    (pl) => pl.capacidad.estado === 'sin_datos'
  ).length;
  const seriesProduccionSinDatos = ds.produccion.filter(
    (r) => r.medicion.estado === 'sin_datos'
  ).length;
  const seriesComexParciales = ds.comercio_exterior.filter(
    (c) =>
      c.exportacion.estado === 'sin_datos' ||
      c.importacion.estado === 'sin_datos' ||
      c.saldo_comercial.estado === 'sin_datos'
  ).length;

  cachedCoberturaDetallada = {
    resumen,
    totales: {
      totalProvincias: ds.provincias.length,
      provinciasConDatos,
      provinciasSinDatos: ds.provincias.length - provinciasConDatos,
      departamentosConDatos: resumen.departamentosConDatos,
      cadenasVerificadas: ds.productos.filter((p) => p.estado_mvp === 'validado').length,
      empresasVerificadas: ds.empresas.length,
      plantasGeorreferenciadas: ds.plantas.length,
      plantasSinCapacidadPublica,
      fuentesVerificadas: ds.fuentes.length,
      seriesProduccionSinDatos,
      seriesComexParciales,
    },
    porRegion,
    provincias,
  };
  return cachedCoberturaDetallada;
}

/* ============================================================================
   ETAPA 9: COMPARADOR DE PRODUCTOS / PROVINCIAS Y CADENA DE VALOR TRANSVERSAL
   ============================================================================ */

export interface ComparadorEmpresaResumen {
  empresa_id: string;
  razon_social: string;
  tipo_capital: Empresa['tipo_capital'];
  mercado: EmpresaMercado | null;
}

export interface ComparadorProductoItem {
  producto: Producto;
  proceso: {
    proceso_id: string;
    nombre: string;
    ruta_tecnologica: string;
    reaccion_global: string | null;
    energia_especifica: Proceso['energia_especifica'];
    pasosCount: number;
    fuente: string;
    anio: number;
  } | null;
  ultimoProduccion: ProduccionRegistro | null;
  ultimoComexUsd: ComercioExteriorRegistro | null;
  provincias: Array<{ provincia_id: string; nombre: string; region: Provincia['region'] }>;
  departamentos: Array<{
    departamento_id: string;
    provincia_id: string;
    nombre: string;
    provinciaNombre: string;
  }>;
  plantasCount: number;
  plantasConCapacidad: number;
  plantasDetalle: Array<{
    planta_id: string;
    nombre: string;
    localidad: string;
    provinciaNombre: string;
    empresaNombre: string;
    capacidad: Planta['capacidad'];
  }>;
  empresas: ComparadorEmpresaResumen[];
}

export function getComparadorProductosData(): ComparadorProductoItem[] {
  if (cachedComparadorProductos) return cachedComparadorProductos;
  const ds = loadDataset();
  const idx = loadIndexes();
  const mercadoMap = getMercadoByEmpresaMap();

  cachedComparadorProductos = ds.productos.map((producto) => {
    const ficha = getFichaProducto(producto.producto_id)!;
    const procCompleto = ficha.procesos[0] ?? null;

    // Prioriza serie nacional (provincia_id === null) con dato verificado más reciente
    const ultimoProduccion = selectPrimaryProduccion(ficha.produccion);

    const comexUsdList = ficha.comercioExterior.filter((c) => c.metrica === 'valor_usd');
    const ultimoComexUsd =
      comexUsdList.find(
        (c) =>
          c.saldo_comercial.estado === 'dato' ||
          c.exportacion.estado === 'dato' ||
          c.importacion.estado === 'dato'
      ) ??
      comexUsdList[0] ??
      null;

    const provSeen = new Set<string>();
    const provincias: ComparadorProductoItem['provincias'] = [];
    for (const z of ficha.zonas) {
      if (provSeen.has(z.provincia.provincia_id)) continue;
      provSeen.add(z.provincia.provincia_id);
      provincias.push({
        provincia_id: z.provincia.provincia_id,
        nombre: z.provincia.nombre,
        region: z.provincia.region,
      });
    }

    const deptSeen = new Set<string>();
    const departamentos: ComparadorProductoItem['departamentos'] = [];
    for (const pl of ficha.plantas) {
      if (!pl.departamento_id || deptSeen.has(pl.departamento_id)) continue;
      const d = idx.departamentoById.get(pl.departamento_id);
      if (!d || !d.tiene_datos_confiables) continue;
      deptSeen.add(d.departamento_id);
      departamentos.push({
        departamento_id: d.departamento_id,
        provincia_id: d.provincia_id,
        nombre: d.nombre,
        provinciaNombre: idx.provinciaById.get(d.provincia_id)?.nombre ?? d.provincia_id,
      });
    }

    const empSeen = new Set<string>();
    const empresas: ComparadorEmpresaResumen[] = [];
    for (const pl of ficha.plantas) {
      if (!pl.empresa || empSeen.has(pl.empresa.empresa_id)) continue;
      empSeen.add(pl.empresa.empresa_id);
      empresas.push({
        empresa_id: pl.empresa.empresa_id,
        razon_social: pl.empresa.razon_social,
        tipo_capital: pl.empresa.tipo_capital,
        mercado: mercadoMap.get(pl.empresa.empresa_id) ?? null,
      });
    }

    const plantasDetalle = ficha.plantas.map((pl) => ({
      planta_id: pl.planta_id,
      nombre: pl.nombre,
      localidad: pl.localidad,
      provinciaNombre: pl.provincia?.nombre ?? pl.provincia_id,
      empresaNombre: pl.empresa?.razon_social ?? pl.empresa_id,
      capacidad: pl.capacidad,
    }));

    return {
      producto,
      proceso: procCompleto
        ? {
          proceso_id: procCompleto.proceso.proceso_id,
          nombre: procCompleto.proceso.nombre,
          ruta_tecnologica: procCompleto.proceso.ruta_tecnologica,
          reaccion_global: procCompleto.proceso.reaccion_global,
          energia_especifica: procCompleto.proceso.energia_especifica,
          pasosCount: procCompleto.pasos.length,
          fuente: procCompleto.proceso.procedencia.fuente,
          anio: procCompleto.proceso.procedencia.anio,
        }
        : null,
      ultimoProduccion,
      ultimoComexUsd,
      provincias,
      departamentos,
      plantasCount: ficha.plantas.length,
      plantasConCapacidad: ficha.plantas.filter((p) => p.capacidad.estado === 'dato').length,
      plantasDetalle,
      empresas,
    };
  });
  return cachedComparadorProductos;
}

export interface ComparadorProvinciaItem {
  provincia: Provincia;
  dominante: Producto | null;
  secundarios: Producto[];
  departamentosConfiables: Departamento[];
  plantas: Array<{
    planta_id: string;
    nombre: string;
    localidad: string;
    producto_id: string;
    productoNombre: string;
    empresaNombre: string;
    capacidad: Planta['capacidad'];
  }>;
  empresas: ComparadorEmpresaResumen[];
  ultimoAnioDato: number | null;
  fuentesCount: number;
}

export function getComparadorProvinciasData(): ComparadorProvinciaItem[] {
  if (cachedComparadorProvincias) return cachedComparadorProvincias;
  const ds = loadDataset();
  const idx = loadIndexes();
  const mercadoMap = getMercadoByEmpresaMap();

  cachedComparadorProvincias = [...ds.provincias]
    .sort((a, b) => {
      const aHas = a.cobertura_datos !== 'sin_datos' ? 0 : 1;
      const bHas = b.cobertura_datos !== 'sin_datos' ? 0 : 1;
      if (aHas !== bHas) return aHas - bHas;
      return a.nombre.localeCompare(b.nombre, 'es');
    })
    .map((provincia) => {
      const { dominante, secundarios, relaciones } = getProductosPorProvincia(
        provincia.provincia_id
      );
      const departamentosConfiables = idx.deptosConfiablesByProvincia.get(provincia.provincia_id) ?? [];
      const rawPlantas = idx.plantasByProvincia.get(provincia.provincia_id) ?? [];

      const empSeen = new Set<string>();
      const empresas: ComparadorEmpresaResumen[] = [];
      const fuenteIds = new Set<string>(relaciones.map((r) => r.procedencia.fuente_id));
      const anios: number[] = relaciones.map((r) => r.procedencia.anio);

      const plantas = rawPlantas.map((pl) => {
        fuenteIds.add(pl.procedencia.fuente_id);
        anios.push(pl.procedencia.anio);
        const emp = idx.empresaById.get(pl.empresa_id);
        if (emp && !empSeen.has(emp.empresa_id)) {
          empSeen.add(emp.empresa_id);
          empresas.push({
            empresa_id: emp.empresa_id,
            razon_social: emp.razon_social,
            tipo_capital: emp.tipo_capital,
            mercado: mercadoMap.get(emp.empresa_id) ?? null,
          });
        }
        return {
          planta_id: pl.planta_id,
          nombre: pl.nombre,
          localidad: pl.localidad,
          producto_id: pl.producto_id,
          productoNombre: idx.productoById.get(pl.producto_id)?.nombre ?? pl.producto_id,
          empresaNombre: emp?.razon_social ?? pl.empresa_id,
          capacidad: pl.capacidad,
        };
      });

      return {
        provincia,
        dominante,
        secundarios,
        departamentosConfiables,
        plantas,
        empresas,
        ultimoAnioDato: anios.length > 0 ? Math.max(...anios) : null,
        fuentesCount: fuenteIds.size,
      };
    });
  return cachedComparadorProvincias;
}

export interface CadenaValorLink {
  id: string;
  desdeProductoId: string | null;
  desdeEtiqueta: string;
  haciaProductoId: string;
  flujoQuimico: string;
  nodoTerritorial: string;
  tipo: 'insumo_primario' | 'encadenamiento_aguas_abajo';
}

export interface TroncoCadenaValor {
  troncoId: string;
  titulo: string;
  regionClave: string;
  insumoBase: string;
  formulaInsumo: string;
  acento: 'cobalt' | 'emerald' | 'ochre' | 'red';
  resumen: string;
  productoIds: string[];
  vinculos: CadenaValorLink[];
}

export interface CadenaValorTransversalData {
  troncos: TroncoCadenaValor[];
  productos: ComparadorProductoItem[];
}

export function getCadenaValorTransversalData(): CadenaValorTransversalData {
  if (cachedCadenaValor) return cachedCadenaValor;
  const productos = getComparadorProductosData();
  const validIds = new Set(productos.map((p) => p.producto.producto_id));

  const troncos: TroncoCadenaValor[] = [
    {
      troncoId: 'gas-bahia-blanca',
      titulo: 'Tronco Gas Natural e Hidrocarburos',
      regionClave: 'Neuquén, Buenos Aires (Bahía Blanca / Campana / Ensenada), Santa Fe y Mendoza',
      insumoBase: 'Gas natural de cuenca y crudo liviano',
      formulaInsumo: 'CH4 + C2H6 + C3H8',
      acento: 'cobalt',
      resumen:
        'Desde la separación criogénica de gas natural en Cuenca Neuquina y Tierra del Fuego se ramifican los grandes complejos petroquímicos y de fertilizantes: el metano sintetiza amoníaco/urea y metanol; el etano y propileno alimentan polietilenos, PVC y polipropileno, complementados por la química base de ácido sulfúrico y fosfatados.',
      productoIds: [
        'glp-gas-natural',
        'generacion-termoelectrica',
        'urea',
        'petroquimica',
        'metanol',
        'polipropileno',
        'acido-sulfurico-fosfatados',
        'pinturas-recubrimientos',
      ].filter((id) => validIds.has(id)),
      vinculos: [
        {
          id: 'gas-a-glp',
          desdeProductoId: null,
          desdeEtiqueta: 'Gas natural rico de boca de pozo',
          haciaProductoId: 'glp-gas-natural',
          flujoQuimico: 'Acondicionamiento y turboexpansión criogénica -> metano, etano, propano y butano',
          nodoTerritorial: 'Loma La Lata / Añelo (Neuquén) y Río Grande (Tierra del Fuego)',
          tipo: 'insumo_primario',
        },
        {
          id: 'gas-a-urea',
          desdeProductoId: 'glp-gas-natural',
          desdeEtiqueta: 'Fracción metano (CH4) + aire + vapor',
          haciaProductoId: 'urea',
          flujoQuimico: 'Reformado catalítico + Haber-Bosch -> NH3 + CO2 -> CO(NH2)2 granulada',
          nodoTerritorial: 'Ingeniero White, Bahía Blanca (Buenos Aires)',
          tipo: 'encadenamiento_aguas_abajo',
        },
        {
          id: 'azufre-a-sulfurico-ssp',
          desdeProductoId: null,
          desdeEtiqueta: 'Azufre elemental (S8) + aire + roca fosfórica',
          haciaProductoId: 'acido-sulfurico-fosfatados',
          flujoQuimico: 'Doble contacto DCDA (V2O5) -> H2SO4 98% y acidulación a superfosfato simple (SSP)',
          nodoTerritorial: 'Ramallo (Buenos Aires) y Río Tercero (Córdoba)',
          tipo: 'insumo_primario',
        },
        {
          id: 'gas-a-petroquimica',
          desdeProductoId: 'glp-gas-natural',
          desdeEtiqueta: 'Etano (C2H6) separado + nafta virgen',
          haciaProductoId: 'petroquimica',
          flujoQuimico: 'Steam cracking (800-850 °C) y refinación -> etileno, polietilenos, PVC y BTX',
          nodoTerritorial: 'Bahía Blanca, Ensenada y Campana (Buenos Aires)',
          tipo: 'encadenamiento_aguas_abajo',
        },
        {
          id: 'gas-a-metanol',
          desdeProductoId: 'glp-gas-natural',
          desdeEtiqueta: 'Gas natural (CH4) -> gas de síntesis (CO + H2)',
          haciaProductoId: 'metanol',
          flujoQuimico: 'Reformado con vapor + síntesis catalítica Cu/ZnO -> CH3OH (insumo para biodiésel y resinas)',
          nodoTerritorial: 'Puerto General San Martín (Santa Fe) y Plaza Huincul (Neuquén)',
          tipo: 'encadenamiento_aguas_abajo',
        },
        {
          id: 'propileno-a-pp',
          desdeProductoId: 'petroquimica',
          desdeEtiqueta: 'Propileno de refinería (C3H6)',
          haciaProductoId: 'polipropileno',
          flujoQuimico: 'Polimerización catalítica Ziegler-Natta en fase gas -> pellets de polipropileno',
          nodoTerritorial: 'Luján de Cuyo (Mendoza) y Ensenada (Buenos Aires)',
          tipo: 'encadenamiento_aguas_abajo',
        },
        {
          id: 'gas-a-termoelectrica',
          desdeProductoId: 'glp-gas-natural',
          desdeEtiqueta: 'Gas natural de gasoducto troncal (96% matriz térmica AR)',
          haciaProductoId: 'generacion-termoelectrica',
          flujoQuimico: 'Combustión Dry Low NOx (Brayton) + caldera HRSG + turbina de vapor (Rankine) -> electricidad SADI',
          nodoTerritorial: 'Puerto Nuevo (Comuna 2) y Costanera Sur (Comuna 4), CABA',
          tipo: 'encadenamiento_aguas_abajo',
        },
        {
          id: 'petroquimica-a-pinturas',
          desdeProductoId: 'petroquimica',
          desdeEtiqueta: 'Solventes aromáticos/alifáticos, estireno y resinas acrílicas/alquídicas + TiO2 (HS 3206.11)',
          haciaProductoId: 'pinturas-recubrimientos',
          flujoQuimico: 'Dispersión de alto cizallamiento Cowles (20-25 m/s) y completado let-down -> látex (HS 3209) y esmaltes (HS 3208)',
          nodoTerritorial: 'Ezeiza, Garín, Ciudadela, Pilar (BA), Villa Mercedes / San Luis (SL) y Villa Nueva (CBA)',
          tipo: 'encadenamiento_aguas_abajo',
        },
      ],
    },
    {
      troncoId: 'oleaginoso-up-river',
      titulo: 'Tronco Proteína Cárnica, Oleaginoso y Lipídico · Corredor Paraná',
      regionClave: 'Santa Fe (Rosario, San Lorenzo, San Jorge y Recreo), Entre Ríos (Uruguay, Colón y Diamante) y Buenos Aires',
      insumoBase: 'Hacienda bovina/aviar, poroto de soja, frío NH3, hexano y metanol',
      formulaInsumo: 'Proteínas · Triglicéridos C3H5(OOCR)3 + CH3OH',
      acento: 'ochre',
      resumen:
        'Encadenamiento vertical de proteínas y lípidos sobre el corredor del Paraná y la Pampa Húmeda: los frigoríficos bovinos y aviares producen cortes refrigerados/congelados y derivan subproductos al rendering seco; el sebo industrial y el aceite crudo de soja convergen hacia la oleoquímica y el biodiésel FAME.',
      productoIds: ['frigorificos-carnes', 'soja', 'rendering-sebo-oleoquimica', 'biodiesel'].filter((id) => validIds.has(id)),
      vinculos: [
        {
          id: 'hacienda-a-frigorificos',
          desdeProductoId: null,
          desdeEtiqueta: 'Hacienda bovina, aves de granjas integradas y porcinos + frío NH3',
          haciaProductoId: 'frigorificos-carnes',
          flujoQuimico: 'Faena Ciclo I-II, cámaras NH3 (<= 7 °C / -35 °C) y chacinados -> cortes exportables (HS 0201/0202/0207) y biogás',
          nodoTerritorial: 'Villa Gobernador Gálvez, San Jorge (SF), La Plata, Tigre (BA) y Concepción del Uruguay / San José (ER)',
          tipo: 'insumo_primario',
        },
        {
          id: 'poroto-a-soja',
          desdeProductoId: null,
          desdeEtiqueta: 'Poroto de soja + hexano (reciclo cerrado)',
          haciaProductoId: 'soja',
          flujoQuimico: 'Molienda y extracción continua -> harina proteica + aceite crudo',
          nodoTerritorial: 'Timbúes y San Lorenzo (Santa Fe)',
          tipo: 'insumo_primario',
        },
        {
          id: 'subproductos-a-rendering',
          desdeProductoId: 'frigorificos-carnes',
          desdeEtiqueta: 'Huesos, grasas, vísceras y subproductos cárnicos/avícolas de frigoríficos',
          haciaProductoId: 'rendering-sebo-oleoquimica',
          flujoQuimico: 'Dry rendering (115-133 °C), prensado y centrifugación -> sebo industrial (HS 1502.10) + harinas proteicas (HS 2301.10)',
          nodoTerritorial: 'Recreo (Santa Fe), Diamante (Entre Ríos), Puerto Tirol (Chaco) y Necochea (Buenos Aires)',
          tipo: 'encadenamiento_aguas_abajo',
        },
        {
          id: 'soja-a-biodiesel',
          desdeProductoId: 'soja',
          desdeEtiqueta: 'Aceite crudo de soja + metanol (CH3OH)',
          haciaProductoId: 'biodiesel',
          flujoQuimico: 'Transesterificación alcalina -> biodiésel FAME (B100) + glicerina refinada',
          nodoTerritorial: 'San Lorenzo y Gran Rosario (Santa Fe)',
          tipo: 'encadenamiento_aguas_abajo',
        },
        {
          id: 'rendering-a-biodiesel',
          desdeProductoId: 'rendering-sebo-oleoquimica',
          desdeEtiqueta: 'Sebo industrial clarificado C3H5(OOCR)3 + metanol (CH3OH)',
          haciaProductoId: 'biodiesel',
          flujoQuimico: 'Esterificación ácida + transesterificación -> biodiésel 2G (FAME) y ácidos grasos oleoquímicos',
          nodoTerritorial: 'Corredor Paraná (Santa Fe, Entre Ríos y Buenos Aires)',
          tipo: 'encadenamiento_aguas_abajo',
        },
      ],
    },
    {
      troncoId: 'electrometalurgia-patagonia',
      titulo: 'Tronco Metalúrgico y Siderúrgico',
      regionClave: 'Chubut (Puerto Madryn), Buenos Aires (Ramallo / San Nicolás), Mendoza, San Juan y Santa Fe',
      insumoBase: 'Alúmina, mineral de hierro, cuarzo SiO2, cal CaO y energía eléctrica',
      formulaInsumo: 'Al2O3 · FeSi · CaC2 · Fe2O3 · Zn',
      acento: 'cobalt',
      resumen:
        'Complejos metalúrgicos pesados y hornos eléctricos de arco: reducción electrolítica Hall-Héroult para aluminio en Patagonia, electrometalurgia de ferrosilicio y carburo de calcio en Cuyo, y siderurgia integrada del Paraná que alimenta el galvanizado en caliente.',
      productoIds: [
        'aluminio',
        'ferroaleaciones-carburo-calcio',
        'siderurgia-acero',
        'galvanizado-caliente',
      ].filter((id) => validIds.has(id)),
      vinculos: [
        {
          id: 'alumina-a-aluminio',
          desdeProductoId: null,
          desdeEtiqueta: 'Alúmina calcinada (Al2O3) + energía hidroeléctrica y eólica',
          haciaProductoId: 'aluminio',
          flujoQuimico: 'Reducción electrolítica a 960 °C (14,2 MWh/t Al) -> lingotes y barrotes de Al',
          nodoTerritorial: 'Puerto Madryn (Chubut)',
          tipo: 'insumo_primario',
        },
        {
          id: 'cuarzo-cal-a-ferroaleaciones',
          desdeProductoId: null,
          desdeEtiqueta: 'Cuarzo de alta pureza (SiO2), cal viva (CaO), coque y energía eléctrica (50 MVA)',
          haciaProductoId: 'ferroaleaciones-carburo-calcio',
          flujoQuimico: 'Reducción carbotérmica en hornos de arco sumergido (1.800-2.200 °C) -> FeSi 75% y CaC2',
          nodoTerritorial: 'Chimbas (San Juan) y Luján de Cuyo (Mendoza)',
          tipo: 'insumo_primario',
        },
        {
          id: 'ferroaleaciones-a-acero',
          desdeProductoId: 'ferroaleaciones-carburo-calcio',
          desdeEtiqueta: 'Ferrosilicio (FeSi 75%), sílico-calcio y alambre cored wire',
          haciaProductoId: 'siderurgia-acero',
          flujoQuimico: 'Desoxidación, desulfuración e inoculación metalúrgica en acería BOF y cuchara',
          nodoTerritorial: 'Cuyo hacia polos siderúrgicos de Ramallo / San Nicolás (Buenos Aires)',
          tipo: 'encadenamiento_aguas_abajo',
        },
        {
          id: 'hierro-a-acero',
          desdeProductoId: null,
          desdeEtiqueta: 'Mineral de hierro + carbón coquizable / gas natural',
          haciaProductoId: 'siderurgia-acero',
          flujoQuimico: 'Alto horno + acería BOF / laminación en caliente y frío -> bobinas y chapas',
          nodoTerritorial: 'Ramallo / San Nicolás (Buenos Aires)',
          tipo: 'insumo_primario',
        },
        {
          id: 'acero-a-galvanizado',
          desdeProductoId: 'siderurgia-acero',
          desdeEtiqueta: 'Piezas y bobinas de acero + baño de zinc fundido (450 °C)',
          haciaProductoId: 'galvanizado-caliente',
          flujoQuimico: 'Decapado ácido + inmersión en Zn fundido -> aleación protectora Fe-Zn anticorrosión',
          nodoTerritorial: 'Rosario (Santa Fe) y Buenos Aires',
          tipo: 'encadenamiento_aguas_abajo',
        },
      ],
    },
    {
      troncoId: 'puna-litio',
      titulo: 'Tronco Salares, Álcalis, Litio y Vidrio',
      regionClave: 'Río Negro, La Pampa, Jujuy, Catamarca, Salta, Córdoba, Buenos Aires y Mendoza',
      insumoBase: 'Salmuera de salar, ulexita/tincal, cloruro de sodio, caliza y arena silícea',
      formulaInsumo: 'NaCl -> Na2CO3 / Cl2-NaOH-PAC -> Li2CO3 · H3BO3 / Vidrio',
      acento: 'emerald',
      resumen:
        'Cruce químico clave entre regiones: la sal industrial alimenta tanto la soda Solvay (insumo del litio de la Puna y hornos de vidrio Float/envases) como la electrólisis cloro-soda, HCl, PAC y H2O2 de Río Tercero, mientras los salares de Salta y Jujuy proveen tincal y ulexita para bórax y ácido bórico.',
      productoIds: [
        'sal-industrial',
        'soda-solvay',
        'quimica-rio-tercero',
        'litio',
        'boratos-acido-borico',
        'vidrio-industrial',
        'malteria-cerveceria',
        'ciclo-nuclear-quimico',
      ].filter((id) => validIds.has(id)),
      vinculos: [
        {
          id: 'salina-a-sal',
          desdeProductoId: null,
          desdeEtiqueta: 'Cosecha evaporítica de salinas continentales',
          haciaProductoId: 'sal-industrial',
          flujoQuimico: 'Lavado, centrifugado y clasificación -> NaCl grado químico industrial',
          nodoTerritorial: 'Macachín (La Pampa) y Salinas Grandes',
          tipo: 'insumo_primario',
        },
        {
          id: 'sal-a-soda',
          desdeProductoId: 'sal-industrial',
          desdeEtiqueta: 'Salmuera saturada (NaCl) + caliza (CaCO3) + NH3 en ciclo',
          haciaProductoId: 'soda-solvay',
          flujoQuimico: 'Proceso Solvay (carbonatación y calcinación) -> Na2CO3 denso y liviano',
          nodoTerritorial: 'San Antonio Oeste (Río Negro)',
          tipo: 'encadenamiento_aguas_abajo',
        },
        {
          id: 'sal-a-quimica-riotercero',
          desdeProductoId: 'sal-industrial',
          desdeEtiqueta: 'Salmuera purificada (NaCl) + hidróxido de aluminio + H2/O2 (ciclo EAQ)',
          haciaProductoId: 'quimica-rio-tercero',
          flujoQuimico: 'Electrólisis cloro-soda -> HCl + PAC coagulante en PR3; ciclo antraquinona -> H2O2 en Atanor',
          nodoTerritorial: 'Polo Químico de Río Tercero (Tercero Arriba, Córdoba)',
          tipo: 'encadenamiento_aguas_abajo',
        },
        {
          id: 'soda-a-litio',
          desdeProductoId: 'soda-solvay',
          desdeEtiqueta: 'Salmuera concentrada (LiCl) + soda Solvay (Na2CO3)',
          haciaProductoId: 'litio',
          flujoQuimico: 'Evaporación solar o DLE + carbonatación -> Li2CO3 grado batería (>99,5%)',
          nodoTerritorial: 'Susques (Jujuy), Antofagasta de la Sierra (Catamarca) y Los Andes (Salta)',
          tipo: 'encadenamiento_aguas_abajo',
        },
        {
          id: 'soda-a-vidrio',
          desdeProductoId: 'soda-solvay',
          desdeEtiqueta: 'Soda Solvay (Na2CO3) + arena silícea (SiO2) + caliza + cullet',
          haciaProductoId: 'vidrio-industrial',
          flujoQuimico: 'Fusión regenerativa (1.550 °C) + baño Float de Sn / moldeo IS -> vidrio plano y envases',
          nodoTerritorial: 'Llavallol, Los Cardales y Berazategui (Buenos Aires) · Guaymallén (Mendoza)',
          tipo: 'encadenamiento_aguas_abajo',
        },
        {
          id: 'vidrio-a-cerveceria',
          desdeProductoId: 'vidrio-industrial',
          desdeEtiqueta: 'Envases de vidrio retornables + cebada malteada (HS 1107.10)',
          haciaProductoId: 'malteria-cerveceria',
          flujoQuimico: 'Malteado de cebada + fermentación anaerobia CCT + recuperación CO2 -> cerveza envasada (HS 2203.00)',
          nodoTerritorial: 'Quilmes, Zárate, Luján, Tres Arroyos, Bahía Blanca (BA) · Santa Fe y Punta Alvear (SF)',
          tipo: 'encadenamiento_aguas_abajo',
        },
        {
          id: 'salares-a-boratos',
          desdeProductoId: null,
          desdeEtiqueta: 'Ulexita, tincal e hidroboracita de la Puna + ácido sulfúrico (H2SO4)',
          haciaProductoId: 'boratos-acido-borico',
          flujoQuimico: 'Refinación de bórax y lixiviación sulfúrica continua -> ácido bórico H3BO3 (HS 2810.00)',
          nodoTerritorial: 'Salta (Campo Quijano, Tincalayu, Sijes, Olacapato) y Jujuy (Cauchari y Palpalá)',
          tipo: 'insumo_primario',
        },
        {
          id: 'boratos-a-vidrio',
          desdeProductoId: 'boratos-acido-borico',
          desdeEtiqueta: 'Ácido bórico (H3BO3) y bórax anhidro (Na2B4O7)',
          haciaProductoId: 'vidrio-industrial',
          flujoQuimico: 'Aporte de B2O3 en fusión vítrea para borosilicato, fibra de vidrio y fritas cerámicas',
          nodoTerritorial: 'Salta / Jujuy hacia polos vidrieros y cerámicos de Buenos Aires y Mendoza',
          tipo: 'encadenamiento_aguas_abajo',
        },
        {
          id: 'uranio-a-ciclo-nuclear',
          desdeProductoId: null,
          desdeEtiqueta: 'Concentrado U3O8 + HNO3 + NH3/CO2 + Zircaloy-4',
          haciaProductoId: 'ciclo-nuclear-quimico',
          flujoQuimico: 'Purificación TBP/AUC a UO2 y combustibles PHWR · Agua pesada D2O y radioisótopos Mo-99',
          nodoTerritorial: 'Córdoba, Ezeiza, Zárate, Embalse, Arroyito y Bariloche',
          tipo: 'insumo_primario',
        },
      ],
    },
    {
      troncoId: 'celulosa-nea',
      titulo: 'Tronco Foresto-Industrial y Fibra · NEA',
      regionClave: 'Misiones, Corrientes, Entre Ríos, Chaco y Formosa',
      insumoBase: 'Bosques implantados de pino, quebracho colorado, arroz cáscara y algodón',
      formulaInsumo: '(C6H10O5)n · Resinas · Taninos · Cáscara biomasa',
      acento: 'ochre',
      resumen:
        'Aprovechamiento químico y energético de biomasa del NEA y el Litoral: digestión Kraft, oleorresina, secanza a chips de yerba mate y té, molienda arrocera con aprovechamiento de cáscara (20% en peso), taninos vegetales y desmote algodonero.',
      productoIds: [
        'celulosa-kraft',
        'resina-colofonia',
        'tanino-quebracho',
        'algodon',
        'textil-tintoreria-acabado',
        'yerba-mate-te',
        'arroz-cogeneracion',
      ].filter((id) => validIds.has(id)),
      vinculos: [
        {
          id: 'pino-a-celulosa',
          desdeProductoId: null,
          desdeEtiqueta: 'Chips de pino resinoso + licor blanco (NaOH / Na2S)',
          haciaProductoId: 'celulosa-kraft',
          flujoQuimico: 'Cocción Kraft + recuperación química + blanqueo ECF -> pasta celulósica',
          nodoTerritorial: 'Puerto Esperanza y Puerto Mineral (Misiones)',
          tipo: 'insumo_primario',
        },
        {
          id: 'pino-a-colofonia',
          desdeProductoId: null,
          desdeEtiqueta: 'Miera / oleorresina cosechada de pino elliottii',
          haciaProductoId: 'resina-colofonia',
          flujoQuimico: 'Destilación por arrastre de vapor -> colofonia vítrea y aguarrás vegetal',
          nodoTerritorial: 'Concordia (Entre Ríos) e Ituzaingó (Corrientes)',
          tipo: 'insumo_primario',
        },
        {
          id: 'quebracho-a-tanino',
          desdeProductoId: null,
          desdeEtiqueta: 'Duramen de quebracho colorado + agua desmineralizada',
          haciaProductoId: 'tanino-quebracho',
          flujoQuimico: 'Difusión en autoclave + atomización spray -> extracto polifenólico curtiente',
          nodoTerritorial: 'Puerto Tirol (Chaco) y Formosa',
          tipo: 'insumo_primario',
        },
        {
          id: 'bruto-a-algodon',
          desdeProductoId: null,
          desdeEtiqueta: 'Algodón en bruto + NaOH / H2O2',
          haciaProductoId: 'algodon',
          flujoQuimico: 'Desmote industrial, deslintado y blanqueo -> fibra textil de celulosa',
          nodoTerritorial: 'Las Breñas, Sáenz Peña y Villa Ángela (Chaco) · Bandera (Sgo. del Estero)',
          tipo: 'insumo_primario',
        },
        {
          id: 'algodon-a-textil-tintoreria',
          desdeProductoId: 'algodon',
          desdeEtiqueta: 'Fibra de algodón desmotada + NaOH / H2O2 / colorantes reactivos e índigo',
          haciaProductoId: 'textil-tintoreria-acabado',
          flujoQuimico: 'Hilatura, blanqueo TCF, mercerizado NaOH, teñido y acabado + PTAR MBR/UF',
          nodoTerritorial: 'Catamarca, La Rioja, La Banda (SDE), Famaillá (Tucumán) y Río Grande (TDF)',
          tipo: 'encadenamiento_aguas_abajo',
        },
        {
          id: 'biomasa-a-yerba-te',
          desdeProductoId: null,
          desdeEtiqueta: 'Hoja verde Ilex / Camellia + chips forestales implantados NEA',
          haciaProductoId: 'yerba-mate-te',
          flujoQuimico: 'Sapecado (400-550 °C) / marchitado CTC y secanza limpia a biomasa -> yerba canchada y té negro',
          nodoTerritorial: 'Virasoro y Colonia Liebig (Corrientes) · Oberá, Apóstoles y Campo Viera (Misiones)',
          tipo: 'insumo_primario',
        },
        {
          id: 'paddy-a-arroz-biomasa',
          desdeProductoId: null,
          desdeEtiqueta: 'Arroz cáscara paddy (1,63 Mt/año SAGyP 2024/25) -> 20% cáscara combustible (12 MJ/kg)',
          haciaProductoId: 'arroz-cogeneracion',
          flujoQuimico: 'Secado, descascarado, parboilizado hidrotermal y pulido óptico + caldera térmica a cáscara',
          nodoTerritorial: 'Mercedes (Corrientes), San Salvador / Uruguay / Concordia (Entre Ríos) y Formosa',
          tipo: 'insumo_primario',
        },
      ],
    },
    {
      troncoId: 'agroalimentario-sucroalcoholero',
      titulo: 'Tronco Agroalimentario, Fermentativo, Lácteo y Bioextractos',
      regionClave: 'Cuyo, NOA, Pampa Húmeda, Alto Valle y Patagonia (Chubut, Santa Cruz y Tierra del Fuego)',
      insumoBase: 'Uva, pomáceas, maní en caja, caña de azúcar, leche cruda, pesca y lana Merino',
      formulaInsumo: 'C4H6O6 · 70 °Brix · Trioleína · C12H22O11 · EPA/DHA',
      acento: 'emerald',
      resumen:
        'Procesos agroindustriales de alta integración térmica y bioquímica: vitivinicultura en Cuyo, jugos 70 °Brix y sidra en el Alto Valle, maní HPS y cogeneración con cáscara en Córdoba y La Pampa, azúcar/bioetanol en el NOA, lácteos spray, más pesca Omega-3 y lana con lanolina en Patagonia.',
      productoIds: [
        'vitivinicultura-mosto-tartarico',
        'jugos-alto-valle-aromas',
        'mani-aceite-cogeneracion',
        'azucar-cana-cogeneracion',
        'bioetanol-cana',
        'lacteos-leche-polvo',
        'bebidas-analcoholicas',
        'pesca-harina-aceite-omega3',
        'lana-lanolina',
      ].filter((id) => validIds.has(id)),
      vinculos: [
        {
          id: 'uva-a-vitivinicultura-tartarico',
          desdeProductoId: null,
          desdeEtiqueta: 'Uva fresca de vendimia (Vitis vinifera) + SO2 y frío industrial',
          haciaProductoId: 'vitivinicultura-mosto-tartarico',
          flujoQuimico: 'Fermentación controlada, evaporación MCR (68 °Brix) y biorrefinería de orujos -> vino, MCR y ácido L(+)-tartárico',
          nodoTerritorial: 'San Martín y Maipú (Mendoza) · Chimbas y Santa Lucía (San Juan) · Cafayate y Chilecito',
          tipo: 'insumo_primario',
        },
        {
          id: 'cana-a-azucar',
          desdeProductoId: null,
          desdeEtiqueta: 'Caña de azúcar fresca (Saccharum officinarum)',
          haciaProductoId: 'azucar-cana-cogeneracion',
          flujoQuimico: 'Molienda + evaporación quíntuple efecto + cristalización al vacío -> azúcar y bagazo CHP',
          nodoTerritorial: 'Ledesma (Jujuy), Orán (Salta), Cruz Alta y Famaillá (Tucumán)',
          tipo: 'insumo_primario',
        },
        {
          id: 'azucar-a-bebidas',
          desdeProductoId: 'azucar-cana-cogeneracion',
          desdeEtiqueta: 'Azúcar refinado / JMAF + agua tratada + CO2 grado alimenticio',
          haciaProductoId: 'bebidas-analcoholicas',
          flujoQuimico: 'Jarabería pasteurizada + desaireación y carbonatación isobárica (2-4 °C) -> embotellado PET/vidrio',
          nodoTerritorial: 'Nueva Pompeya, Comuna 4 (CABA)',
          tipo: 'encadenamiento_aguas_abajo',
        },
        {
          id: 'azucar-a-bioetanol-cana',
          desdeProductoId: 'azucar-cana-cogeneracion',
          desdeEtiqueta: 'Melaza agotada, jugo de caña y vapor de proceso',
          haciaProductoId: 'bioetanol-cana',
          flujoQuimico: 'Fermentación S. cerevisiae + destilación + tamices moleculares -> bioetanol anhidro (99,5%)',
          nodoTerritorial: 'Complejos sucroalcoholeros de Tucumán, Jujuy y Salta',
          tipo: 'encadenamiento_aguas_abajo',
        },
        {
          id: 'leche-cruda-a-lacteos',
          desdeProductoId: null,
          desdeEtiqueta: 'Leche cruda refrigerada (~12,5% sólidos totales)',
          haciaProductoId: 'lacteos-leche-polvo',
          flujoQuimico: 'Pasteurización HTST + evaporación MVR + secado spray / quesería -> LPE, quesos y WPC',
          nodoTerritorial: 'Gral. Rodríguez y Trenque Lauquen (BA) · Rafaela y Totoras (SF) · Villa María (CBA)',
          tipo: 'insumo_primario',
        },
        {
          id: 'captura-marina-a-pesca-omega3',
          desdeProductoId: null,
          desdeEtiqueta: 'Langostino, merluza, hoki y subproductos pesqueros patagónicos',
          haciaProductoId: 'pesca-harina-aceite-omega3',
          flujoQuimico: 'Congelación -35 °C y reducción húmeda (cocción, prensado y centrifugación trifásica) -> harina y aceite EPA/DHA',
          nodoTerritorial: 'Puerto Madryn y Rawson (Chubut) · Puerto Deseado (Santa Cruz) · Ushuaia (Tierra del Fuego)',
          tipo: 'insumo_primario',
        },
        {
          id: 'lana-sucia-a-lanolina',
          desdeProductoId: null,
          desdeEtiqueta: 'Lana sucia Merino patagónica (8-15% grasa lanar / cera natural)',
          haciaProductoId: 'lana-lanolina',
          flujoQuimico: 'Lavado acuoso en contracorriente (50-65 °C), centrífugas de lanolina y peinado -> tops Merino + lanolina',
          nodoTerritorial: 'Parque Industrial de Trelew (Depto. Rawson, Chubut)',
          tipo: 'insumo_primario',
        },
        {
          id: 'pomaceas-a-jugos-sidra',
          desdeProductoId: null,
          desdeEtiqueta: 'Manzanas y peras de industria del Alto Valle + pectinasas',
          haciaProductoId: 'jugos-alto-valle-aromas',
          flujoQuimico: 'Prensado, ultrafiltración, stripping de aromas (1:150), evaporación 70 °Brix y fermentación de sidra',
          nodoTerritorial: 'Villa Regina, General Roca, Allen, Cipolletti (RN) y Vista Alegre Norte (NQN)',
          tipo: 'insumo_primario',
        },
        {
          id: 'mani-a-aceite-cogeneracion',
          desdeProductoId: null,
          desdeEtiqueta: 'Maní en caja (1,81 Mt SAGyP 2024/25) -> 72% grano + 28% cáscara biomasa',
          haciaProductoId: 'mani-aceite-cogeneracion',
          flujoQuimico: 'Descascarado, blancheado HPS (HS 1202.42), extracción hexano (HS 1508) y calderas de cáscara (14 MW MEM)',
          nodoTerritorial: 'General Deheza, General Cabrera, Ticino, Alejandro Roca (CBA) y General Pico (LP)',
          tipo: 'insumo_primario',
        },
      ],
    },
  ];

  cachedCadenaValor = { troncos, productos };
  return cachedCadenaValor;
}

/* ============================================================================
   ETAPA 17: RESUMEN DE RED B2B Y GRUPOS SOCIETARIOS MULTI-CUIT EN PORTADA
   ============================================================================ */

export interface GrupoSocietarioResumen {
  matriz: Empresa;
  filiales: Empresa[];
  entidadesTotales: number;
  cuitsVerificados: number;
  plantasTotales: number;
  provinciasNombres: string[];
  vinculosGrupoCount: number;
  mercado: EmpresaMercado | null;
}

export interface RedIndustrialHomeData {
  vinculos: VinculoB2BDetalle[];
  gruposMultiCuit: GrupoSocietarioResumen[];
  resumen: {
    totalEmpresas: number;
    cuitsBcraCount: number;
    cotizantesCount: number;
    vinculosB2BCount: number;
    gruposMultiCuitCount: number;
  };
}

export function getRedIndustrialHomeData(): RedIndustrialHomeData {
  if (cachedRedIndustrialHome) return cachedRedIndustrialHome;
  const ds = loadDataset();
  const idx = loadIndexes();
  const mercadoMap = getMercadoByEmpresaMap();

  const vinculos = ds.vinculos_b2b
    .map((v) => hydrateVinculoB2B(v, idx))
    .filter((v): v is VinculoB2BDetalle => Boolean(v));

  const gruposMultiCuit: GrupoSocietarioResumen[] = [];
  for (const [matrizId, filiales] of idx.filialesByMatriz.entries()) {
    const matriz = idx.empresaById.get(matrizId);
    if (!matriz || filiales.length === 0) continue;

    const grupoEmpresas = [matriz, ...filiales];
    const cuitSet = new Set<string>();
    const provSet = new Set<string>();
    const vinculoIds = new Set<string>();
    let plantasTotales = 0;

    for (const emp of grupoEmpresas) {
      if (emp.cuit) cuitSet.add(emp.cuit);
      const empPlantas = idx.plantasByEmpresa.get(emp.empresa_id) ?? [];
      plantasTotales += empPlantas.length;
      for (const pl of empPlantas) {
        const provNombre = idx.provinciaById.get(pl.provincia_id)?.nombre;
        if (provNombre) provSet.add(provNombre);
      }
      for (const v of idx.vinculosPorProveedor.get(emp.empresa_id) ?? []) {
        vinculoIds.add(v.vinculo_id);
      }
      for (const v of idx.vinculosPorCliente.get(emp.empresa_id) ?? []) {
        vinculoIds.add(v.vinculo_id);
      }
    }

    gruposMultiCuit.push({
      matriz,
      filiales,
      entidadesTotales: grupoEmpresas.length,
      cuitsVerificados: cuitSet.size,
      plantasTotales,
      provinciasNombres: [...provSet].sort((a, b) => a.localeCompare(b, 'es')),
      vinculosGrupoCount: vinculoIds.size,
      mercado: mercadoMap.get(matriz.empresa_id) ?? null,
    });
  }

  gruposMultiCuit.sort(
    (a, b) =>
      b.entidadesTotales - a.entidadesTotales ||
      b.plantasTotales - a.plantasTotales ||
      a.matriz.razon_social.localeCompare(b.matriz.razon_social, 'es')
  );

  const cuitsBcraCount = ds.empresas.filter((e) => Boolean(e.cuit)).length;
  const cotizantesCount = Array.from(mercadoMap.values()).filter(
    (m) => m.tipo_cotizacion !== 'no_cotiza'
  ).length;

  cachedRedIndustrialHome = {
    vinculos,
    gruposMultiCuit,
    resumen: {
      totalEmpresas: ds.empresas.length,
      cuitsBcraCount,
      cotizantesCount,
      vinculosB2BCount: vinculos.length,
      gruposMultiCuitCount: gruposMultiCuit.length,
    },
  };
  return cachedRedIndustrialHome;
}

export interface B2BGraphNode {
  empresa_id: string;
  razon_social: string;
  cuit: string | null;
  rol_societario: Empresa['rol_societario'];
  empresa_matriz_id: string | null;
  participacion_matriz_pct: number | null;
  tipo_capital: Empresa['tipo_capital'];
  plantasCount: number;
  provinciasNombres: string[];
  productoPrincipalId: string | null;
  productoPrincipalIcono: string | null;
  ticker: string | null;
}

export interface B2BGraphEdge {
  vinculo_id: string;
  proveedor_empresa_id: string;
  cliente_empresa_id: string;
  tipo_vinculo: VinculoB2B['tipo_vinculo'];
  insumo_o_servicio: string;
  relacion_societaria: VinculoB2B['relacion_societaria'];
  producto_id: string | null;
  producto_nombre: string | null;
  planta_cliente_id: string | null;
  planta_cliente_nombre: string | null;
  volumen_label: string | null;
  cita_ubicacion: string;
  fuente_nombre: string;
  anio: number;
}

export interface B2BCorporateEdge {
  id: string;
  matriz_empresa_id: string;
  filial_empresa_id: string;
  participacion_pct: number | null;
  rol_filial: Empresa['rol_societario'];
}

export interface B2BNetworkGraphData {
  nodes: B2BGraphNode[];
  edges: B2BGraphEdge[];
  corporateEdges: B2BCorporateEdge[];
}

let cachedB2BNetworkGraph: B2BNetworkGraphData | null = null;

/**
 * Construye el grafo serializable completo de relaciones B2B y societarias (matriz-filial)
 * en O(N) a partir de `loadIndexes()` para alimentar diagramas interactivos sin hardcodear nodos.
 */
export function getB2BNetworkGraphData(): B2BNetworkGraphData {
  if (cachedB2BNetworkGraph) return cachedB2BNetworkGraph;
  const ds = loadDataset();
  const idx = loadIndexes();
  const mercadoMap = getMercadoByEmpresaMap();

  const connectedIds = new Set<string>();
  const edges: B2BGraphEdge[] = [];
  for (const v of ds.vinculos_b2b) {
    if (!idx.empresaById.has(v.proveedor_empresa_id) || !idx.empresaById.has(v.cliente_empresa_id)) {
      continue;
    }
    connectedIds.add(v.proveedor_empresa_id);
    connectedIds.add(v.cliente_empresa_id);
    const prod = v.producto_id ? idx.productoById.get(v.producto_id) : undefined;
    const plantaCliente = v.planta_cliente_id ? idx.plantaById.get(v.planta_cliente_id) : undefined;
    const fuente = idx.fuenteById.get(v.procedencia.fuente_id);
    edges.push({
      vinculo_id: v.vinculo_id,
      proveedor_empresa_id: v.proveedor_empresa_id,
      cliente_empresa_id: v.cliente_empresa_id,
      tipo_vinculo: v.tipo_vinculo,
      insumo_o_servicio: v.insumo_o_servicio,
      relacion_societaria: v.relacion_societaria,
      producto_id: v.producto_id,
      producto_nombre: prod?.nombre ?? null,
      planta_cliente_id: v.planta_cliente_id,
      planta_cliente_nombre: plantaCliente?.nombre ?? null,
      volumen_label:
        v.volumen.estado === 'dato'
          ? `${v.volumen.valor.toLocaleString('es-AR')} ${v.volumen.unidad}`
          : null,
      cita_ubicacion: v.procedencia.cita_ubicacion,
      fuente_nombre: fuente?.nombre ?? v.procedencia.fuente,
      anio: v.procedencia.anio,
    });
  }

  const corporateEdges: B2BCorporateEdge[] = [];
  for (const emp of ds.empresas) {
    if (!emp.empresa_matriz_id || !idx.empresaById.has(emp.empresa_matriz_id)) continue;
    connectedIds.add(emp.empresa_id);
    connectedIds.add(emp.empresa_matriz_id);
    corporateEdges.push({
      id: `corp-${emp.empresa_matriz_id}-${emp.empresa_id}`,
      matriz_empresa_id: emp.empresa_matriz_id,
      filial_empresa_id: emp.empresa_id,
      participacion_pct: emp.participacion_matriz_pct,
      rol_filial: emp.rol_societario,
    });
  }

  const nodes: B2BGraphNode[] = [];
  for (const emp of ds.empresas) {
    if (!connectedIds.has(emp.empresa_id)) continue;
    const empPlantas = idx.plantasByEmpresa.get(emp.empresa_id) ?? [];
    const provSet = new Set<string>();
    for (const pl of empPlantas) {
      const pn = idx.provinciaById.get(pl.provincia_id)?.nombre;
      if (pn) provSet.add(pn);
    }
    const firstProd = empPlantas[0] ? idx.productoById.get(empPlantas[0].producto_id) : undefined;
    const mercado = mercadoMap.get(emp.empresa_id);
    nodes.push({
      empresa_id: emp.empresa_id,
      razon_social: emp.razon_social,
      cuit: emp.cuit,
      rol_societario: emp.rol_societario,
      empresa_matriz_id: emp.empresa_matriz_id,
      participacion_matriz_pct: emp.participacion_matriz_pct,
      tipo_capital: emp.tipo_capital,
      plantasCount: empPlantas.length,
      provinciasNombres: [...provSet].sort((a, b) => a.localeCompare(b, 'es')),
      productoPrincipalId: firstProd?.producto_id ?? null,
      productoPrincipalIcono: firstProd?.icono_id ?? null,
      ticker: mercado && mercado.tipo_cotizacion !== 'no_cotiza' ? mercado.ticker : null,
    });
  }

  nodes.sort((a, b) => a.razon_social.localeCompare(b.razon_social, 'es'));
  cachedB2BNetworkGraph = { nodes, edges, corporateEdges };
  return cachedB2BNetworkGraph;
}
