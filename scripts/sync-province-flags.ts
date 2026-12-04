import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import provinciasData from '../data/validated/provincias.json';

const OUT_DIR = path.resolve('public/banderas/provincias');
const MANIFEST_PATH = path.join(OUT_DIR, 'manifest.json');
const TS_OUT_PATH = path.resolve('src/lib/provinceFlags.ts');
const UA = 'AtlasQuimicoArgentino/1.0 (https://atlas-quimico-ar.vercel.app)';

const WIKIMEDIA_FLAGS: Record<string, string[]> = {
  '02': [
    'File:Bandera de la Ciudad de Buenos Aires.svg',
    'File:Flag of Buenos Aires.svg',
  ],
  '06': [
    'File:Bandera de la Provincia de Buenos Aires.svg',
    'File:Flag of Buenos Aires Province.svg',
  ],
  '10': [
    'File:Bandera de la Provincia de Catamarca.svg',
    'File:Flag of Catamarca Province.svg',
  ],
  '14': [
    'File:Bandera de la Provincia de Córdoba 2014.svg',
    'File:Bandera de la Provincia de Córdoba.svg',
    'File:Flag of Córdoba province in Argentina.svg',
  ],
  '18': [
    'File:Bandera de la Provincia de Corrientes.svg',
    'File:Flag of Corrientes.svg',
  ],
  '22': [
    'File:Bandera de la Provincia del Chaco.svg',
    'File:Flag of Chaco.svg',
  ],
  '26': [
    'File:Bandera de la Provincia del Chubut.svg',
    'File:Flag of Chubut.svg',
  ],
  '30': [
    'File:Bandera de la Provincia de Entre Ríos.svg',
    'File:Flag of Entre Ríos.svg',
  ],
  '34': [
    'File:Bandera de la Provincia de Formosa.svg',
    'File:Flag of Formosa.svg',
  ],
  '38': [
    'File:Bandera de la Provincia de Jujuy.svg',
    'File:Flag of Jujuy.svg',
  ],
  '42': [
    'File:Bandera de la Provincia de La Pampa.svg',
    'File:Flag of La Pampa.svg',
  ],
  '46': [
    'File:Bandera de la Provincia de La Rioja.svg',
    'File:Flag of La Rioja (Argentina).svg',
  ],
  '50': [
    'File:Bandera de la Provincia de Mendoza.svg',
    'File:Flag of Mendoza.svg',
  ],
  '54': [
    'File:Bandera de la Provincia de Misiones.svg',
    'File:Flag of Misiones.svg',
  ],
  '58': [
    'File:Bandera de la Provincia del Neuquen.svg',
    'File:Bandera de la Provincia del Neuquén.svg',
    'File:Flag of Neuquén.svg',
  ],
  '62': [
    'File:Bandera de la Provincia del Río Negro.svg',
    'File:Bandera de la Provincia de Río Negro.svg',
    'File:Flag of Río Negro.svg',
  ],
  '66': [
    'File:Bandera de la Provincia de Salta.svg',
    'File:Flag of Salta.svg',
  ],
  '70': [
    'File:Bandera de la Provincia de San Juan.svg',
    'File:Flag of San Juan (Argentina).svg',
  ],
  '74': [
    'File:Bandera de la Provincia de San Luis.svg',
    'File:Flag of San Luis.svg',
  ],
  '78': [
    'File:Bandera de la Provincia de Santa Cruz.svg',
    'File:Flag of Santa Cruz Province (Argentina).svg',
  ],
  '82': [
    'File:Bandera de la Provincia de Santa Fe.svg',
    'File:Flag of Santa Fe.svg',
  ],
  '86': [
    'File:Bandera de la Provincia de Santiago del Estero.svg',
    'File:Flag of Santiago del Estero.svg',
  ],
  '90': [
    'File:Bandera de la Provincia de Tucumán.svg',
    'File:Flag of Tucumán.svg',
  ],
  '94': [
    'File:Bandera de la Provincia de Tierra del Fuego.svg',
    'File:Flag of Tierra del Fuego province in Argentina.svg',
  ],
};

interface FlagEntry {
  provinciaId: string;
  nombre: string;
  src: string;
  width: number;
  height: number;
  sha256: string;
  sourceUrl: string;
}

async function resolveWikimediaFlag(titles: string[]): Promise<{ sourceUrl: string; fetchUrl: string } | null> {
  for (const title of titles) {
    try {
      const api = new URL('https://commons.wikimedia.org/w/api.php');
      api.searchParams.set('action', 'query');
      api.searchParams.set('titles', title);
      api.searchParams.set('prop', 'imageinfo');
      api.searchParams.set('iiprop', 'url|mime');
      api.searchParams.set('iiurlwidth', '320');
      api.searchParams.set('redirects', '1');
      api.searchParams.set('format', 'json');
      const res = await fetch(api.toString(), {
        headers: { 'User-Agent': UA, Accept: 'application/json' },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) continue;
      const json = (await res.json()) as {
        query?: {
          pages?: Record<string, { missing?: string; imageinfo?: Array<{ url?: string; thumburl?: string }> }>;
        };
      };
      const pages = Object.values(json.query?.pages ?? {});
      for (const page of pages) {
        if (page.missing !== undefined) continue;
        const info = page.imageinfo?.[0];
        if (info?.url) {
          return {
            sourceUrl: info.url.split('?')[0],
            fetchUrl: info.thumburl || info.url,
          };
        }
      }
    } catch {
      // Try next title
    }
  }
  return null;
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const entries: Record<string, FlagEntry> = {};
  const missing: string[] = [];

  for (const prov of provinciasData) {
    const id = prov.provincia_id;
    const candidates = WIKIMEDIA_FLAGS[id] ?? [];
    console.log(`[flags] Resolviendo ${id} (${prov.nombre})...`);
    const resolved = await resolveWikimediaFlag(candidates);
    if (!resolved) {
      console.error(`  -> FALTANTE: ${id} ${prov.nombre}`);
      missing.push(id);
      continue;
    }

    let rawBuf: Buffer | null = null;
    for (const url of [resolved.fetchUrl, resolved.sourceUrl]) {
      try {
        const res = await fetch(url, {
          headers: { 'User-Agent': UA, Accept: 'image/*,*/*;q=0.8' },
          signal: AbortSignal.timeout(20000),
        });
        if (!res.ok) continue;
        rawBuf = Buffer.from(await res.arrayBuffer());
        if (rawBuf.length > 200) break;
      } catch {
        // retry with fallback url
      }
    }

    if (!rawBuf) {
      console.error(`  -> ERROR DESCARGA: ${id}`);
      missing.push(id);
      continue;
    }

    // Normalizar a 96x64 (3:2 exacto, nítido en Retina 2x para mostrar a 24x16..48x32)
    // - 38 (Jujuy) es más alta que 3:2 sobre paño blanco: fit contain sobre blanco para no cortar el escudo.
    // - 50 (Mendoza) es vertical con mitad superior blanca y mitad inferior celeste: extender el paño bicolor.
    // - 86 (Santiago del Estero) es 2.5:1 con franjas celestes en los bordes: fit fill para preservar las franjas celestes.
    let pngBuf: Buffer;
    if (id === '38') {
      pngBuf = await sharp(rawBuf, { density: 240 })
        .resize(96, 64, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
        .png({ compressionLevel: 9, palette: false })
        .toBuffer();
    } else if (id === '50') {
      const mendozaEmblem = await sharp(rawBuf, { density: 240 })
        .resize(96, 64, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();
      const mendozaBg = Buffer.from(
        `<svg width="96" height="64" xmlns="http://www.w3.org/2000/svg">` +
          `<rect x="0" y="0" width="96" height="32" fill="#FFFFFF"/>` +
          `<rect x="0" y="32" width="96" height="32" fill="#75AADB"/>` +
          `</svg>`
      );
      pngBuf = await sharp(mendozaBg)
        .composite([{ input: mendozaEmblem, left: 0, top: 0 }])
        .png({ compressionLevel: 9, palette: false })
        .toBuffer();
    } else if (id === '86') {
      pngBuf = await sharp(rawBuf, { density: 240 })
        .resize(96, 64, { fit: 'fill' })
        .png({ compressionLevel: 9, palette: false })
        .toBuffer();
    } else {
      pngBuf = await sharp(rawBuf, { density: 240 })
        .resize(96, 64, { fit: 'cover', position: 'centre' })
        .png({ compressionLevel: 9, palette: false })
        .toBuffer();
    }

    const outPath = path.join(OUT_DIR, `${id}.png`);
    await fs.writeFile(outPath, pngBuf);
    const hash = 'sha256:' + createHash('sha256').update(pngBuf).digest('hex');

    entries[id] = {
      provinciaId: id,
      nombre: prov.nombre,
      src: `/banderas/provincias/${id}.png`,
      width: 96,
      height: 64,
      sha256: hash,
      sourceUrl: resolved.sourceUrl,
    };
    console.log(`  -> OK 96x64 (${pngBuf.length} B) · ${resolved.sourceUrl.slice(0, 72)}`);
  }

  await fs.writeFile(
    MANIFEST_PATH,
    JSON.stringify({ updatedAt: new Date().toISOString().slice(0, 10), count: Object.keys(entries).length, flags: entries }, null, 2) + '\n',
    'utf8'
  );

  const tsContent = `/* Archivo generado por scripts/sync-province-flags.ts — NO editar a mano */

export interface ProvinceFlagEntry {
  provinciaId: string;
  nombre: string;
  src: string;
  width: number;
  height: number;
  sha256: string;
  sourceUrl: string;
}

export const PROVINCE_FLAGS: Record<string, ProvinceFlagEntry> = ${JSON.stringify(entries, null, 2)};

export function getProvinceFlag(provinciaId: string | null | undefined): ProvinceFlagEntry | null {
  if (!provinciaId) return null;
  return PROVINCE_FLAGS[provinciaId] ?? null;
}
`;
  await fs.writeFile(TS_OUT_PATH, tsContent, 'utf8');

  console.log(`\n[data:flags] Listo: ${Object.keys(entries).length}/24 banderas PNG. Faltantes: ${missing.length}`);
  if (missing.length > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
