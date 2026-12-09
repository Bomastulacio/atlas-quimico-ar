import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  AtlasDatasetSchema,
  CuitSchema,
  PfdDatasetSchema,
  isValidArgentineCuit,
  type AtlasDataset,
  type PfdProceso,
} from '../../schemas';
import { planTandaIngestion } from '../../../scripts/ingest-tanda';
import { extractSecFilingMeta, isSignificantNameDrift } from '../../../scripts/atlas-watchdog';

const VALIDATED_DIR = path.resolve(process.cwd(), 'data', 'validated');

function loadSnapshot(): { dataset: AtlasDataset; pfds: PfdProceso[] } {
  const readJson = (name: string) =>
    JSON.parse(fs.readFileSync(path.join(VALIDATED_DIR, name), 'utf-8'));

  const dataset = AtlasDatasetSchema.parse({
    manifest: readJson('manifest.json'),
    fuentes: readJson('fuentes.json'),
    provincias: readJson('provincias.json'),
    departamentos: readJson('departamentos.json'),
    productos: readJson('productos.json'),
    productos_zonas: readJson('productos_zonas.json'),
    procesos: readJson('procesos.json'),
    pasos_proceso: readJson('pasos_proceso.json'),
    conexiones_proceso: readJson('conexiones_proceso.json'),
    empresas: readJson('empresas.json'),
    plantas: readJson('plantas.json'),
    unidades_planta: readJson('unidades_planta.json'),
    vinculos_b2b: readJson('vinculos_b2b.json'),
    produccion: readJson('produccion.json'),
    comercio_exterior: readJson('comercio_exterior.json'),
  });
  const pfds = PfdDatasetSchema.parse(readJson('pfd_procesos.json'));
  return { dataset, pfds };
}

describe('CUIT argentino módulo 11 (tipo de refinamiento)', () => {
  it('acepta CUITs reales verificados y rechaza dígitos verificadores alterados', () => {
    expect(isValidArgentineCuit('30-54668997-9')).toBe(true); // YPF S.A.
    expect(isValidArgentineCuit('30-51688824-1')).toBe(true); // Ternium Argentina
    expect(isValidArgentineCuit('30-50672680-4')).toBe(true); // Signar Energy
    expect(isValidArgentineCuit('30-51688824-2')).toBe(false);
    expect(CuitSchema.safeParse('30-51688824-2').success).toBe(false);
  });
});

describe('planTandaIngestion (motor determinista de ingesta)', () => {
  const { dataset, pfds } = loadSnapshot();
  const dummyHash = 'sha256:' + 'a'.repeat(64);
  const makeProv = (
    fuente_id: string,
    confianza: 'alta' | 'media' | 'baja' | 'ejemplo' = 'alta'
  ) => ({
    anio: 2025,
    fuente_id,
    fuente: 'Fuente oficial verificada',
    url: 'https://www.indec.gob.ar/test',
    fecha_descarga: '2026-12-09',
    hash: dummyHash,
    cita_ubicacion: 'Tabla 3, pág. 12',
    confianza,
  });

  it('bloquea registros con confianza="ejemplo" en modo strict_real', () => {
    const plan = planTandaIngestion(dataset, pfds, {
      tanda_id: 'test-ejemplo',
      descripcion: 'Intento con confianza ejemplo',
      fuentes: [
        {
          fuente_id: 'test-fuente-ejemplo',
          nombre: 'Fuente de prueba',
          organismo: 'Organismo Test',
          tipo: 'oficial',
          url: 'https://datos.gob.ar/test',
          fecha_descarga: '2026-12-09',
          hash: dummyHash,
          archivo_raw: null,
          notas: null,
        },
      ],
      empresas: [
        {
          empresa_id: 'empresa-test-ejemplo',
          razon_social: 'Empresa Ejemplo S.A.',
          cuit: '30-51688824-1',
          empresa_matriz_id: null,
          rol_societario: 'operadora_industrial',
          participacion_matriz_pct: null,
          tipo_capital: 'nacional',
          sitio_web_oficial: 'https://datos.gob.ar',
          hechos_verificables: 'Hecho verificable de prueba para contrato estrictamente real.',
          procedencia: makeProv('test-fuente-ejemplo', 'ejemplo'),
        },
      ],
    });

    expect(plan.errors.some((e) => e.includes('[strictReal]'))).toBe(true);
  });

  it('bloquea una planta nueva sin vínculo correspondiente en productos_zonas', () => {
    const prov = makeProv('test-fuente-zona', 'alta');
    const plan = planTandaIngestion(dataset, pfds, {
      tanda_id: 'test-sin-zona',
      descripcion: 'Planta sin productos_zonas asociado',
      fuentes: [
        {
          fuente_id: 'test-fuente-zona',
          nombre: 'Fuente oficial prueba',
          organismo: 'INDEC',
          tipo: 'oficial',
          url: 'https://www.indec.gob.ar/test',
          fecha_descarga: '2026-12-09',
          hash: dummyHash,
          archivo_raw: null,
          notas: null,
        },
      ],
      plantas: [
        {
          planta_id: 'planta-prueba-sin-zona',
          empresa_id: 'ypf-sa',
          producto_id: 'aluminio',
          provincia_id: '06',
          departamento_id: '06056',
          nombre: 'Planta Prueba Sin Zona',
          localidad: 'Bahía Blanca',
          lat: -38.76,
          lon: -62.31,
          estado_operativo: 'operativa',
          capacidad: { valor: 1000, unidad: 't/año', estado: 'dato', procedencia: prov },
          procedencia: prov,
        },
      ],
    });

    expect(plan.errors.some((e) => e.includes('sin vínculo en productos_zonas'))).toBe(true);
  });

  it('aplica upsert idempotente, recalcula manifest y emite SQL incremental válido', () => {
    const prov = makeProv('test-fuente-ok', 'alta');
    const validSpec = {
      tanda_id: 'test-ok-idempotente',
      descripcion: 'Alta sintética válida para validar idempotencia y SQL',
      fuentes: [
        {
          fuente_id: 'test-fuente-ok',
          nombre: 'Memoria anual verificada',
          organismo: 'CNV',
          tipo: 'empresa',
          url: 'https://www.argentina.gob.ar/cnv',
          fecha_descarga: '2026-12-09',
          hash: dummyHash,
          archivo_raw: null,
          notas: null,
        },
      ],
      plantas: [
        {
          planta_id: 'planta-prueba-bahia-petro',
          empresa_id: 'ypf-sa',
          producto_id: 'petroquimica',
          provincia_id: '06',
          departamento_id: '06056',
          nombre: 'Planta Prueba Petroquímica Bahía Blanca',
          localidad: 'Ingeniero White',
          lat: -38.77,
          lon: -62.29,
          estado_operativo: 'operativa',
          capacidad: { valor: 25000, unidad: 't/año', estado: 'dato', procedencia: prov },
          procedencia: prov,
        },
      ],
    };

    const run1 = planTandaIngestion(dataset, pfds, validSpec, { nowIso: '2026-12-09T18:00:00.000Z' });
    expect(run1.errors).toEqual([]);
    expect(run1.stats.fuentes.inserted).toBe(1);
    expect(run1.stats.plantas.inserted).toBe(1);
    expect(run1.nextDataset.manifest.tablas.plantas.registros).toBe(dataset.plantas.length + 1);
    expect(run1.incrementalSql).toContain('INSERT INTO public.plantas');
    expect(run1.incrementalSql).toContain('ON CONFLICT (planta_id) DO UPDATE SET');
    expect(run1.incrementalSql).toContain("'planta-prueba-bahia-petro'");

    // Propiedad de idempotencia: re-ingestar la misma tanda produce 0 inserts y 1 update
    const run2 = planTandaIngestion(run1.nextDataset, run1.nextPfds, validSpec, {
      nowIso: '2026-12-09T18:00:00.000Z',
    });
    expect(run2.errors).toEqual([]);
    expect(run2.stats.fuentes.inserted).toBe(0);
    expect(run2.stats.fuentes.updated).toBe(1);
    expect(run2.stats.plantas.inserted).toBe(0);
    expect(run2.stats.plantas.updated).toBe(1);
    expect(run2.nextDataset.manifest.tablas.plantas.hash).toBe(
      run1.nextDataset.manifest.tablas.plantas.hash
    );
  });
});

describe('atlas-watchdog helpers (SEC EDGAR y BCRA)', () => {
  it('extrae CIK de 10 dígitos y número de acceso estándar desde URLs de SEC EDGAR', () => {
    const meta = extractSecFilingMeta(
      'https://www.sec.gov/Archives/edgar/data/904851/000119312526126363/d95578d20f.htm'
    );
    expect(meta).toEqual({ cik: '0000904851', accession: '0001193125-26-126363' });
    expect(extractSecFilingMeta('https://datos.gob.ar/dataset/foo')).toBeNull();
  });

  it('distingue variaciones societarias normales de cambios reales de denominación BCRA', () => {
    expect(isSignificantNameDrift('Ternium Argentina S.A.', 'TERNIUM ARGENTINA SOCIEDAD ANONIMA')).toBe(false);
    expect(isSignificantNameDrift('Signar Energy S.A.U.', 'RAIZEN ARGENTINA S.A.U.')).toBe(true);
  });
});
