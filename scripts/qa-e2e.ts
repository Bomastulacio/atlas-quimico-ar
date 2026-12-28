/**
 * Suite E2E determinista contra el build de producción (`dist/`) usando Chrome/Chromium headless + CDP.
 * Sin dependencias externas (usa WebSocket y HTTP nativos de Node 22+).
 * Compatible con Windows local y Linux (GitHub Actions ubuntu-latest).
 */
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';

const DIST_DIR = path.resolve(process.cwd(), 'dist');

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.geojson': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

function findFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      if (!addr || typeof addr === 'string') return reject(new Error('No free port'));
      const port = addr.port;
      srv.close(() => resolve(port));
    });
    srv.on('error', reject);
  });
}

function startStaticServer(): Promise<{ server: http.Server; port: number; notFoundUrls: string[] }> {
  const notFoundUrls: string[] = [];
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const rawUrl = req.url || '/';
      const urlPath = decodeURIComponent(rawUrl.split('?')[0] ?? '/');
      let filePath = path.join(DIST_DIR, urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      } else if (!fs.existsSync(filePath) && fs.existsSync(path.join(filePath, 'index.html'))) {
        filePath = path.join(filePath, 'index.html');
      } else if (!fs.existsSync(filePath) && fs.existsSync(`${filePath}.html`)) {
        filePath = `${filePath}.html`;
      }
      if (!fs.existsSync(filePath)) {
        if (!urlPath.endsWith('/favicon.ico')) {
          notFoundUrls.push(urlPath);
        }
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      resolve({ server, port, notFoundUrls });
    });
  });
}

function findChrome(): string {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter((x): x is string => Boolean(x));

  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('No se encontró Chrome/Chromium/Edge instalado (definir CHROME_PATH).');
}

async function waitForCdp(debugPort: number): Promise<string> {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
      const list = (await r.json()) as Array<{ type?: string; webSocketDebuggerUrl?: string }>;
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {
      // esperar inicio de Chrome
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`CDP no respondió en puerto ${debugPort}`);
}

class CdpClient {
  private ws: WebSocket;
  private id = 1;
  private pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>();
  private ready: Promise<void>;
  public exceptions: string[] = [];

  constructor(wsUrl: string) {
    this.ws = new WebSocket(wsUrl);
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', () => resolve());
      this.ws.addEventListener('error', () => reject(new Error('Error abriendo WebSocket CDP')));
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data)) as {
        id?: number;
        method?: string;
        params?: Record<string, unknown>;
        result?: unknown;
        error?: { message?: string };
      };
      if (msg.method === 'Runtime.exceptionThrown') {
        const details = msg.params?.exceptionDetails as { text?: string; exception?: { description?: string } } | undefined;
        this.exceptions.push(details?.exception?.description ?? details?.text ?? 'Unknown JS exception');
      }
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id)!;
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message ?? 'CDP error'));
        else resolve(msg.result);
      }
    });
  }

  async send(method: string, params: Record<string, unknown> = {}): Promise<unknown> {
    await this.ready;
    const id = this.id++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval<T>(expression: string): Promise<T> {
    const res = (await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    })) as { result?: { value?: T }; exceptionDetails?: { text?: string; exception?: { description?: string } } };
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description ?? res.exceptionDetails.text ?? 'Eval exception');
    }
    return res.result?.value as T;
  }

  close() {
    this.ws.close();
  }
}

interface PageMetrics {
  h1: string | null;
  detalleTitle: string | null;
  ensayoHidden: boolean | 'none';
  datosHidden: boolean | 'none';
  anatomiaHidden: boolean | 'none';
  firstPlantaCard: string | null;
  fuentesVisible: number;
  fuentesTotal: number;
  pfdRouteTabTops: number[];
  brokenImgs: string[];
  heroText: string;
  forbiddenTextHits: string[];
}

const INSPECT_EXPR = `(() => {
  const ensayo = document.getElementById('ensayo-cadena');
  const datos = document.getElementById('datos');
  const anatomia = document.getElementById('anatomia');
  const detalle = document.getElementById('detalle-foco');
  const fuentesRows = [...document.querySelectorAll('[data-fuente-row]')];
  const fuentesVisible = fuentesRows.filter(r => !r.hidden).length;
  const firstCard = [...document.querySelectorAll('[data-planta-card]')]
    .sort((a, b) => Number(a.style.order || 0) - Number(b.style.order || 0))[0]?.dataset?.plantaCard ?? null;
  const diagramSec = document.getElementById('diagrama');
  const routeTabs = diagramSec
    ? [...diagramSec.querySelectorAll('[role="tab"]')].filter(t => t.getBoundingClientRect().top < (diagramSec.getBoundingClientRect().top + 260))
    : [];
  const pfdRouteTabTops = routeTabs.map(t => Math.round(t.getBoundingClientRect().top));
  const brokenImgs = [...document.querySelectorAll('img')]
    .filter(img => img.complete && img.naturalWidth === 0 && img.offsetParent !== null)
    .map(img => img.getAttribute('src') || img.alt || 'unknown');
  const heroSec = document.querySelector('main > astro-island, main > section, main > div');
  const heroText = (heroSec?.innerText || '').slice(0, 1400);
  const clone = document.body.cloneNode(true);
  clone.querySelectorAll('script, style, noscript, #fuentes').forEach(n => n.remove());
  clone.querySelectorAll('p, span').forEach(p => { if (/^Cita\\s*[(:]/i.test((p.textContent || '').trim())) p.remove(); });
  const bodyText = clone.textContent || '';
  const forbiddenPatterns = [/\\bGeoref\\b/i, /\\bSupabase\\b/i, /\\bSHA-256\\b/i, /\\bDolarApi\\b/i, /nunca estimamos/i];
  const forbiddenTextHits = forbiddenPatterns.filter(rx => rx.test(bodyText)).map(rx => rx.source);
  return {
    h1: document.querySelector('h1')?.textContent?.trim() ?? null,
    detalleTitle: detalle?.querySelector('h2')?.textContent?.trim() ?? null,
    ensayoHidden: ensayo ? ensayo.hidden : 'none',
    datosHidden: datos ? datos.hidden : 'none',
    anatomiaHidden: anatomia ? anatomia.hidden : 'none',
    firstPlantaCard: firstCard,
    fuentesVisible,
    fuentesTotal: fuentesRows.length,
    pfdRouteTabTops,
    brokenImgs,
    heroText,
    forbiddenTextHits,
  };
})()`;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('No existe dist/. Ejecutá "npm run build" antes de "npm run qa:e2e".');
  }

  const { server, port, notFoundUrls } = await startStaticServer();
  const debugPort = await findFreePort();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-qa-e2e-'));
  const chromePath = findChrome();

  const chrome = spawn(
    chromePath,
    [
      '--headless=new',
      '--enable-unsafe-swiftshader',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userDataDir}`,
      '--window-size=1440,940',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  const failures: string[] = [];
  const assert = (cond: boolean, msg: string) => {
    if (!cond) failures.push(msg);
  };

  try {
    const wsUrl = await waitForCdp(debugPort);
    const cdp = new CdpClient(wsUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 940,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const cases: Array<{
      name: string;
      url: string;
      verify: (m: PageMetrics) => void;
    }> = [
      {
        name: 'Home (/)',
        url: '/',
        verify: (m) => {
          assert(Boolean(m.h1 && m.h1.length > 5), 'Home sin <h1> visible');
        },
      },
      {
        name: 'YPF Refinería La Plata (Modo Foco)',
        url: '/productos/petroquimica?planta=ypf-refineria-la-plata&ruta=petroquimica-refinacion-la-plata&empresa=ypf-sa',
        verify: (m) => {
          assert(m.h1 === 'Complejo Industrial La Plata (Refinería La Plata)', `h1 inesperado: ${m.h1}`);
          assert(m.ensayoHidden === true, 'YPF CILP no ocultó el ensayo MDX de Bahía Blanca');
          assert(m.datosHidden === true, 'YPF CILP no ocultó comercio exterior de polímeros');
          assert(m.firstPlantaCard === 'ypf-refineria-la-plata', `1ª tarjeta de planta inesperada: ${m.firstPlantaCard}`);
          assert(m.fuentesVisible > 0 && m.fuentesVisible < m.fuentesTotal, `Fuentes no filtradas (${m.fuentesVisible}/${m.fuentesTotal})`);
          assert(m.pfdRouteTabTops.length === 6, `Esperadas 6 pestañas PFD en petroquímica, halladas ${m.pfdRouteTabTops.length}`);
          const spread = Math.max(...m.pfdRouteTabTops) - Math.min(...m.pfdRouteTabTops);
          assert(spread <= 6, `Pestañas PFD partidas en varias filas (spread=${spread}px)`);
        },
      },
      {
        name: 'Signar Energy Dock Sud (Modo Foco)',
        url: '/productos/petroquimica?planta=signar-refineria-dock-sud&ruta=petroquimica-refinacion-la-plata&empresa=signar-energy-sau',
        verify: (m) => {
          assert(m.h1 === 'Refinería Buenos Aires (Dock Sud)', `h1 inesperado: ${m.h1}`);
          assert(m.heroText.includes('100.000 bbl/día'), 'Falta capacidad 100.000 bbl/día en Dock Sud');
          assert(!m.heroText.includes('190,2 kbbl/d'), 'Fuga de cifra 190,2 kbbl/d de Ensenada en hero de Dock Sud');
          assert(m.ensayoHidden === true, 'Dock Sud no ocultó ensayo MDX de Bahía Blanca');
          assert(m.firstPlantaCard === 'signar-refineria-dock-sud', `1ª tarjeta inesperada: ${m.firstPlantaCard}`);
        },
      },
      {
        name: 'Petroquímica (Vista Nacional)',
        url: '/productos/petroquimica',
        verify: (m) => {
          assert(m.ensayoHidden === false, 'Vista nacional ocultó el ensayo MDX');
          assert(m.datosHidden === false, 'Vista nacional ocultó #datos');
          assert(m.detalleTitle === null, 'Vista nacional no debería mostrar #detalle-foco');
          assert(m.fuentesVisible === m.fuentesTotal, 'Vista nacional debería mostrar todas las fuentes');
        },
      },
      {
        name: 'Vista Energy Añelo OTP (Modo Foco)',
        url: '/productos/glp-gas-natural?planta=vista-bajada-del-palo-oeste-anelo&ruta=glp-tratamiento-crudo-vaca-muerta&empresa=vista-energy-ar',
        verify: (m) => {
          assert(m.anatomiaHidden === true, 'Vista Añelo no ocultó boceto 3D de Tierra del Fuego');
          assert(m.datosHidden === true, 'Vista Añelo no ocultó tablas de propano/butano');
          assert(m.firstPlantaCard === 'vista-bajada-del-palo-oeste-anelo', `1ª tarjeta inesperada: ${m.firstPlantaCard}`);
        },
      },
      {
        name: 'Loma Negra Ramallo (Modo Foco)',
        url: '/productos/cemento-clinker?planta=loma-negra-ramallo-ba&ruta=cemento-molienda-escoria-ramallo&empresa=loma-negra-ciasa',
        verify: (m) => {
          assert(m.anatomiaHidden === true, 'Ramallo no ocultó boceto 3D del horno de San Luis');
          assert(m.firstPlantaCard === 'loma-negra-ramallo-ba', `1ª tarjeta inesperada: ${m.firstPlantaCard}`);
        },
      },
      {
        name: 'Planta Fénix DLE (Modo Foco)',
        url: '/productos/litio?planta=fenix-hombre-muerto&ruta=litio-dle-adsorcion&empresa=minera-del-altiplano-sa',
        verify: (m) => {
          assert(m.ensayoHidden === true, 'Fénix DLE no ocultó ensayo MDX de evaporación solar');
          assert(m.firstPlantaCard === 'fenix-hombre-muerto', `1ª tarjeta inesperada: ${m.firstPlantaCard}`);
        },
      },
      {
        name: 'Siderurgia y acero integrado',
        url: '/productos/siderurgia-acero',
        verify: (m) => {
          assert(m.h1?.includes('Siderurgia y acero integrado') ?? false, `h1 inesperado: ${m.h1}`);
          assert(m.heroText.includes('3.000.000 t/año'), 'Falta capacidad 3.000.000 t/año en siderurgia');
        },
      },
      {
        name: 'Ficha empresa Ternium Argentina',
        url: '/empresas/ternium-argentina-sa',
        verify: (m) => {
          assert(m.h1 === 'Ternium Argentina S.A.', `h1 inesperado: ${m.h1}`);
          assert(m.heroText.includes('30-51688824-1'), 'Falta CUIT 30-51688824-1 en Ternium');
        },
      },
      {
        name: 'Directorio Empresas + Red B2B (/empresas)',
        url: '/empresas',
        verify: (m) => {
          assert(m.h1?.includes('Empresas predominantes') ?? false, `h1 inesperado: ${m.h1}`);
        },
      },
      {
        name: 'Ficha YPF S.A. + Diagrama Ecosistema',
        url: '/empresas/ypf-sa',
        verify: (m) => {
          assert(m.h1 === 'YPF S.A.', `h1 inesperado: ${m.h1}`);
          assert(m.heroText.includes('30-54668997-9'), 'Falta CUIT YPF S.A.');
        },
      },
      {
        name: 'Quilmes Cervecería Zárate (Modo Foco sin colisión petroquímica)',
        url: '/productos/malteria-cerveceria?planta=quilmes-cerveceria-zarate&ruta=cerveceria-fermentacion-co2&empresa=quilmes-saicag',
        verify: (m) => {
          assert(m.h1?.includes('Cervecería Zárate') ?? false, `h1 inesperado: ${m.h1}`);
          assert(!m.heroText.includes('Poliestireno'), 'Fuga de Poliestireno en Quilmes Zárate');
          assert(m.anatomiaHidden === false, 'Quilmes Zárate ocultó su corte 3D');
          assert(m.firstPlantaCard === 'quilmes-cerveceria-zarate', `1ª tarjeta inesperada: ${m.firstPlantaCard}`);
        },
      },
      {
        name: 'Lácteos industriales (Vista Nacional + 2 rutas PFD)',
        url: '/productos/lacteos-leche-polvo',
        verify: (m) => {
          assert(m.h1?.includes('Lácteos industriales') ?? false, `h1 inesperado: ${m.h1}`);
          assert(m.heroText.includes('11,62 M m³'), 'Falta producción nacional 11,62 M m³ en Lácteos');
          assert(m.ensayoHidden === false, 'Vista nacional Lácteos ocultó el ensayo MDX');
          assert(m.anatomiaHidden === false, 'Vista nacional Lácteos ocultó el corte 3D');
          assert(m.pfdRouteTabTops.length === 2, `Esperadas 2 pestañas PFD en Lácteos, halladas ${m.pfdRouteTabTops.length}`);
        },
      },
      {
        name: 'Williner Bella Italia Quesos/Suero (Modo Foco)',
        url: '/productos/lacteos-leche-polvo?planta=williner-bella-italia&ruta=lacteos-quesos-lactosuero&empresa=sucesores-williner-sa',
        verify: (m) => {
          assert(m.h1?.includes('Bella Italia') ?? false, `h1 inesperado: ${m.h1}`);
          assert(!m.heroText.includes('HS 0402'), 'Fuga de HS 0402 leche en polvo en planta quesera Williner');
          assert(m.anatomiaHidden === true, 'Williner Bella Italia no ocultó el corte 3D de torre spray');
          assert(m.firstPlantaCard === 'williner-bella-italia', `1ª tarjeta inesperada: ${m.firstPlantaCard}`);
        },
      },
      {
        name: 'Azúcar de caña y cogeneración (Vista Nacional + 2 rutas PFD)',
        url: '/productos/azucar-cana-cogeneracion',
        verify: (m) => {
          assert(m.h1?.includes('Azúcar de caña') ?? false, `h1 inesperado: ${m.h1}`);
          assert(m.heroText.includes('1,87 Mt'), 'Falta producción nacional 1,87 Mt en Azúcar');
          assert(m.ensayoHidden === false, 'Vista nacional Azúcar ocultó el ensayo MDX');
          assert(m.anatomiaHidden === false, 'Vista nacional Azúcar ocultó el corte 3D');
          assert(m.pfdRouteTabTops.length === 2, `Esperadas 2 pestañas PFD en Azúcar, halladas ${m.pfdRouteTabTops.length}`);
        },
      },
      {
        name: 'Seaboard Ingenio Tabacal (Modo Foco)',
        url: '/productos/azucar-cana-cogeneracion?planta=seaboard-ingenio-tabacal&ruta=azucar-cana-cristalizacion&empresa=seaboard-energias-renovables-srl',
        verify: (m) => {
          assert(m.h1?.includes('Tabacal') ?? false, `h1 inesperado: ${m.h1}`);
          assert(m.heroText.includes('250.000 t/año'), 'Falta capacidad 250.000 t/año en Seaboard Tabacal');
          assert(m.firstPlantaCard === 'seaboard-ingenio-tabacal', `1ª tarjeta inesperada: ${m.firstPlantaCard}`);
        },
      },
      {
        name: 'Yerba mate y té industrial (Vista Nacional + 2 rutas PFD)',
        url: '/productos/yerba-mate-te',
        verify: (m) => {
          assert(m.h1 === 'Yerba mate y té industrial', `h1 inesperado: ${m.h1}`);
          assert(m.pfdRouteTabTops.length === 2, `Esperadas 2 pestañas PFD en yerba-mate-te, halladas ${m.pfdRouteTabTops.length}`);
        },
      },
      {
        name: 'Klimiuk Campo Viera Té Negro CTC (Modo Foco)',
        url: '/productos/yerba-mate-te?planta=klimiuk-campo-viera-te&ruta=te-negro-marchitado-oxidacion&empresa=klimiuk-hermanos-sa',
        verify: (m) => {
          assert(m.h1?.includes('Klimiuk') ?? false, `h1 inesperado: ${m.h1}`);
          assert(m.firstPlantaCard === 'klimiuk-campo-viera-te', `1ª tarjeta inesperada: ${m.firstPlantaCard}`);
        },
      },
      {
        name: 'Comparador territorial y cadena de valor (/comparar)',
        url: '/comparar',
        verify: (m) => {
          assert(Boolean(m.h1 && m.h1.length > 5), 'Comparador sin <h1> visible');
        },
      },
      {
        name: 'Tablero de cobertura (/cobertura)',
        url: '/cobertura',
        verify: (m) => {
          assert(Boolean(m.h1 && m.h1.length > 5), 'Cobertura sin <h1> visible');
        },
      },
    ];

    for (const c of cases) {
      const prevExceptions = cdp.exceptions.length;
      const expectsFocus = c.url.includes('planta=') || c.url.includes('ruta=');
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}${c.url}` });

      // Espera determinista de carga e hidratación (evita flakes en runners lentos como GitHub Actions)
      const deadline = Date.now() + 10000;
      while (Date.now() < deadline) {
        const ready = await cdp.eval<boolean>(
          `Boolean(document.readyState === 'complete' && document.querySelector('h1') && (${
            expectsFocus ? "Boolean(document.getElementById('detalle-foco'))" : 'true'
          }))`
        );
        if (ready) break;
        await sleep(150);
      }
      await sleep(300);

      const metrics = await cdp.eval<PageMetrics>(INSPECT_EXPR);

      assert(
        cdp.exceptions.length === prevExceptions,
        `[${c.name}] Excepción JS: ${cdp.exceptions.slice(prevExceptions).join('; ')}`
      );
      assert(metrics.brokenImgs.length === 0, `[${c.name}] Imágenes rotas: ${metrics.brokenImgs.join(', ')}`);
      assert(
        metrics.forbiddenTextHits.length === 0,
        `[${c.name}] Jerga prohibida visible: ${metrics.forbiddenTextHits.join(', ')}`
      );
      c.verify(metrics);
      console.log(`  ✓ ${c.name}`);
    }

    // Pasada Mobile (iPhone 390x844, DPR 2, touch): 0 overflow horizontal, 0 errores JS
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    const mobileRoutes = ['/', '/productos/malteria-cerveceria', '/empresas', '/comparar'];
    for (const mUrl of mobileRoutes) {
      const prevExceptions = cdp.exceptions.length;
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}${mUrl}` });
      const deadline = Date.now() + 8000;
      while (Date.now() < deadline) {
        const ready = await cdp.eval<boolean>(
          `Boolean(document.readyState === 'complete' && document.querySelector('h1'))`
        );
        if (ready) break;
        await sleep(150);
      }
      await sleep(250);
      const mob = await cdp.eval<{ overflow: number; brokenImgs: string[]; heroHeight: number | null; vh: number }>(
        `({
          overflow: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
          brokenImgs: [...document.querySelectorAll('img')]
            .filter(img => img.complete && img.naturalWidth === 0 && img.offsetParent !== null)
            .map(img => img.getAttribute('src') || 'unknown'),
          heroHeight: (() => {
            const el = document.querySelector('section[aria-label*="Presentación"]');
            return el ? Math.round(el.getBoundingClientRect().height) : null;
          })(),
          vh: window.innerHeight,
        })`
      );
      assert(
        cdp.exceptions.length === prevExceptions,
        `[Mobile ${mUrl}] Excepción JS: ${cdp.exceptions.slice(prevExceptions).join('; ')}`
      );
      assert(mob.overflow === 0, `[Mobile ${mUrl}] Desborde horizontal: ${mob.overflow}px`);
      assert(mob.brokenImgs.length === 0, `[Mobile ${mUrl}] Imágenes rotas: ${mob.brokenImgs.join(', ')}`);
      if (mUrl === '/') {
        assert(
          mob.heroHeight !== null && mob.heroHeight >= mob.vh,
          `[Mobile /] Hero no cubre el alto completo (${mob.heroHeight}px < ${mob.vh}px)`
        );
      }
      console.log(`  ✓ Mobile 390px ${mUrl}`);
    }

    assert(notFoundUrls.length === 0, `Assets locales 404: ${[...new Set(notFoundUrls)].join(', ')}`);
    cdp.close();
  } finally {
    chrome.kill();
    server.close();
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 120 });
    } catch {
      // En Windows Chrome puede demorar algunos ms en soltar lockfiles del perfil temporal
    }
  }

  if (failures.length > 0) {
    console.error(`\n[qa:e2e] FALLÓ (${failures.length} error(es)):`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }

  console.log('\n[qa:e2e] OK — 14 rutas desktop + 4 rutas mobile (390px) verificadas en Chrome headless (0 errores JS, 0 404, 0 overflow, 0 fugas de foco).');
}

main().catch((err) => {
  console.error('[qa:e2e] ERROR CRÍTICO:', err);
  process.exit(1);
});
