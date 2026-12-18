import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { AtlasDatasetSchema, PfdDatasetSchema, validateDatasetIntegrity } from '../src/schemas';

const VALIDATED_DIR = path.join(process.cwd(), 'data', 'validated');

const TABS = [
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

function sha256(content: string): string {
  const normalized = content.replace(/\r\n/g, '\n');
  return `sha256:${crypto.createHash('sha256').update(normalized).digest('hex')}`;
}

async function readJsonFile(fileName: string): Promise<{ raw: string; data: unknown }> {
  const fullPath = path.join(VALIDATED_DIR, fileName);
  const raw = await fs.readFile(fullPath, 'utf-8');
  return { raw, data: JSON.parse(raw) };
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const strictReal = args.has('--strict-real') || process.env.DATA_STRICT_REAL === 'true';

  const manifestFile = await readJsonFile('manifest.json');
  const candidate: Record<string, unknown> = {
    manifest: manifestFile.data,
  };

  const hashMismatches: string[] = [];
  const manifestObj = manifestFile.data as {
    tablas?: Record<string, { registros: number; hash: string }>;
  };

  for (const tab of TABS) {
    const { raw, data } = await readJsonFile(`${tab}.json`);
    candidate[tab] = data;

    const actualHash = sha256(raw);
    const expectedHash = manifestObj.tablas?.[tab]?.hash;
    if (!expectedHash) {
      hashMismatches.push(`Falta entrada en manifest.json para la tabla "${tab}"`);
    } else if (actualHash !== expectedHash) {
      hashMismatches.push(
        `Hash alterado en "${tab}.json": esperado ${expectedHash}, actual ${actualHash}. Regenerar con npm run data:sync:supabase o npm run data:ingest.`
      );
    }
  }

  if (hashMismatches.length > 0) {
    console.error('[data:validate] ERROR de integridad de archivos:');
    for (const m of hashMismatches) console.error(`  - ${m}`);
    process.exit(1);
  }

  const parsed = AtlasDatasetSchema.safeParse(candidate);
  if (!parsed.success) {
    console.error('[data:validate] ERROR de esquema Zod:');
    for (const issue of parsed.error.issues) {
      console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
    }
    process.exit(1);
  }

  const integrity = validateDatasetIntegrity(parsed.data, { strictReal });
  if (!integrity.ok) {
    console.error('[data:validate] ERROR de integridad referencial / política de datos:');
    for (const err of integrity.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  // Validación del snapshot PFD ISO 10628 (integridad con procesos, productos y fuentes)
  const pfdFile = await readJsonFile('pfd_procesos.json');
  const pfdParsed = PfdDatasetSchema.safeParse(pfdFile.data);
  if (!pfdParsed.success) {
    console.error('[data:validate] ERROR de esquema en pfd_procesos.json:');
    for (const issue of pfdParsed.error.issues) {
      console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
    }
    process.exit(1);
  }
  const procIds = new Set(parsed.data.procesos.map((p) => p.proceso_id));
  const prodIds = new Set(parsed.data.productos.map((p) => p.producto_id));
  const fuenteIds = new Set(parsed.data.fuentes.map((f) => f.fuente_id));
  const pfdErrors: string[] = [];
  for (const pfd of pfdParsed.data) {
    if (!procIds.has(pfd.proceso_id)) pfdErrors.push(`PFD proceso_id inexistente: ${pfd.proceso_id}`);
    if (!prodIds.has(pfd.producto_id)) pfdErrors.push(`PFD producto_id inexistente: ${pfd.producto_id}`);
    if (pfd.canvas_width !== 1880 || pfd.canvas_height !== 760) {
      pfdErrors.push(
        `PFD ${pfd.proceso_id}: lienzo ${pfd.canvas_width}x${pfd.canvas_height} fuera del estándar 1880x760`
      );
    }
    for (const sec of pfd.secciones) {
      if (
        sec.x < 224 ||
        sec.x + sec.width > pfd.canvas_width - 224 ||
        sec.y < 36 ||
        sec.y + sec.height > pfd.canvas_height - 36
      ) {
        pfdErrors.push(
          `PFD ${pfd.proceso_id} sección "${sec.area_id}" (${sec.x}..${sec.x + sec.width}, ${sec.y}..${sec.y + sec.height}) invade columnas de Límite de Batería o bordes`
        );
      }
    }
    const lbInCount = pfd.limites_bateria.filter((l) => l.lado === 'entrada').length;
    const lbOutCount = pfd.limites_bateria.filter((l) => l.lado === 'salida').length;
    if (lbInCount > 5 || lbOutCount > 5) {
      pfdErrors.push(
        `PFD ${pfd.proceso_id}: exceso de tarjetas de Límite de Batería (entradas=${lbInCount}, salidas=${lbOutCount}, máx=5)`
      );
    }
    const eqByTag = new Map(pfd.equipos.map((e) => [e.tag, e]));
    const inDeg = new Map(pfd.equipos.map((e) => [e.tag, 0]));
    const outDeg = new Map(pfd.equipos.map((e) => [e.tag, 0]));
    const corNums = new Set<number>();

    for (const eq of pfd.equipos) {
      if (!fuenteIds.has(eq.fuente_id)) {
        pfdErrors.push(`PFD ${pfd.proceso_id} equipo ${eq.tag}: fuente_id inexistente "${eq.fuente_id}"`);
      }
      if (eq.x < 228 || eq.x > pfd.canvas_width - 228) {
        pfdErrors.push(
          `PFD ${pfd.proceso_id} equipo ${eq.tag} (x=${eq.x}) invade columnas de Límite de Batería`
        );
      }
      if (eq.condicion_critica && eq.condicion_critica.length > 56) {
        pfdErrors.push(
          `PFD ${pfd.proceso_id} equipo ${eq.tag}: condicion_critica de ${eq.condicion_critica.length} caracteres supera el máximo permitido (56)`
        );
      }
    }
    for (const cor of pfd.corrientes) {
      if (corNums.has(cor.numero)) {
        pfdErrors.push(`PFD ${pfd.proceso_id}: corriente duplicada <${cor.numero}>`);
      }
      corNums.add(cor.numero);
      if (!fuenteIds.has(cor.fuente_id)) {
        pfdErrors.push(`PFD ${pfd.proceso_id} corriente <${cor.numero}>: fuente_id inexistente "${cor.fuente_id}"`);
      }
      if (cor.origen_tag !== null) {
        const origEq = eqByTag.get(cor.origen_tag);
        if (!origEq) {
          pfdErrors.push(`PFD ${pfd.proceso_id} corriente <${cor.numero}>: origen_tag inexistente "${cor.origen_tag}"`);
        } else {
          outDeg.set(cor.origen_tag, (outDeg.get(cor.origen_tag) ?? 0) + 1);
          const dStart = Math.hypot(cor.puntos[0][0] - origEq.x, cor.puntos[0][1] - origEq.y);
          if (dStart > 105) {
            pfdErrors.push(`PFD ${pfd.proceso_id} corriente <${cor.numero}>: inicio a ${Math.round(dStart)}px de ${origEq.tag}`);
          }
        }
      }
      if (cor.destino_tag !== null) {
        const destEq = eqByTag.get(cor.destino_tag);
        if (!destEq) {
          pfdErrors.push(`PFD ${pfd.proceso_id} corriente <${cor.numero}>: destino_tag inexistente "${cor.destino_tag}"`);
        } else {
          inDeg.set(cor.destino_tag, (inDeg.get(cor.destino_tag) ?? 0) + 1);
          const lastPt = cor.puntos[cor.puntos.length - 1];
          const dEnd = Math.hypot(lastPt[0] - destEq.x, lastPt[1] - destEq.y);
          if (dEnd > 105) {
            pfdErrors.push(`PFD ${pfd.proceso_id} corriente <${cor.numero}>: fin a ${Math.round(dEnd)}px de ${destEq.tag}`);
          }
        }
      }
    }
    for (const eq of pfd.equipos) {
      const incoming = inDeg.get(eq.tag) ?? 0;
      const outgoing = outDeg.get(eq.tag) ?? 0;
      if (incoming === 0 || outgoing === 0) {
        pfdErrors.push(
          `PFD ${pfd.proceso_id} equipo ${eq.tag} ("${eq.nombre}") desconectado: ${incoming} entradas, ${outgoing} salidas`
        );
      }
    }
    for (const lb of pfd.limites_bateria) {
      if (!fuenteIds.has(lb.fuente_id)) {
        pfdErrors.push(`PFD ${pfd.proceso_id} limite ${lb.id}: fuente_id inexistente "${lb.fuente_id}"`);
      }
      if (lb.corriente_num !== null && !corNums.has(lb.corriente_num)) {
        pfdErrors.push(`PFD ${pfd.proceso_id} limite ${lb.id}: corriente_num inexistente <${lb.corriente_num}>`);
      }
    }
  }
  if (pfdErrors.length > 0) {
    console.error('[data:validate] ERROR de integridad referencial en pfd_procesos.json:');
    for (const e of pfdErrors) console.error(`  - ${e}`);
    process.exit(1);
  }

  // Invariantes territoriales y geométricos (propiedades 24/24 sobre shards IGN + productos_zonas)
  type Ring = Array<[number, number]>;
  interface ShardFeature {
    properties: { id: string; nombre: string; provincia_id: string; activo: boolean };
    geometry: { type: 'Polygon'; coordinates: Ring[] } | { type: 'MultiPolygon'; coordinates: Ring[][] };
  }
  const pointInRing = (lon: number, lat: number, ring: Ring): boolean => {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i]!;
      const [xj, yj] = ring[j]!;
      if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-15) + xi) {
        inside = !inside;
      }
    }
    return inside;
  };
  const distPointToSeg = (px: number, py: number, ax: number, ay: number, bx: number, by: number): number => {
    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    const t = lenSq === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  };
  const pointInOrNearFeature = (lon: number, lat: number, feat: ShardFeature, tolDeg = 0.035): boolean => {
    const polys = feat.geometry.type === 'Polygon' ? [feat.geometry.coordinates] : feat.geometry.coordinates;
    for (const poly of polys) {
      if (poly.length > 0 && pointInRing(lon, lat, poly[0]!)) {
        const inHole = poly.slice(1).some((hole) => pointInRing(lon, lat, hole));
        if (!inHole) return true;
      }
    }
    // Tolerancia acotada para plantas costeras/portuarias ante simplificación Douglas-Peucker
    for (const poly of polys) {
      for (const ring of poly) {
        for (let i = 0; i < ring.length - 1; i++) {
          const [ax, ay] = ring[i]!;
          const [bx, by] = ring[i + 1]!;
          if (distPointToSeg(lon, lat, ax, ay, bx, by) <= tolDeg) return true;
        }
      }
    }
    return false;
  };

  const geoErrors: string[] = [];
  const activeDeptIds = new Set(parsed.data.departamentos.map((d) => d.departamento_id));
  const shardFeaturesByDept = new Map<string, ShardFeature>();
  const shardsDir = path.join(process.cwd(), 'public', 'geo', 'provincias');

  for (const prov of parsed.data.provincias) {
    const shardRaw = await fs.readFile(path.join(shardsDir, `${prov.provincia_id}.json`), 'utf-8');
    const shard = JSON.parse(shardRaw) as { features: ShardFeature[] };
    for (const feat of shard.features) {
      shardFeaturesByDept.set(feat.properties.id, feat);
      const expectedActive = activeDeptIds.has(feat.properties.id);
      if (feat.properties.activo !== expectedActive) {
        geoErrors.push(
          `Shard ${prov.provincia_id}.json depto ${feat.properties.id} ("${feat.properties.nombre}"): activo=${feat.properties.activo}, esperado=${expectedActive}`
        );
      }
    }
  }

  // Invariante 1:1 plantas -> productos_zonas y point-in-polygon WGS84
  // Concesiones mineras en límite interdepartamental patagónico con tolerancia documentada <= 0.12° (~13 km)
  const BORDER_CONCESSION_ALLOWLIST = new Set(['cerro-vanguardia-san-julian']);
  const pzKeys = new Set(
    parsed.data.productos_zonas
      .filter((z) => z.departamento_id)
      .map((z) => `${z.producto_id}::${z.departamento_id}`)
  );
  for (const pl of parsed.data.plantas) {
    if (pl.departamento_id) {
      if (!pzKeys.has(`${pl.producto_id}::${pl.departamento_id}`)) {
        geoErrors.push(
          `Planta "${pl.planta_id}" sin vínculo (${pl.producto_id}, ${pl.departamento_id}) en productos_zonas`
        );
      }
      const feat = shardFeaturesByDept.get(pl.departamento_id);
      const tolDeg = BORDER_CONCESSION_ALLOWLIST.has(pl.planta_id) ? 0.12 : 0.035;
      if (!feat) {
        geoErrors.push(`Planta "${pl.planta_id}": departamento_id "${pl.departamento_id}" no existe en shards IGN`);
      } else if (pl.lat !== null && pl.lon !== null && !pointInOrNearFeature(pl.lon, pl.lat, feat, tolDeg)) {
        geoErrors.push(
          `Planta "${pl.planta_id}" (${pl.lat}, ${pl.lon}) cae fuera del polígono IGN de ${pl.departamento_id} ("${feat.properties.nombre}")`
        );
      }
    }
  }

  if (geoErrors.length > 0) {
    console.error('[data:validate] ERROR de invariantes territoriales / geométricos:');
    for (const e of geoErrors) console.error(`  - ${e}`);
    process.exit(1);
  }

  const totalTablas = TABS.length;
  console.log(
    `[data:validate] OK — ${totalTablas} tablas, ${parsed.data.provincias.length} provincias (24 shards IGN), ${parsed.data.productos.length} productos, ${parsed.data.plantas.length} plantas (point-in-polygon OK), ${pfdParsed.data.length} PFDs ISO 10628, modo=${
      parsed.data.manifest.es_ejemplo ? 'EJEMPLO' : 'OFICIAL'
    }${strictReal ? ' (strict-real)' : ''}.`
  );
}

main().catch((err) => {
  console.error('[data:validate] FALLO CRÍTICO:', err);
  process.exit(1);
});
