import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import productosData from '../data/validated/productos.json';

const OUT_DIR = path.resolve('public/images/productos');
const MANIFEST_PATH = path.join(OUT_DIR, 'manifest.json');
const TS_OUT_PATH = path.resolve('src/lib/productSpecimens.ts');
const UA = 'AtlasQuimicoArgentino/1.0 (https://atlas-quimico-ar.vercel.app)';
const ARTIFACTS_DIR =
  'C:/Users/Agostina Verri/.gemini/antigravity/brain/c2c5d1fe-a93f-4a4d-a8de-26981535359b';

type Framing = 'cutout' | 'photo';

interface SpecimenSpec {
  framing: Framing;
  alt: string;
  localPath?: string;
  wikimediaTitle?: string;
  sourceLabel: string;
  sourceUrl: string;
}

const SPECIMEN_SOURCES: Record<string, SpecimenSpec> = {
  aluminio: {
    framing: 'cutout',
    alt: 'Lingotes y barras de aluminio primario metálico',
    localPath: `${ARTIFACTS_DIR}/aluminio_1796309060055.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/aluminio',
  },
  litio: {
    framing: 'cutout',
    alt: 'Carbonato de litio grado batería en polvo cristalino blanco',
    localPath: `${ARTIFACTS_DIR}/litio_v2_1796309131898.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/litio',
  },
  urea: {
    framing: 'cutout',
    alt: 'Prills y gránulos blancos de urea fertilizante',
    localPath: `${ARTIFACTS_DIR}/urea_1796309086194.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/urea',
  },
  soja: {
    framing: 'photo',
    alt: 'Granos y aceite crudo de soja del complejo oleaginoso',
    wikimediaTitle: 'File:Soybean Oil (10059657806).jpg',
    sourceLabel: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Soybean_Oil_(10059657806).jpg',
  },
  petroquimica: {
    framing: 'cutout',
    alt: 'Pellets translúcidos de polietileno y resinas petroquímicas',
    localPath: `${ARTIFACTS_DIR}/petroquimica_1796309062316.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/petroquimica',
  },
  biodiesel: {
    framing: 'cutout',
    alt: 'Muestra líquida ámbar de biodiésel FAME en matraz de laboratorio',
    localPath: `${ARTIFACTS_DIR}/biodiesel_1796309076239.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/biodiesel',
  },
  metanol: {
    framing: 'photo',
    alt: 'Muestra de metanol industrial incoloro en frasco de laboratorio',
    wikimediaTitle: 'File:Methanol by Danny S. - 001.JPG',
    sourceLabel: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Methanol_by_Danny_S._-_001.JPG',
  },
  polipropileno: {
    framing: 'photo',
    alt: 'Gránulos y pellets industriales de polipropileno',
    wikimediaTitle: 'File:Pellets di masterbatch carbonato per plastica 2.jpg',
    sourceLabel: 'Wikimedia Commons',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Pellets_di_masterbatch_carbonato_per_plastica_2.jpg',
  },
  'bioetanol-maiz': {
    framing: 'cutout',
    alt: 'Granos de maíz y matraz con bioetanol anhidro',
    localPath: `${ARTIFACTS_DIR}/bioetanol_maiz_1796309073326.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/bioetanol-maiz',
  },
  'bioetanol-cana': {
    framing: 'photo',
    alt: 'Caña de azúcar y matraz Erlenmeyer con bioetanol',
    localPath: `${ARTIFACTS_DIR}/.user_uploaded/media_1796308665533_f62968bb.jpg`,
    sourceLabel: 'Referencia curada Atlas Químico',
    sourceUrl: 'local://curated/bioetanol-cana',
  },
  'soda-solvay': {
    framing: 'cutout',
    alt: 'Carbonato de sodio (soda Solvay) en polvo cristalino blanco',
    localPath: `${ARTIFACTS_DIR}/.user_uploaded/media_1796308678119_abf9e6f9.webp`,
    sourceLabel: 'Referencia curada Atlas Químico',
    sourceUrl: 'local://curated/soda-solvay',
  },
  'cal-industrial': {
    framing: 'photo',
    alt: 'Cal industrial (óxido e hidróxido de calcio) en polvo mineral blanco',
    wikimediaTitle: 'File:Calcium hydroxide.jpg',
    sourceLabel: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Calcium_hydroxide.jpg',
  },
  'oro-plata': {
    framing: 'cutout',
    alt: 'Lingotes metálicos de oro y plata doré',
    localPath: `${ARTIFACTS_DIR}/oro_plata_1796309062418.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/oro-plata',
  },
  'celulosa-kraft': {
    framing: 'cutout',
    alt: 'Láminas y fibra blanqueada de pasta celulósica Kraft',
    localPath: `${ARTIFACTS_DIR}/celulosa_kraft_1796309074840.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/celulosa-kraft',
  },
  'glp-gas-natural': {
    framing: 'cutout',
    alt: 'Esfera de almacenamiento criogénico y llama azul de gas natural / GLP',
    localPath: `${ARTIFACTS_DIR}/glp_gas_natural_1796309088804.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/glp-gas-natural',
  },
  'sal-industrial': {
    framing: 'photo',
    alt: 'Cristales cúbicos de cloruro de sodio (sal industrial)',
    wikimediaTitle: 'File:Sodium chloride crystals.jpg',
    sourceLabel: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sodium_chloride_crystals.jpg',
  },
  'cemento-clinker': {
    framing: 'photo',
    alt: 'Nódulos sinterizados de clinker para cemento Portland',
    wikimediaTitle: 'File:Clinker.jpg',
    sourceLabel: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Clinker.jpg',
  },
  'citricos-limoneno': {
    framing: 'cutout',
    alt: 'Limón fresco y frasco ámbar con aceite esencial y D-limoneno',
    localPath: `${ARTIFACTS_DIR}/citricos_limoneno_1796309084406.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/citricos-limoneno',
  },
  algodon: {
    framing: 'photo',
    alt: 'Capullo abierto de fibra blanca de algodón',
    wikimediaTitle: 'File:Cotton plant 1.jpg',
    sourceLabel: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cotton_plant_1.jpg',
  },
  'resina-colofonia': {
    framing: 'photo',
    alt: 'Fragmentos vítreos ámbar de resina colofonia de pino',
    wikimediaTitle: 'File:Rosin.JPG',
    sourceLabel: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Rosin.JPG',
  },
  'tanino-quebracho': {
    framing: 'cutout',
    alt: 'Extracto pulverizado rojizo de tanino y madera de quebracho colorado',
    localPath: `${ARTIFACTS_DIR}/tanino_quebracho_1796309065369.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/tanino-quebracho',
  },
  'aceite-oliva': {
    framing: 'photo',
    alt: 'Aceitunas frescas y aceite de oliva virgen extra',
    wikimediaTitle: 'File:Oliven V1.jpg',
    sourceLabel: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Oliven_V1.jpg',
  },
  'farmoquimica-ifa': {
    framing: 'photo',
    alt: 'Viales estériles de vidrio para ingredientes farmacéuticos activos (IFA)',
    wikimediaTitle: 'File:Drug vials (8398232857).jpg',
    sourceLabel: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Drug_vials_(8398232857).jpg',
  },
  'galvanizado-caliente': {
    framing: 'photo',
    alt: 'Superficie cristalina de acero galvanizado por inmersión en caliente',
    wikimediaTitle: 'File:Galvanized surface.jpg',
    sourceLabel: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Galvanized_surface.jpg',
  },
  'siderurgia-acero': {
    framing: 'cutout',
    alt: 'Bobina de chapa de acero laminado en caliente y planchón siderúrgico',
    localPath: `${ARTIFACTS_DIR}/siderurgia_acero_1796835486195.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/siderurgia-acero',
  },
};

interface SpecimenEntry {
  productoId: string;
  nombre: string;
  webp: string;
  png: string;
  width: number;
  height: number;
  framing: Framing;
  alt: string;
  sha256: string;
  sourceLabel: string;
  sourceUrl: string;
}

async function fetchWikimediaBuffer(title: string): Promise<{ buf: Buffer; sourceUrl: string }> {
  const api = new URL('https://commons.wikimedia.org/w/api.php');
  api.searchParams.set('action', 'query');
  api.searchParams.set('titles', title);
  api.searchParams.set('prop', 'imageinfo');
  api.searchParams.set('iiprop', 'url|mime');
  api.searchParams.set('iiurlwidth', '640');
  api.searchParams.set('redirects', '1');
  api.searchParams.set('format', 'json');
  const res = await fetch(api.toString(), {
    headers: { 'User-Agent': UA, Accept: 'application/json' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Wikimedia API HTTP ${res.status} for ${title}`);
  const json = (await res.json()) as {
    query?: { pages?: Record<string, { missing?: string; imageinfo?: Array<{ url?: string; thumburl?: string }> }> };
  };
  const page = Object.values(json.query?.pages ?? {}).find((p) => p.missing === undefined);
  const info = page?.imageinfo?.[0];
  if (!info?.url) throw new Error(`Wikimedia file missing: ${title}`);

  for (const url of [info.thumburl, info.url].filter(Boolean) as string[]) {
    const imgRes = await fetch(url, {
      headers: { 'User-Agent': UA, Accept: 'image/*,*/*;q=0.8' },
      signal: AbortSignal.timeout(20000),
    });
    if (imgRes.ok) {
      const buf = Buffer.from(await imgRes.arrayBuffer());
      if (buf.length > 500) {
        return { buf, sourceUrl: info.url.split('?')[0] };
      }
    }
  }
  throw new Error(`Could not download image bytes for ${title}`);
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const entries: Record<string, SpecimenEntry> = {};

  for (const prod of productosData) {
    const id = prod.producto_id;
    const spec = SPECIMEN_SOURCES[id];
    if (!spec) {
      throw new Error(`Falta configuración en SPECIMEN_SOURCES para ${id}`);
    }

    let rawBuf: Buffer;
    let resolvedUrl = spec.sourceUrl;

    if (spec.localPath) {
      rawBuf = await fs.readFile(spec.localPath);
    } else if (spec.wikimediaTitle) {
      console.log(`[specimens] Descargando ${id} desde ${spec.wikimediaTitle}...`);
      const fetched = await fetchWikimediaBuffer(spec.wikimediaTitle);
      rawBuf = fetched.buf;
      resolvedUrl = fetched.sourceUrl;
    } else {
      throw new Error(`Fuente inválida para ${id}`);
    }

    const base = sharp(rawBuf).rotate();
    const resized =
      spec.framing === 'cutout'
        ? base
            .flatten({ background: { r: 255, g: 255, b: 255 } })
            .resize(320, 320, {
              fit: 'contain',
              background: { r: 255, g: 255, b: 255, alpha: 1 },
            })
        : base.resize(320, 320, {
            fit: 'cover',
            position: 'centre',
          });

    const webpBuf = await resized.clone().webp({ quality: 86, effort: 5 }).toBuffer();
    const pngBuf = await resized.clone().png({ compressionLevel: 9 }).toBuffer();

    await fs.writeFile(path.join(OUT_DIR, `${id}.webp`), webpBuf);
    await fs.writeFile(path.join(OUT_DIR, `${id}.png`), pngBuf);

    const hash = 'sha256:' + createHash('sha256').update(webpBuf).digest('hex');

    entries[id] = {
      productoId: id,
      nombre: prod.nombre,
      webp: `/images/productos/${id}.webp`,
      png: `/images/productos/${id}.png`,
      width: 320,
      height: 320,
      framing: spec.framing,
      alt: spec.alt,
      sha256: hash,
      sourceLabel: spec.sourceLabel,
      sourceUrl: resolvedUrl,
    };

    console.log(
      `  -> OK ${id} [${spec.framing}] webp=${(webpBuf.length / 1024).toFixed(1)} KB · png=${(pngBuf.length / 1024).toFixed(1)} KB`
    );
  }

  await fs.writeFile(
    MANIFEST_PATH,
    JSON.stringify(
      {
        updatedAt: new Date().toISOString().slice(0, 10),
        count: Object.keys(entries).length,
        specimens: entries,
      },
      null,
      2
    ) + '\n',
    'utf8'
  );

  const tsContent = `/* Archivo generado por scripts/sync-product-specimens.ts — NO editar a mano */

export type ProductSpecimenFraming = 'cutout' | 'photo';

export interface ProductSpecimenEntry {
  productoId: string;
  nombre: string;
  webp: string;
  png: string;
  width: number;
  height: number;
  framing: ProductSpecimenFraming;
  alt: string;
  sha256: string;
  sourceLabel: string;
  sourceUrl: string;
}

export const PRODUCT_SPECIMENS: Record<string, ProductSpecimenEntry> = ${JSON.stringify(entries, null, 2)};

export function getProductSpecimen(productoId: string | null | undefined): ProductSpecimenEntry | null {
  if (!productoId) return null;
  return PRODUCT_SPECIMENS[productoId] ?? null;
}
`;

  await fs.writeFile(TS_OUT_PATH, tsContent, 'utf8');

  // Hoja de contacto 6x4 para auditoría visual
  const COLS = 6;
  const ROWS = 4;
  const CELL_W = 190;
  const CELL_H = 212;
  const THUMB = 156;
  const composites: sharp.OverlayOptions[] = [];
  const labels: string[] = [];

  for (let i = 0; i < productosData.length; i++) {
    const p = productosData[i];
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const x = col * CELL_W + 17;
    const y = row * CELL_H + 12;
    const thumbBuf = await sharp(path.join(OUT_DIR, `${p.producto_id}.png`))
      .resize(THUMB, THUMB)
      .png()
      .toBuffer();
    composites.push({ input: thumbBuf, left: x, top: y });
    const entry = entries[p.producto_id];
    const safeLabel = `${p.producto_id} (${entry.framing})`.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    labels.push(
      `<rect x="${x - 1}" y="${y - 1}" width="${THUMB + 2}" height="${THUMB + 2}" fill="none" stroke="#cbd5e1" stroke-width="1"/>` +
        `<text x="${col * CELL_W + CELL_W / 2}" y="${y + THUMB + 18}" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#0f172a">${safeLabel}</text>`
    );
  }

  const overlay = Buffer.from(
    `<svg width="${COLS * CELL_W}" height="${ROWS * CELL_H}" xmlns="http://www.w3.org/2000/svg">${labels.join('')}</svg>`
  );

  await sharp({
    create: {
      width: COLS * CELL_W,
      height: ROWS * CELL_H,
      channels: 4,
      background: { r: 244, g: 247, b: 251, alpha: 1 },
    },
  })
    .composite([...composites, { input: overlay, left: 0, top: 0 }])
    .png()
    .toFile(`${ARTIFACTS_DIR}/scratch/specimens_contact_sheet.png`);

  console.log(`\n[data:specimens] Listo: ${Object.keys(entries).length}/24 muestras generadas + hoja de contacto.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
