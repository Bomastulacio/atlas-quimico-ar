/**
 * Motor determinista de ingesta de tandas (`npm run data:ingest -- <spec.json>`).
 *
 * Reemplaza ediciones manuales dispersas por una única transacción validada:
 *   1. Parsea y valida la especificación contra los 14 esquemas Zod + CUIT módulo 11 + PFD ISO 10628.
 *   2. Realiza upsert idempotente por clave primaria sobre el dataset actual en memoria.
 *   3. Valida integridad referencial (`validateDatasetIntegrity`), paridad 1:1 `plantas -> productos_zonas`,
 *      geometría de PFDs y pertenencia point-in-polygon WGS84 antes de tocar un solo archivo.
 *   4. En modo escritura (sin `--dry-run`):
 *      - Escribe `data/validated/*.json`, `data/validated/pfd_procesos.json` y `data/validated/manifest.json` (SHA-256 LF).
 *      - Sincroniza el flag `activo` en `public/geo/provincias/<prov>.json` + `manifest.json`
 *        y actualiza `CACHE_VERSION` en `src/lib/useProvinceDeptGeo.ts` si cambió algún shard.
 *      - Regenera `supabase/seed.sql` (y opcionalmente un SQL incremental vía `--emit-sql <archivo>`).
 *      - Emite checklist automático de seguimiento (logos PNG faltantes o `plantActivity.ts`).
 */
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import {
  AtlasDatasetSchema,
  ComercioExteriorRegistroSchema,
  ConexionProcesoSchema,
  DepartamentoSchema,
  EmpresaSchema,
  FuenteSchema,
  PasoProcesoSchema,
  PfdDatasetSchema,
  PfdProcesoSchema,
  PlantaSchema,
  ProcesoSchema,
  ProduccionRegistroSchema,
  ProductoSchema,
  ProductoZonaSchema,
  ProvinciaSchema,
  UnidadPlantaSchema,
  VinculoB2BSchema,
  validateDatasetIntegrity,
  type AtlasDataset,
  type PfdProceso,
} from '../src/schemas';
import { buildSupabaseSeedSql } from './json-to-supabase-seed';

export const TANDA_TABLES = [
  'fuentes',
  'provincias',
  'departamentos',
  'productos',
  'productos_zonas',
  'procesos',
  'pasos_proceso',
  'conexiones_proceso',
  'empresas',
  'plantas',
  'unidades_planta',
  'vinculos_b2b',
  'produccion',
  'comercio_exterior',
] as const;

export type TandaTableName = (typeof TANDA_TABLES)[number];

export const TandaSpecSchema = z.object({
  tanda_id: z
    .string()
    .min(2)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'tanda_id debe ser un slug en minúsculas'),
  descripcion: z.string().min(5),
  strict_real: z.boolean().default(true),
  fuentes: z.array(FuenteSchema).default([]),
  provincias: z.array(ProvinciaSchema).default([]),
  departamentos: z.array(DepartamentoSchema).default([]),
  productos: z.array(ProductoSchema).default([]),
  productos_zonas: z.array(ProductoZonaSchema).default([]),
  procesos: z.array(ProcesoSchema).default([]),
  pasos_proceso: z.array(PasoProcesoSchema).default([]),
  conexiones_proceso: z.array(ConexionProcesoSchema).default([]),
  empresas: z.array(EmpresaSchema).default([]),
  plantas: z.array(PlantaSchema).default([]),
  unidades_planta: z.array(UnidadPlantaSchema).default([]),
  vinculos_b2b: z.array(VinculoB2BSchema).default([]),
  produccion: z.array(ProduccionRegistroSchema).default([]),
  comercio_exterior: z.array(ComercioExteriorRegistroSchema).default([]),
  pfd_procesos: z.array(PfdProcesoSchema).default([]),
});

export type TandaSpec = z.infer<typeof TandaSpecSchema>;

export interface TableDiffStats {
  inserted: number;
  updated: number;
  total: number;
}

export interface PlannedTandaIngestion {
  spec: TandaSpec;
  nextDataset: AtlasDataset;
  nextPfds: PfdProceso[];
  stats: Record<TandaTableName | 'pfd_procesos', TableDiffStats>;
  incrementalSql: string;
  activatedDeptIds: string[];
  errors: string[];
}

function sha256Lf(content: string): string {
  const normalized = content.replace(/\r\n/g, '\n');
  return `sha256:${crypto.createHash('sha256').update(normalized).digest('hex')}`;
}

function upsertByKey<T>(
  existing: readonly T[],
  incoming: readonly T[],
  getKey: (row: T) => string
): { rows: T[]; inserted: number; updated: number } {
  const out = [...existing];
  const idxByKey = new Map<string, number>();
  for (let i = 0; i < out.length; i++) {
    idxByKey.set(getKey(out[i]), i);
  }
  let inserted = 0;
  let updated = 0;
  for (const row of incoming) {
    const key = getKey(row);
    const prevIdx = idxByKey.get(key);
    if (prevIdx !== undefined) {
      out[prevIdx] = row;
      updated++;
    } else {
      idxByKey.set(key, out.length);
      out.push(row);
      inserted++;
    }
  }
  return { rows: out, inserted, updated };
}

function validatePfdsAgainstDataset(pfds: PfdProceso[], dataset: AtlasDataset): string[] {
  const errors: string[] = [];
  const procIds = new Set(dataset.procesos.map((p) => p.proceso_id));
  const prodIds = new Set(dataset.productos.map((p) => p.producto_id));
  const fuenteIds = new Set(dataset.fuentes.map((f) => f.fuente_id));

  for (const pfd of pfds) {
    if (!procIds.has(pfd.proceso_id)) errors.push(`[pfd:${pfd.proceso_id}] proceso_id inexistente`);
    if (!prodIds.has(pfd.producto_id)) errors.push(`[pfd:${pfd.proceso_id}] producto_id inexistente: ${pfd.producto_id}`);
    const eqByTag = new Map(pfd.equipos.map((e) => [e.tag, e]));
    const inDeg = new Map(pfd.equipos.map((e) => [e.tag, 0]));
    const outDeg = new Map(pfd.equipos.map((e) => [e.tag, 0]));
    const corNums = new Set<number>();

    for (const eq of pfd.equipos) {
      if (!fuenteIds.has(eq.fuente_id)) {
        errors.push(`[pfd:${pfd.proceso_id}] equipo ${eq.tag}: fuente_id inexistente "${eq.fuente_id}"`);
      }
    }
    for (const cor of pfd.corrientes) {
      if (corNums.has(cor.numero)) errors.push(`[pfd:${pfd.proceso_id}] corriente duplicada <${cor.numero}>`);
      corNums.add(cor.numero);
      if (!fuenteIds.has(cor.fuente_id)) {
        errors.push(`[pfd:${pfd.proceso_id}] corriente <${cor.numero}>: fuente_id inexistente "${cor.fuente_id}"`);
      }
      if (cor.origen_tag !== null) {
        const origEq = eqByTag.get(cor.origen_tag);
        if (!origEq) {
          errors.push(`[pfd:${pfd.proceso_id}] corriente <${cor.numero}>: origen_tag inexistente "${cor.origen_tag}"`);
        } else {
          outDeg.set(cor.origen_tag, (outDeg.get(cor.origen_tag) ?? 0) + 1);
          const dStart = Math.hypot(cor.puntos[0][0] - origEq.x, cor.puntos[0][1] - origEq.y);
          if (dStart > 105) {
            errors.push(`[pfd:${pfd.proceso_id}] corriente <${cor.numero}>: inicio a ${Math.round(dStart)}px de ${origEq.tag}`);
          }
        }
      }
      if (cor.destino_tag !== null) {
        const destEq = eqByTag.get(cor.destino_tag);
        if (!destEq) {
          errors.push(`[pfd:${pfd.proceso_id}] corriente <${cor.numero}>: destino_tag inexistente "${cor.destino_tag}"`);
        } else {
          inDeg.set(cor.destino_tag, (inDeg.get(cor.destino_tag) ?? 0) + 1);
          const lastPt = cor.puntos[cor.puntos.length - 1];
          const dEnd = Math.hypot(lastPt[0] - destEq.x, lastPt[1] - destEq.y);
          if (dEnd > 105) {
            errors.push(`[pfd:${pfd.proceso_id}] corriente <${cor.numero}>: fin a ${Math.round(dEnd)}px de ${destEq.tag}`);
          }
        }
      }
    }
    for (const eq of pfd.equipos) {
      const incoming = inDeg.get(eq.tag) ?? 0;
      const outgoing = outDeg.get(eq.tag) ?? 0;
      if (incoming === 0 || outgoing === 0) {
        errors.push(`[pfd:${pfd.proceso_id}] equipo ${eq.tag} desconectado (${incoming} in, ${outgoing} out)`);
      }
    }
    for (const lb of pfd.limites_bateria) {
      if (!fuenteIds.has(lb.fuente_id)) {
        errors.push(`[pfd:${pfd.proceso_id}] limite ${lb.id}: fuente_id inexistente "${lb.fuente_id}"`);
      }
      if (lb.corriente_num !== null && !corNums.has(lb.corriente_num)) {
        errors.push(`[pfd:${pfd.proceso_id}] limite ${lb.id}: corriente_num inexistente <${lb.corriente_num}>`);
      }
    }
  }
  return errors;
}

/**
 * Planea la ingesta de una tanda completamente en memoria (sin I/O),
 * retornando el dataset resultante, el SQL incremental y cualquier error detectado.
 */
export function planTandaIngestion(
  currentDataset: AtlasDataset,
  currentPfds: PfdProceso[],
  rawSpec: unknown,
  options: { nowIso?: string; strictRealOverride?: boolean } = {}
): PlannedTandaIngestion {
  const spec = TandaSpecSchema.parse(rawSpec);
  const nowIso = options.nowIso ?? new Date().toISOString();
  const strictReal = options.strictRealOverride ?? spec.strict_real;

  const prevActiveDepts = new Set(
    currentDataset.departamentos.filter((d) => d.tiene_datos_confiables).map((d) => d.departamento_id)
  );

  const fuentes = upsertByKey(currentDataset.fuentes, spec.fuentes, (r) => r.fuente_id);
  const provincias = upsertByKey(currentDataset.provincias, spec.provincias, (r) => r.provincia_id);
  const departamentos = upsertByKey(currentDataset.departamentos, spec.departamentos, (r) => r.departamento_id);
  const productos = upsertByKey(currentDataset.productos, spec.productos, (r) => r.producto_id);
  const productos_zonas = upsertByKey(currentDataset.productos_zonas, spec.productos_zonas, (r) => r.relacion_id);
  const procesos = upsertByKey(currentDataset.procesos, spec.procesos, (r) => r.proceso_id);
  const pasos_proceso = upsertByKey(currentDataset.pasos_proceso, spec.pasos_proceso, (r) => r.paso_id);
  const conexiones_proceso = upsertByKey(currentDataset.conexiones_proceso, spec.conexiones_proceso, (r) => r.conexion_id);
  const empresas = upsertByKey(currentDataset.empresas, spec.empresas, (r) => r.empresa_id);
  const plantas = upsertByKey(currentDataset.plantas, spec.plantas, (r) => r.planta_id);
  const unidades_planta = upsertByKey(currentDataset.unidades_planta, spec.unidades_planta, (r) => r.unidad_id);
  const vinculos_b2b = upsertByKey(currentDataset.vinculos_b2b, spec.vinculos_b2b, (r) => r.vinculo_id);
  const produccion = upsertByKey(currentDataset.produccion, spec.produccion, (r) => r.registro_id);
  const comercio_exterior = upsertByKey(currentDataset.comercio_exterior, spec.comercio_exterior, (r) => r.registro_id);
  const pfd_procesos = upsertByKey(currentPfds, spec.pfd_procesos, (r) => r.proceso_id);

  const tableRows: Record<TandaTableName, unknown[]> = {
    fuentes: fuentes.rows,
    provincias: provincias.rows,
    departamentos: departamentos.rows,
    productos: productos.rows,
    productos_zonas: productos_zonas.rows,
    procesos: procesos.rows,
    pasos_proceso: pasos_proceso.rows,
    conexiones_proceso: conexiones_proceso.rows,
    empresas: empresas.rows,
    plantas: plantas.rows,
    unidades_planta: unidades_planta.rows,
    vinculos_b2b: vinculos_b2b.rows,
    produccion: produccion.rows,
    comercio_exterior: comercio_exterior.rows,
  };

  const nextTablasManifest: Record<string, { registros: number; hash: string }> = {};
  for (const tab of TANDA_TABLES) {
    const serialized = `${JSON.stringify(tableRows[tab], null, 2)}\n`;
    nextTablasManifest[tab] = {
      registros: tableRows[tab].length,
      hash: sha256Lf(serialized),
    };
  }

  const nextDataset: AtlasDataset = AtlasDatasetSchema.parse({
    manifest: {
      ...currentDataset.manifest,
      generado_en: nowIso,
      tablas: nextTablasManifest,
    },
    fuentes: fuentes.rows,
    provincias: provincias.rows,
    departamentos: departamentos.rows,
    productos: productos.rows,
    productos_zonas: productos_zonas.rows,
    procesos: procesos.rows,
    pasos_proceso: pasos_proceso.rows,
    conexiones_proceso: conexiones_proceso.rows,
    empresas: empresas.rows,
    plantas: plantas.rows,
    unidades_planta: unidades_planta.rows,
    vinculos_b2b: vinculos_b2b.rows,
    produccion: produccion.rows,
    comercio_exterior: comercio_exterior.rows,
  });

  const errors: string[] = [];

  const integrity = validateDatasetIntegrity(nextDataset, { strictReal });
  if (!integrity.ok) errors.push(...integrity.errors);

  // Regla AGENTS.md §1: paridad 1:1 plantas -> productos_zonas (sin huecos)
  const pzPairs = new Set(
    nextDataset.productos_zonas
      .filter((pz) => pz.departamento_id !== null)
      .map((pz) => `${pz.producto_id}::${pz.departamento_id}`)
  );
  for (const pl of nextDataset.plantas) {
    if (!pl.departamento_id) continue;
    const key = `${pl.producto_id}::${pl.departamento_id}`;
    if (!pzPairs.has(key)) {
      errors.push(
        `[territorial] Planta "${pl.planta_id}" declara (${pl.producto_id}, ${pl.departamento_id}) sin vínculo en productos_zonas`
      );
    }
  }

  // Validación PFD ISO 10628
  const pfdErrors = validatePfdsAgainstDataset(pfd_procesos.rows, nextDataset);
  errors.push(...pfdErrors);

  // Detectar departamentos nuevos activados
  const activatedDeptIds = nextDataset.departamentos
    .filter((d) => d.tiene_datos_confiables && !prevActiveDepts.has(d.departamento_id))
    .map((d) => d.departamento_id);

  // SQL incremental sólo con las filas tocadas por la tanda
  const deltaDataset: AtlasDataset = {
    manifest: nextDataset.manifest,
    fuentes: spec.fuentes,
    provincias: spec.provincias,
    departamentos: spec.departamentos,
    productos: spec.productos,
    productos_zonas: spec.productos_zonas,
    procesos: spec.procesos,
    pasos_proceso: spec.pasos_proceso,
    conexiones_proceso: spec.conexiones_proceso,
    empresas: spec.empresas,
    plantas: spec.plantas,
    unidades_planta: spec.unidades_planta,
    vinculos_b2b: spec.vinculos_b2b,
    produccion: spec.produccion,
    comercio_exterior: spec.comercio_exterior,
  };
  const incrementalSql = buildSupabaseSeedSql(deltaDataset, {
    headerNote: `Migración incremental tanda "${spec.tanda_id}": ${spec.descripcion}`,
    includeManifest: true,
  });

  const stats: Record<TandaTableName | 'pfd_procesos', TableDiffStats> = {
    fuentes: { inserted: fuentes.inserted, updated: fuentes.updated, total: fuentes.rows.length },
    provincias: { inserted: provincias.inserted, updated: provincias.updated, total: provincias.rows.length },
    departamentos: { inserted: departamentos.inserted, updated: departamentos.updated, total: departamentos.rows.length },
    productos: { inserted: productos.inserted, updated: productos.updated, total: productos.rows.length },
    productos_zonas: { inserted: productos_zonas.inserted, updated: productos_zonas.updated, total: productos_zonas.rows.length },
    procesos: { inserted: procesos.inserted, updated: procesos.updated, total: procesos.rows.length },
    pasos_proceso: { inserted: pasos_proceso.inserted, updated: pasos_proceso.updated, total: pasos_proceso.rows.length },
    conexiones_proceso: { inserted: conexiones_proceso.inserted, updated: conexiones_proceso.updated, total: conexiones_proceso.rows.length },
    empresas: { inserted: empresas.inserted, updated: empresas.updated, total: empresas.rows.length },
    plantas: { inserted: plantas.inserted, updated: plantas.updated, total: plantas.rows.length },
    unidades_planta: { inserted: unidades_planta.inserted, updated: unidades_planta.updated, total: unidades_planta.rows.length },
    vinculos_b2b: { inserted: vinculos_b2b.inserted, updated: vinculos_b2b.updated, total: vinculos_b2b.rows.length },
    produccion: { inserted: produccion.inserted, updated: produccion.updated, total: produccion.rows.length },
    comercio_exterior: { inserted: comercio_exterior.inserted, updated: comercio_exterior.updated, total: comercio_exterior.rows.length },
    pfd_procesos: { inserted: pfd_procesos.inserted, updated: pfd_procesos.updated, total: pfd_procesos.rows.length },
  };

  return {
    spec,
    nextDataset,
    nextPfds: pfd_procesos.rows,
    stats,
    incrementalSql,
    activatedDeptIds,
    errors,
  };
}

// ---------------------------------------------------------------------------
// Sincronización determinista de shards GeoJSON IGN + CACHE_VERSION
// ---------------------------------------------------------------------------

interface GeoShardFeature {
  type: 'Feature';
  properties: { id: string; nombre: string; provincia_id: string; activo: boolean };
  geometry: { type: 'Polygon'; coordinates: Array<Array<[number, number]>> } | { type: 'MultiPolygon'; coordinates: Array<Array<Array<[number, number]>>> };
}

interface GeoShardFile {
  type: 'FeatureCollection';
  provincia_id: string;
  features: GeoShardFeature[];
}

async function syncProvinceShardsActivo(rootDir: string, dataset: AtlasDataset): Promise<string[]> {
  const geoDir = path.join(rootDir, 'public', 'geo', 'provincias');
  const manifestPath = path.join(geoDir, 'manifest.json');
  const manifestRaw = await fs.readFile(manifestPath, 'utf-8');
  const manifest = JSON.parse(manifestRaw) as {
    total_bytes: number;
    provincias: Record<string, { departamentos: number; activos: number; bytes: number; hash: string }>;
  };

  const activeDeptsByProv = new Map<string, Set<string>>();
  for (const d of dataset.departamentos) {
    if (!d.tiene_datos_confiables) continue;
    const set = activeDeptsByProv.get(d.provincia_id) ?? new Set<string>();
    set.add(d.departamento_id);
    activeDeptsByProv.set(d.provincia_id, set);
  }

  const changedProvs: string[] = [];
  for (const prov of dataset.provincias) {
    const shardPath = path.join(geoDir, `${prov.provincia_id}.json`);
    const raw = await fs.readFile(shardPath, 'utf-8');
    const shard = JSON.parse(raw) as GeoShardFile;
    const activeSet = activeDeptsByProv.get(prov.provincia_id) ?? new Set<string>();

    let mutated = false;
    let activosCount = 0;
    for (const feat of shard.features) {
      const shouldBeActive = activeSet.has(feat.properties.id);
      if (shouldBeActive) activosCount++;
      if (feat.properties.activo !== shouldBeActive) {
        feat.properties.activo = shouldBeActive;
        mutated = true;
      }
    }

    if (mutated) {
      const nextJson = JSON.stringify(shard);
      await fs.writeFile(shardPath, nextJson, 'utf-8');
      const nextBytes = Buffer.byteLength(nextJson, 'utf-8');
      if (manifest.provincias[prov.provincia_id]) {
        manifest.provincias[prov.provincia_id].activos = activosCount;
        manifest.provincias[prov.provincia_id].bytes = nextBytes;
        manifest.provincias[prov.provincia_id].hash = sha256Lf(nextJson);
      }
      changedProvs.push(prov.provincia_id);
    }
  }

  if (changedProvs.length > 0) {
    manifest.total_bytes = Object.values(manifest.provincias).reduce((acc, p) => acc + p.bytes, 0);
    await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf-8');

    // Bumpear CACHE_VERSION en src/lib/useProvinceDeptGeo.ts automáticamente
    const hookPath = path.join(rootDir, 'src', 'lib', 'useProvinceDeptGeo.ts');
    const hookSrc = await fs.readFile(hookPath, 'utf-8');
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '') + 't' + Date.now().toString(36).slice(-3);
    const updatedHook = hookSrc.replace(
      /const CACHE_VERSION = '[^']+';/,
      `const CACHE_VERSION = '${stamp}';`
    );
    if (updatedHook !== hookSrc) {
      await fs.writeFile(hookPath, updatedHook, 'utf-8');
    }
  }

  return changedProvs;
}

async function computeFollowUpChecklist(rootDir: string, spec: TandaSpec): Promise<string[]> {
  const hints: string[] = [];

  if (spec.empresas.length > 0) {
    const logosManifestRaw = await fs.readFile(
      path.join(rootDir, 'public', 'logos', 'empresas', 'manifest.json'),
      'utf-8'
    );
    const logosManifest = JSON.parse(logosManifestRaw) as {
      logos?: Record<string, unknown>;
      empresas?: Record<string, unknown>;
    };
    const existingLogos = new Set(Object.keys(logosManifest.logos ?? logosManifest.empresas ?? {}));
    for (const emp of spec.empresas) {
      if (!existingLogos.has(emp.empresa_id)) {
        hints.push(
          `Logo PNG pendiente para "${emp.empresa_id}" -> agregar fuente oficial en scripts/sync-company-logos.ts y correr "npm run data:logos".`
        );
      }
    }
  }

  if (spec.plantas.length > 0) {
    const activitySrc = await fs.readFile(path.join(rootDir, 'src', 'lib', 'plantActivity.ts'), 'utf-8');
    for (const pl of spec.plantas) {
      if (!activitySrc.includes(pl.planta_id)) {
        hints.push(
          `Actividad local pendiente para "${pl.planta_id}" -> registrar especialidad y proceso preferido en src/lib/plantActivity.ts.`
        );
      }
    }
  }

  return hints;
}

async function loadCurrentDataset(rootDir: string): Promise<{ dataset: AtlasDataset; pfds: PfdProceso[] }> {
  const validatedDir = path.join(rootDir, 'data', 'validated');
  const readJson = async <T>(name: string): Promise<T> =>
    JSON.parse(await fs.readFile(path.join(validatedDir, name), 'utf-8')) as T;

  const dataset = AtlasDatasetSchema.parse({
    manifest: await readJson('manifest.json'),
    fuentes: await readJson('fuentes.json'),
    provincias: await readJson('provincias.json'),
    departamentos: await readJson('departamentos.json'),
    productos: await readJson('productos.json'),
    productos_zonas: await readJson('productos_zonas.json'),
    procesos: await readJson('procesos.json'),
    pasos_proceso: await readJson('pasos_proceso.json'),
    conexiones_proceso: await readJson('conexiones_proceso.json'),
    empresas: await readJson('empresas.json'),
    plantas: await readJson('plantas.json'),
    unidades_planta: await readJson('unidades_planta.json'),
    vinculos_b2b: await readJson('vinculos_b2b.json'),
    produccion: await readJson('produccion.json'),
    comercio_exterior: await readJson('comercio_exterior.json'),
  });
  const pfds = PfdDatasetSchema.parse(await readJson('pfd_procesos.json'));
  return { dataset, pfds };
}

async function main() {
  const argv = process.argv.slice(2);
  const specArg = argv.find((a) => !a.startsWith('--'));
  const dryRun = argv.includes('--dry-run');
  const allowExample = argv.includes('--allow-example');
  const emitSqlIdx = argv.indexOf('--emit-sql');
  const emitSqlPath = emitSqlIdx !== -1 ? argv[emitSqlIdx + 1] : null;

  if (!specArg) {
    console.error('Uso: npm run data:ingest -- <ruta-spec.json> [--dry-run] [--emit-sql <salida.sql>]');
    process.exit(1);
  }

  const rootDir = process.cwd();
  const rawSpecText = await fs.readFile(path.resolve(rootDir, specArg), 'utf-8');
  const rawSpec = JSON.parse(rawSpecText) as unknown;

  const { dataset, pfds } = await loadCurrentDataset(rootDir);
  const plan = planTandaIngestion(dataset, pfds, rawSpec, {
    strictRealOverride: allowExample ? false : undefined,
  });

  if (plan.errors.length > 0) {
    console.error(`[data:ingest] ABORTADO (${plan.errors.length} error(es)) — 0 archivos modificados:`);
    for (const err of plan.errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log(`[data:ingest] Tanda "${plan.spec.tanda_id}" — ${plan.spec.descripcion}`);
  for (const [table, st] of Object.entries(plan.stats)) {
    if (st.inserted > 0 || st.updated > 0) {
      console.log(`  · ${table.padEnd(20)} +${st.inserted} nuevas, ~${st.updated} actualizadas (total: ${st.total})`);
    }
  }

  if (emitSqlPath) {
    const outFile = path.resolve(rootDir, emitSqlPath);
    await fs.mkdir(path.dirname(outFile), { recursive: true });
    await fs.writeFile(outFile, plan.incrementalSql, 'utf-8');
    console.log(`[data:ingest] SQL incremental escrito en ${path.relative(rootDir, outFile)}`);
  }

  const followUps = await computeFollowUpChecklist(rootDir, plan.spec);

  if (dryRun) {
    console.log('[data:ingest] DRY-RUN OK — todas las validaciones pasaron sin modificar archivos.');
    if (followUps.length > 0) {
      console.log('\nChecklist de seguimiento post-ingesta:');
      for (const h of followUps) console.log(`  - ${h}`);
    }
    return;
  }

  // Escritura atómica del snapshot validado + seed SQL + shards IGN
  const validatedDir = path.join(rootDir, 'data', 'validated');
  for (const tab of TANDA_TABLES) {
    await fs.writeFile(
      path.join(validatedDir, `${tab}.json`),
      `${JSON.stringify(plan.nextDataset[tab], null, 2)}\n`,
      'utf-8'
    );
  }
  await fs.writeFile(
    path.join(validatedDir, 'pfd_procesos.json'),
    `${JSON.stringify(plan.nextPfds, null, 2)}\n`,
    'utf-8'
  );
  await fs.writeFile(
    path.join(validatedDir, 'manifest.json'),
    `${JSON.stringify(plan.nextDataset.manifest, null, 2)}\n`,
    'utf-8'
  );

  const fullSeedSql = buildSupabaseSeedSql(plan.nextDataset);
  await fs.writeFile(path.join(rootDir, 'supabase', 'seed.sql'), fullSeedSql, 'utf-8');

  const changedShards = await syncProvinceShardsActivo(rootDir, plan.nextDataset);
  if (changedShards.length > 0) {
    console.log(`[data:ingest] Shards IGN actualizados (${changedShards.join(', ')}) + CACHE_VERSION bumpeado.`);
  }

  console.log('[data:ingest] OK — 14 tablas, manifest.json y supabase/seed.sql actualizados.');
  console.log('Siguiente paso: aplicar migración en Supabase y correr "npm run data:validate:strict".');

  if (followUps.length > 0) {
    console.log('\nChecklist de seguimiento post-ingesta:');
    for (const h of followUps) console.log(`  - ${h}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error('[data:ingest] ERROR:', err);
    process.exit(1);
  });
}
