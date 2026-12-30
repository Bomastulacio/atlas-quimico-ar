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
const WAVE_B_DIR =
  'C:/Users/Agostina Verri/.gemini/antigravity/brain/fce04fa6-29fd-4f7a-86e4-2945e1fccdd3';
const CABA_SPECIMENS_DIR =
  'C:/Users/Agostina Verri/.gemini/antigravity/brain/970c065a-4cb4-48fa-8f4e-14224b4e811e';
const PINTURAS_SPECIMENS_DIR =
  'C:/Users/Agostina Verri/.gemini/antigravity/brain/0584df44-b0e4-4d25-9587-384df29cb703';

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
    framing: 'cutout',
    alt: 'Granos y aceite crudo de soja del complejo oleaginoso',
    localPath: `${WAVE_B_DIR}/specimen_soja_1796856563217.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/soja',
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
    framing: 'cutout',
    alt: 'Muestra de metanol industrial incoloro en matraz de laboratorio',
    localPath: `${WAVE_B_DIR}/specimen_metanol_1796856561639.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/metanol',
  },
  polipropileno: {
    framing: 'cutout',
    alt: 'Gránulos y pellets industriales de polipropileno',
    localPath: `${WAVE_B_DIR}/specimen_polipropileno_1796856571708.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/polipropileno',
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
    framing: 'cutout',
    alt: 'Cal industrial (óxido e hidróxido de calcio) en polvo y terrones calcinados',
    localPath: `${WAVE_B_DIR}/specimen_cal_industrial_1796856568928.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/cal-industrial',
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
  'acido-sulfurico-fosfatados': {
    framing: 'cutout',
    alt: 'Matraz de ácido sulfúrico (H2SO4), cristal de azufre elemental y gránulos de superfosfato simple (SSP)',
    localPath: `${WAVE_B_DIR}/specimen_sulfurico_fosfatados_1796986159947.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/acido-sulfurico-fosfatados',
  },
  'vidrio-industrial': {
    framing: 'cutout',
    alt: 'Placas apiladas de vidrio plano Float y envases industriales de vidrio claro y verde',
    localPath: `${WAVE_B_DIR}/specimen_vidrio_industrial_1796986199488.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/vidrio-industrial',
  },
  'rendering-sebo-oleoquimica': {
    framing: 'cutout',
    alt: 'Vaso de precipitados con sebo bovino industrial clarificado y harina proteica de carne y hueso',
    localPath: `${WAVE_B_DIR}/specimen_rendering_sebo_1797337298422.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/rendering-sebo-oleoquimica',
  },
  'malteria-cerveceria': {
    framing: 'cutout',
    alt: 'Granos y espigas de cebada malteada junto a vaso de borosilicato con mosto y cerveza ámbar clarificada',
    localPath: `${WAVE_B_DIR}/specimen_malteria_cerveceria_1797345569910.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/malteria-cerveceria',
  },
  'lacteos-leche-polvo': {
    framing: 'cutout',
    alt: 'Leche entera en polvo secada por aspersión junto a vaso de borosilicato con leche fluida fresca',
    localPath: `${WAVE_B_DIR}/dairy_milk_powder_specimen_purewhite_1797560356346.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/lacteos-leche-polvo',
  },
  'azucar-cana-cogeneracion': {
    framing: 'cutout',
    alt: 'Cristales de azúcar blanco refinado y demerara junto a bagazo fibroso seco y segmento de caña de azúcar',
    localPath: `${WAVE_B_DIR}/azucar_cana_cogeneracion_whitebg_1797594542433.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/azucar-cana-cogeneracion',
  },
  'yerba-mate-te': {
    framing: 'cutout',
    alt: 'Yerba mate elaborada con palo junto a hojas oxidadas de té negro industrial y hojas frescas de Ilex paraguariensis',
    localPath: `${WAVE_B_DIR}/yerba_mate_black_tea_specimen_white_1797603580097.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/yerba-mate-te',
  },
  'bebidas-analcoholicas': {
    framing: 'cutout',
    alt: 'Botella y vaso de bebida carbonatada con cilindro dosificador de CO2 grado alimenticio',
    localPath: `${CABA_SPECIMENS_DIR}/specimen_bebidas_analcoholicas_1797622044409.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/bebidas-analcoholicas',
  },
  'generacion-termoelectrica': {
    framing: 'cutout',
    alt: 'Modelo en corte de rotor de turbina de gas y vapor en ciclo combinado con serpentines HRSG',
    localPath: `${CABA_SPECIMENS_DIR}/specimen_generacion_termoelectrica_1797622057164.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/generacion-termoelectrica',
  },
  'frigorificos-carnes': {
    framing: 'cutout',
    alt: 'Corte bovino al vacío junto a gancho inoxidable, serpentín evaporador de amoníaco y manómetro de frío industrial',
    localPath: `${CABA_SPECIMENS_DIR}/specimen_frigorificos_carnes_1797627723625.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/frigorificos-carnes',
  },
  'pinturas-recubrimientos': {
    framing: 'cutout',
    alt: 'Lata abierta de pintura azul cobalto junto a polvo de dióxido de titanio (TiO2), disco dispersor dentado Cowles y resina alquídica ámbar',
    localPath: `${PINTURAS_SPECIMENS_DIR}/pinturas_recubrimientos_specimen_whitebg_1798431773478.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/pinturas-recubrimientos',
  },
  'vitivinicultura-mosto-tartarico': {
    framing: 'cutout',
    alt: 'Vaso de laboratorio con vino Malbec rubí, uvas oscuras y cristales blancos de ácido L(+)-tartárico natural',
    localPath: `${PINTURAS_SPECIMENS_DIR}/tartaric_acid_malbec_specimen_1798497527406.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/vitivinicultura-mosto-tartarico',
  },
  'pesca-harina-aceite-omega3': {
    framing: 'cutout',
    alt: 'Vial de vidrio con aceite de pescado Omega-3 dorado, harina proteica pesquera y langostino patagónico',
    localPath: `${CABA_SPECIMENS_DIR}/omega3_fish_oil_fishmeal_specimen_1798498183645.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/pesca-harina-aceite-omega3',
  },
  'lana-lanolina': {
    framing: 'cutout',
    alt: 'Cinta de tops de lana Merino patagónica peinada junto a frasco de vidrio con lanolina ámbar purificada',
    localPath: `${CABA_SPECIMENS_DIR}/patagonian_merino_wool_lanolin_specimen_1798498184288.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/lana-lanolina',
  },
  'ferroaleaciones-carburo-calcio': {
    framing: 'cutout',
    alt: 'Fragmentos metálicos cristalinos de ferrosilicio (FeSi 75%) junto a carburo de calcio (CaC2) y cuarzo blanco',
    localPath: `${CABA_SPECIMENS_DIR}/ferrosilicon_calcium_carbide_specimen_1798498198342.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/ferroaleaciones-carburo-calcio',
  },
  'arroz-cogeneracion': {
    framing: 'cutout',
    alt: 'Espigas y granos de arroz cáscara paddy, arroz blanco pulido y arroz parboilizado junto a cáscara dorada biomasa',
    localPath: `${CABA_SPECIMENS_DIR}/rice_specimen_atlas_v3_1798498319404.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/arroz-cogeneracion',
  },
  'quimica-rio-tercero': {
    framing: 'cutout',
    alt: 'Matraces de laboratorio con peróxido de hidrógeno (H2O2) efervescente, solución de policloruro de aluminio (PAC) y lentejas de soda cáustica (NaOH)',
    localPath: `${CABA_SPECIMENS_DIR}/chemical_specimens_h2o2_pac_naoh_1798498184586.jpg`,
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/quimica-rio-tercero',
  },
  'jugos-alto-valle-aromas': {
    framing: 'photo',
    alt: 'Sidra de manzana y jugo clarificado de manzana del Alto Valle',
    wikimediaTitle: 'File:Cider and apple juice.jpg',
    sourceLabel: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cider_and_apple_juice.jpg',
  },
  'boratos-acido-borico': {
    framing: 'cutout',
    alt: 'Cristales monoclínicos de bórax, escamas blancas de ácido bórico y mineral fibroso de ulexita',
    localPath: 'C:/Users/Agostina Verri/.gemini/antigravity/brain/0903737d-e99a-41cf-9bc3-a39ceee46164/boratos_acido_borico_specimen_1798551813776.jpg',
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/boratos-acido-borico',
  },
  'mani-aceite-cogeneracion': {
    framing: 'cutout',
    alt: 'Vainas de maní con cáscara, granos blancheados, vaso de laboratorio con aceite ámbar de maní y cáscaras secas para biomasa',
    localPath: 'C:/Users/Agostina Verri/.gemini/antigravity/brain/a8a2edbb-b4b7-4bc0-994b-865b756a2f04/specimen_mani_aceite_cogeneracion_1798551827246.jpg',
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/mani-aceite-cogeneracion',
  },
  'textil-tintoreria-acabado': {
    framing: 'cutout',
    alt: 'Conos de hilado de algodón teñidos con índigo y colorantes reactivos, muestras de denim y gabardina acabada junto a vaso de laboratorio con baño de peróxido de hidrógeno',
    localPath:
      'C:/Users/Agostina Verri/.gemini/antigravity/scratch/teamwork_tmp/02cc380c-2ad6-4131-9e62-7954f42b19e0/track1_textil/textil_tintoreria_acabado_specimen.jpg',
    sourceLabel: 'Estudio Atlas Químico',
    sourceUrl: 'local://studio/textil-tintoreria-acabado',
  },
  'ciclo-nuclear-quimico': {
    framing: 'cutout',
    alt: 'Haces de elementos combustibles nucleares PHWR/CANDU de pastillas UO2 en vainas de Zircaloy',
    wikimediaTitle: 'File:CANDU fuel bundles.jpg',
    sourceLabel: 'Wikimedia Commons (AECL)',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:CANDU_fuel_bundles.jpg',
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
  const refreshRemote = process.argv.includes('--refresh-remote');
  await fs.mkdir(OUT_DIR, { recursive: true });
  let prevManifest: Record<string, SpecimenEntry> = {};
  try {
    const raw = JSON.parse(await fs.readFile(MANIFEST_PATH, 'utf8')) as {
      specimens?: Record<string, SpecimenEntry>;
    };
    prevManifest = raw.specimens ?? {};
  } catch {
    prevManifest = {};
  }
  const entries: Record<string, SpecimenEntry> = {};

  for (const prod of productosData) {
    const id = prod.producto_id;
    const spec = SPECIMEN_SOURCES[id];
    if (!spec) {
      throw new Error(`Falta configuración en SPECIMEN_SOURCES para ${id}`);
    }

    const existingWebpPath = path.join(OUT_DIR, `${id}.webp`);
    const existingPngPath = path.join(OUT_DIR, `${id}.png`);
    const prev = prevManifest[id];

    let rawBuf: Buffer | null = null;
    let resolvedUrl = spec.sourceUrl;

    if (spec.localPath) {
      try {
        rawBuf = await fs.readFile(spec.localPath);
      } catch {
        if (prev && (await fs.stat(existingWebpPath).catch(() => null))) {
          entries[id] = { ...prev, nombre: prod.nombre, alt: spec.alt, framing: spec.framing };
          console.log(`  -> CACHE ${id} [${spec.framing}] (archivo local fuente no presente, preservando dist)`);
          continue;
        }
        throw new Error(`No existe archivo local ${spec.localPath} para ${id}`);
      }
    } else if (spec.wikimediaTitle) {
      if (!refreshRemote && prev && (await fs.stat(existingWebpPath).catch(() => null)) && (await fs.stat(existingPngPath).catch(() => null))) {
        entries[id] = { ...prev, nombre: prod.nombre, alt: spec.alt, framing: spec.framing };
        console.log(`  -> CACHE ${id} [${spec.framing}] (Wikimedia preservado sin red)`);
        continue;
      }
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

  // Hoja de contacto 6xN para auditoría visual
  const COLS = 6;
  const ROWS = Math.ceil(productosData.length / COLS);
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

  const contactSheetPath = `${CABA_SPECIMENS_DIR}/scratch/specimens_contact_sheet.png`;
  await fs.mkdir(path.dirname(contactSheetPath), { recursive: true });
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
    .toFile(contactSheetPath);

  console.log(`\n[data:specimens] Listo: ${Object.keys(entries).length}/${productosData.length} muestras generadas + hoja de contacto.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
