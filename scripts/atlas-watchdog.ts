/**
 * Watchdog proactivo de fuentes oficiales, BCRA (CUITs) y SEC EDGAR (Form 20-F / 10-K).
 *
 * Uso:
 *   npm run atlas:watchdog
 *   npm run atlas:watchdog -- --offline
 *   npm run atlas:watchdog -- --out watchdog-report.md --json watchdog-report.json
 *
 * 100% guiado por datos desde `data/validated/fuentes.json` y `data/validated/empresas.json`.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { isValidArgentineCuit, type Empresa, type Fuente } from '../src/schemas';

const VALIDATED_DIR = path.join(process.cwd(), 'data', 'validated');
const USER_AGENT =
  'AtlasQuimicoArgentino/1.0 (watchdog@atlas-quimico-ar.org)';

/**
 * Empresas cuya denominación oficial en BCRA está truncada a 55 caracteres antes del nombre comercial
 * (ej. Transener = "COMPA#IA DE TRANSPORTE DE ENERGIA ELECTRICA EN ALTA TEN").
 */
const KNOWN_BCRA_DENOM_PREFIX: Record<string, string> = {
  'transener-sa': 'DE TRANSPORTE DE ENERGIA ELECTRICA EN ALTA TEN',
};

export interface SecAlert {
  fuente_id: string;
  cik: string;
  companyName: string;
  form: string;
  currentAccession: string;
  latestAccession: string;
  latestFilingDate: string;
  latestReportDate: string;
  latestUrl: string;
}

export interface BcraFinding {
  empresa_id: string;
  razon_social: string;
  cuit: string;
  status: 'ok' | 'invalid_mod11' | 'not_found' | 'name_drift' | 'unreachable';
  bcraName?: string;
  detail: string;
}

export interface UrlFinding {
  fuente_id: string;
  url: string;
  category: 'ok' | 'hard_broken' | 'waf_protected' | 'tls_intermediate' | 'transient_error';
  httpStatus: number | null;
  detail: string;
}

export interface WatchdogReport {
  generatedAt: string;
  mode: 'online' | 'offline';
  totals: {
    fuentes: number;
    empresasConCuit: number;
    secIssuers: number;
  };
  secAlerts: SecAlert[];
  secChecked: number;
  bcraFindings: BcraFinding[];
  urlFindings: UrlFinding[];
  actionableCount: number;
}

export function extractSecFilingMeta(url: string): { cik: string; accession: string } | null {
  const m = url.match(/sec\.gov\/Archives\/edgar\/data\/(\d+)\/(\d{18})\//i);
  if (!m) return null;
  const cik = m[1].padStart(10, '0');
  const rawAcc = m[2];
  const accession = `${rawAcc.slice(0, 10)}-${rawAcc.slice(10, 12)}-${rawAcc.slice(12)}`;
  return { cik, accession };
}

function normalizeLegalName(name: string): string {
  return name
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z0-9\s]/g, ' ')
    .replace(/\b(S A|SA|S A U|SAU|S A I C|SAIC|S A I C A|SAICA|S R L|SRL|C I A S A|CIASA|SOCIEDAD ANONIMA|ARGENTINA|DE|Y|LA|EL|LOS|LAS)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isSignificantNameDrift(atlasName: string, bcraName: string): boolean {
  const aTokens = new Set(normalizeLegalName(atlasName).split(' ').filter((t) => t.length >= 3));
  const bTokens = new Set(normalizeLegalName(bcraName).split(' ').filter((t) => t.length >= 3));
  if (aTokens.size === 0 || bTokens.size === 0) return false;
  let shared = 0;
  for (const t of aTokens) {
    if (bTokens.has(t)) shared++;
  }
  return shared === 0;
}

async function runPool<T, R>(
  items: readonly T[],
  concurrency: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (true) {
      const idx = cursor++;
      if (idx >= items.length) break;
      results[idx] = await worker(items[idx]);
    }
  });
  await Promise.all(runners);
  return results;
}

async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 10000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/json, text/html, */*;q=0.8',
        ...(init.headers ?? {}),
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function checkSecFilings(fuentes: Fuente[]): Promise<{ checked: number; alerts: SecAlert[] }> {
  const secTargets = fuentes
    .map((f) => ({ fuente: f, meta: extractSecFilingMeta(f.url) }))
    .filter((x): x is { fuente: Fuente; meta: { cik: string; accession: string } } => x.meta !== null);

  const alerts: SecAlert[] = [];
  let checked = 0;

  // SEC pide <= 10 req/s; corremos de a 2 con pausa breve para ser ciudadanos ejemplares
  await runPool(secTargets, 2, async ({ fuente, meta }) => {
    try {
      const subUrl = `https://data.sec.gov/submissions/CIK${meta.cik}.json`;
      const res = await fetchWithTimeout(subUrl, {}, 12000);
      if (!res.ok) return;
      checked++;
      const json = (await res.json()) as {
        name?: string;
        filings?: {
          recent?: {
            form?: string[];
            accessionNumber?: string[];
            filingDate?: string[];
            reportDate?: string[];
            primaryDocument?: string[];
          };
        };
      };
      const recent = json.filings?.recent;
      if (!recent?.form || !recent.accessionNumber || !recent.filingDate) return;

      const wantedForm = fuente.url.includes('10k') || fuente.fuente_id.includes('10k') ? '10-K' : '20-F';
      const idx = recent.form.findIndex((f) => f === wantedForm);
      if (idx === -1) return;

      const latestAcc = recent.accessionNumber[idx];
      if (latestAcc && latestAcc !== meta.accession) {
        const currentIdx = recent.accessionNumber.indexOf(meta.accession);
        const latestDate = recent.filingDate[idx] ?? '';
        const currentDate = currentIdx >= 0 ? (recent.filingDate[currentIdx] ?? '') : '';
        if (!currentDate || latestDate > currentDate) {
          const accCompact = latestAcc.replace(/-/g, '');
          const doc = recent.primaryDocument?.[idx] ?? '';
          const cikNum = String(Number(meta.cik));
          alerts.push({
            fuente_id: fuente.fuente_id,
            cik: meta.cik,
            companyName: json.name ?? fuente.organismo,
            form: wantedForm,
            currentAccession: meta.accession,
            latestAccession: latestAcc,
            latestFilingDate: latestDate,
            latestReportDate: recent.reportDate?.[idx] ?? '',
            latestUrl: `https://www.sec.gov/Archives/edgar/data/${cikNum}/${accCompact}/${doc}`,
          });
        }
      }
    } catch {
      // Fallos de red transitorios en SEC no rompen el watchdog
    }
  });

  return { checked, alerts };
}

async function checkBcraCuits(empresas: Empresa[], online: boolean): Promise<BcraFinding[]> {
  const withCuit = empresas.filter((e): e is Empresa & { cuit: string } => Boolean(e.cuit));

  return runPool(withCuit, online ? 4 : 16, async (emp): Promise<BcraFinding> => {
    if (!isValidArgentineCuit(emp.cuit)) {
      return {
        empresa_id: emp.empresa_id,
        razon_social: emp.razon_social,
        cuit: emp.cuit,
        status: 'invalid_mod11',
        detail: 'Falla verificación módulo 11 AFIP/BCRA',
      };
    }

    if (!online) {
      return {
        empresa_id: emp.empresa_id,
        razon_social: emp.razon_social,
        cuit: emp.cuit,
        status: 'ok',
        detail: 'Módulo 11 válido (chequeo offline)',
      };
    }

    const digits = emp.cuit.replace(/-/g, '');
    try {
      const res = await fetchWithTimeout(
        `https://api.bcra.gob.ar/centraldedeudores/v1.0/Deudas/${digits}`,
        {},
        10000
      );
      if (res.status === 404) {
        return {
          empresa_id: emp.empresa_id,
          razon_social: emp.razon_social,
          cuit: emp.cuit,
          status: 'not_found',
          detail: 'BCRA Central de Deudores devolvió 404 (sin registros crediticios o CUIT inexistente)',
        };
      }
      if (!res.ok) {
        return {
          empresa_id: emp.empresa_id,
          razon_social: emp.razon_social,
          cuit: emp.cuit,
          status: 'unreachable',
          detail: `HTTP ${res.status}`,
        };
      }
      const data = (await res.json()) as { results?: { denominacion?: string } };
      const bcraName = data.results?.denominacion?.trim();
      const knownPrefix = KNOWN_BCRA_DENOM_PREFIX[emp.empresa_id];
      const matchesKnownAlias = Boolean(knownPrefix && bcraName?.toUpperCase().includes(knownPrefix));
      if (bcraName && !matchesKnownAlias && isSignificantNameDrift(emp.razon_social, bcraName)) {
        return {
          empresa_id: emp.empresa_id,
          razon_social: emp.razon_social,
          cuit: emp.cuit,
          status: 'name_drift',
          bcraName,
          detail: `Denominación BCRA "${bcraName}" difiere de "${emp.razon_social}"`,
        };
      }
      return {
        empresa_id: emp.empresa_id,
        razon_social: emp.razon_social,
        cuit: emp.cuit,
        status: 'ok',
        bcraName,
        detail: 'Verificado contra BCRA',
      };
    } catch (err) {
      return {
        empresa_id: emp.empresa_id,
        razon_social: emp.razon_social,
        cuit: emp.cuit,
        status: 'unreachable',
        detail: err instanceof Error ? err.message : 'Error de red',
      };
    }
  });
}

const BROWSER_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

async function checkFuenteUrls(fuentes: Fuente[]): Promise<UrlFinding[]> {
  // Evitamos duplicar hits a endpoints BCRA/SEC ya auditados en sus monitores dedicados
  const targets = fuentes.filter(
    (f) => !f.url.includes('api.bcra.gob.ar/') && !f.url.includes('sec.gov/Archives/edgar/')
  );

  return runPool(targets, 6, async (f): Promise<UrlFinding> => {
    try {
      let res = await fetchWithTimeout(f.url, { method: 'HEAD' }, 9000);
      // Varias APIs públicas (p. ej. UN Comtrade) devuelven 404/405 en HEAD pero 200 en GET
      if (
        res.status === 404 ||
        res.status === 405 ||
        res.status === 501 ||
        res.status === 403 ||
        res.status === 400
      ) {
        res = await fetchWithTimeout(
          f.url,
          { method: 'GET', headers: { Range: 'bytes=0-1023' } },
          11000
        );
      }
      if (res.status === 403) {
        res = await fetchWithTimeout(
          f.url,
          {
            method: 'GET',
            headers: {
              'User-Agent': BROWSER_USER_AGENT,
              Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            },
          },
          12000
        );
      }
      if (res.status >= 200 && res.status < 400) {
        return { fuente_id: f.fuente_id, url: f.url, category: 'ok', httpStatus: res.status, detail: `HTTP ${res.status}` };
      }
      if (res.status === 404 || res.status === 410) {
        return {
          fuente_id: f.fuente_id,
          url: f.url,
          category: 'hard_broken',
          httpStatus: res.status,
          detail: `Recurso eliminado o movido (HTTP ${res.status})`,
        };
      }
      if (res.status === 401 || res.status === 403 || res.status === 429) {
        return {
          fuente_id: f.fuente_id,
          url: f.url,
          category: 'waf_protected',
          httpStatus: res.status,
          detail: `Protegido por WAF / rate-limit (HTTP ${res.status})`,
        };
      }
      return {
        fuente_id: f.fuente_id,
        url: f.url,
        category: 'transient_error',
        httpStatus: res.status,
        detail: `HTTP ${res.status}`,
      };
    } catch (err) {
      // Reintento único con GET + User-Agent de navegador (resuelve sitios que cortan HEAD o UAs de bot, ej. JRC EU BREF)
      const causeCode = (err as { cause?: { code?: string } })?.cause?.code ?? '';
      if (causeCode === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' || causeCode === 'CERT_HAS_EXPIRED') {
        return {
          fuente_id: f.fuente_id,
          url: f.url,
          category: 'tls_intermediate',
          httpStatus: null,
          detail: `Cadena TLS intermedia incompleta en Node (${causeCode})`,
        };
      }
      try {
        const retry = await fetchWithTimeout(
          f.url,
          {
            method: 'GET',
            headers: {
              'User-Agent': BROWSER_USER_AGENT,
              Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            },
          },
          14000
        );
        if (retry.status >= 200 && retry.status < 400) {
          return {
            fuente_id: f.fuente_id,
            url: f.url,
            category: 'ok',
            httpStatus: retry.status,
            detail: `HTTP ${retry.status} (reintento GET)`,
          };
        }
        if (retry.status === 404 || retry.status === 410) {
          return {
            fuente_id: f.fuente_id,
            url: f.url,
            category: 'hard_broken',
            httpStatus: retry.status,
            detail: `Recurso eliminado o movido (HTTP ${retry.status})`,
          };
        }
        if (retry.status === 401 || retry.status === 403 || retry.status === 429) {
          return {
            fuente_id: f.fuente_id,
            url: f.url,
            category: 'waf_protected',
            httpStatus: retry.status,
            detail: `Protegido por WAF / rate-limit (HTTP ${retry.status})`,
          };
        }
      } catch (retryErr) {
        const retryCause = (retryErr as { cause?: { code?: string } })?.cause?.code ?? '';
        if (retryCause === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' || retryCause === 'CERT_HAS_EXPIRED') {
          return {
            fuente_id: f.fuente_id,
            url: f.url,
            category: 'tls_intermediate',
            httpStatus: null,
            detail: `Cadena TLS intermedia incompleta en Node (${retryCause})`,
          };
        }
      }
      const msg = err instanceof Error ? err.message : String(err);
      const isDnsDead = /ENOTFOUND|EAI_NONAME/i.test(msg);
      return {
        fuente_id: f.fuente_id,
        url: f.url,
        category: isDnsDead ? 'hard_broken' : 'transient_error',
        httpStatus: null,
        detail: causeCode ? `${msg} (${causeCode})` : msg,
      };
    }
  });
}

export function renderWatchdogMarkdown(report: WatchdogReport): string {
  const lines: string[] = [
    '# Reporte Watchdog — Atlas Químico Argentino',
    '',
    `- **Generado:** \`${report.generatedAt}\` (modo \`${report.mode}\`)`,
    `- **Cobertura auditada:** ${report.totals.fuentes} fuentes · ${report.totals.empresasConCuit} CUITs · ${report.totals.secIssuers} emisoras SEC EDGAR`,
    `- **Alertas accionables:** **${report.actionableCount}**`,
    '',
  ];

  // 1. SEC EDGAR
  lines.push('## 1. Emisoras SEC EDGAR (Form 20-F / 10-K)');
  if (report.secAlerts.length === 0) {
    lines.push(`Sin nuevos filings pendientes (${report.secChecked}/${report.totals.secIssuers} consultadas).`);
  } else {
    lines.push('| Fuente actual | Emisora | Formulario | Nuevo filing | Cierre fiscal | Enlace EDGAR |');
    lines.push('| --- | --- | --- | --- | --- | --- |');
    for (const a of report.secAlerts) {
      lines.push(
        `| \`${a.fuente_id}\` | ${a.companyName} | ${a.form} | ${a.latestFilingDate} | ${a.latestReportDate} | [Ver filing](${a.latestUrl}) |`
      );
    }
  }
  lines.push('');

  // 2. BCRA CUITs
  const invalidCuits = report.bcraFindings.filter((b) => b.status === 'invalid_mod11');
  const driftCuits = report.bcraFindings.filter((b) => b.status === 'name_drift');
  const bcraUnreachable = report.bcraFindings.filter((b) => b.status === 'unreachable');
  lines.push('## 2. Identidad Fiscal y BCRA (CUITs)');
  if (invalidCuits.length === 0 && driftCuits.length === 0) {
    lines.push(`Todos los CUITs verificados pasaron módulo 11 sin cambios de razón social (${report.totals.empresasConCuit} empresas; ${bcraUnreachable.length} con timeout/red).`);
  } else {
    for (const b of [...invalidCuits, ...driftCuits]) {
      lines.push(`- **\`${b.empresa_id}\`** (\`${b.cuit}\`, \`${b.status}\`): ${b.detail}`);
    }
  }
  lines.push('');

  // 3. URLs
  const brokenUrls = report.urlFindings.filter((u) => u.category === 'hard_broken');
  const wafUrls = report.urlFindings.filter((u) => u.category === 'waf_protected');
  const tlsUrls = report.urlFindings.filter((u) => u.category === 'tls_intermediate');
  const transientUrls = report.urlFindings.filter((u) => u.category === 'transient_error');
  lines.push('## 3. Salud HTTP de Fuentes Primarias');
  if (report.mode === 'offline') {
    lines.push('Chequeo HTTP omitido en modo `--offline`.');
  } else if (brokenUrls.length === 0) {
    lines.push(
      `Cero enlaces muertos (404/410/DNS) sobre ${report.urlFindings.length} URLs verificadas (${wafUrls.length} WAF, ${tlsUrls.length} TLS intermedio, ${transientUrls.length} transitorias).`
    );
  } else {
    lines.push(`Se detectaron **${brokenUrls.length}** enlaces rotos (404/410/DNS):`);
    lines.push('');
    lines.push('| fuente_id | Estado | URL |');
    lines.push('| --- | --- | --- |');
    for (const u of brokenUrls) {
      lines.push(`| \`${u.fuente_id}\` | ${u.detail} | ${u.url} |`);
    }
  }
  lines.push('');

  return lines.join('\n');
}

async function main() {
  const argv = process.argv.slice(2);
  const offline = argv.includes('--offline');
  const skipUrls = argv.includes('--skip-urls') || offline;
  const skipBcra = argv.includes('--skip-bcra');
  const skipSec = argv.includes('--skip-sec') || offline;
  const outIdx = argv.indexOf('--out');
  const outPath = outIdx !== -1 ? argv[outIdx + 1] : null;
  const jsonIdx = argv.indexOf('--json');
  const jsonPath = jsonIdx !== -1 ? argv[jsonIdx + 1] : null;

  const fuentes = JSON.parse(
    await fs.readFile(path.join(VALIDATED_DIR, 'fuentes.json'), 'utf-8')
  ) as Fuente[];
  const empresas = JSON.parse(
    await fs.readFile(path.join(VALIDATED_DIR, 'empresas.json'), 'utf-8')
  ) as Empresa[];

  const secIssuersCount = fuentes.filter((f) => extractSecFilingMeta(f.url) !== null).length;

  const [secResult, bcraFindings, urlFindings] = await Promise.all([
    skipSec ? Promise.resolve({ checked: 0, alerts: [] as SecAlert[] }) : checkSecFilings(fuentes),
    skipBcra ? Promise.resolve([] as BcraFinding[]) : checkBcraCuits(empresas, !offline),
    skipUrls ? Promise.resolve([] as UrlFinding[]) : checkFuenteUrls(fuentes),
  ]);

  const invalidCuits = bcraFindings.filter((b) => b.status === 'invalid_mod11' || b.status === 'name_drift');
  const hardBrokenUrls = urlFindings.filter((u) => u.category === 'hard_broken');
  const actionableCount = secResult.alerts.length + invalidCuits.length + hardBrokenUrls.length;

  const report: WatchdogReport = {
    generatedAt: new Date().toISOString(),
    mode: offline ? 'offline' : 'online',
    totals: {
      fuentes: fuentes.length,
      empresasConCuit: empresas.filter((e) => Boolean(e.cuit)).length,
      secIssuers: secIssuersCount,
    },
    secAlerts: secResult.alerts,
    secChecked: secResult.checked,
    bcraFindings,
    urlFindings,
    actionableCount,
  };

  const md = renderWatchdogMarkdown(report);
  if (outPath) {
    await fs.writeFile(path.resolve(process.cwd(), outPath), md, 'utf-8');
  }
  if (jsonPath) {
    await fs.writeFile(path.resolve(process.cwd(), jsonPath), `${JSON.stringify(report, null, 2)}\n`, 'utf-8');
  }

  console.log(md);

  // Guard contra falso positivo de conectividad nula en modo online
  if (!offline && !skipUrls && urlFindings.length > 0) {
    const transientCount = urlFindings.filter((u) => u.category === 'transient_error').length;
    if (transientCount / urlFindings.length > 0.8) {
      console.error(
        `[atlas:watchdog] ERROR — Sin conectividad de red (${transientCount}/${urlFindings.length} URLs fallaron con error transitorio). Usá --offline si corrés sin internet.`
      );
      process.exit(1);
    }
  }

  console.log(`[atlas:watchdog] OK — actionable=${actionableCount}, mode=${report.mode}`);
  process.exit(0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error('[atlas:watchdog] ERROR:', err);
    process.exit(1);
  });
}
